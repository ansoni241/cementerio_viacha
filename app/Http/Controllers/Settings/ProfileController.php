<?php

namespace App\Http\Controllers\Settings;

use App\Http\Controllers\Controller;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ProfileController extends Controller
{
    /**
     * Mostrar la configuración del perfil.
     */
    public function edit(Request $request): Response
    {
        return Inertia::render('settings/profile', [
            'mustVerifyEmail' => $request->user() instanceof MustVerifyEmail,
            'status' => $request->session()->get('status'),
        ]);
    }

    /**
     * Impedir la modificación del nombre y correo electrónico.
     */
    public function update(Request $request): RedirectResponse
    {
        abort(
            403,
            'La modificación del nombre y correo electrónico desde el perfil está deshabilitada.'
        );
    }

    /**
     * Impedir la eliminación de cuentas desde el perfil.
     */
    public function destroy(Request $request): RedirectResponse
    {
        abort(
            403,
            'La eliminación de cuentas desde el perfil está deshabilitada.'
        );
    }
}
