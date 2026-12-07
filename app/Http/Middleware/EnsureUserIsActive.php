<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpFoundation\Response;

class EnsureUserIsActive
{
    public function handle(Request $request, Closure $next): Response
    {
        // Comprobar una sesión que ya estaba autenticada.
        $respuesta = $this->verificarEstado($request);

        if ($respuesta !== null) {
            return $respuesta;
        }

        $response = $next($request);

        // Comprobar nuevamente por si la solicitud acaba de autenticar
        // una cuenta mediante contraseña o passkey.
        $respuesta = $this->verificarEstado($request);

        return $respuesta ?? $response;
    }

    private function verificarEstado(Request $request): ?Response
    {
        $guard = Auth::guard(config('fortify.guard', 'web'));

        $user = $guard->user();

        if (!$user) {
            return null;
        }

        // Consultar el estado directamente en la base de datos
        // para no depender de un atributo posiblemente desactualizado.
        $estado = DB::table('users')
            ->where('id', $user->getAuthIdentifier())
            ->value('estado');

        if ($estado === 'activo') {
            return null;
        }

        // Cerrar la sesión del usuario.
        $guard->logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        if ($request->expectsJson()) {
            return response()->json([
                'message' => 'Tu cuenta no está habilitada para acceder al sistema.',
            ], 403);
        }

        return redirect()
            ->route('login')
            ->withErrors([
                'email' => 'Tu cuenta se encuentra inactiva o bloqueada. Comunícate con el administrador del sistema.',
            ]);
    }
}
