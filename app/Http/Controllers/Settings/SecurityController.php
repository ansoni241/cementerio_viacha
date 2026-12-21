<?php

namespace App\Http\Controllers\Settings;

use App\Http\Controllers\Controller;
use App\Http\Requests\Settings\PasswordUpdateRequest;
use App\Http\Requests\Settings\TwoFactorAuthenticationRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Inertia\Response;
use Laravel\Fortify\Features;

class SecurityController extends Controller
{
    /**
     * Mostrar la configuración de seguridad.
     */
    public function edit(TwoFactorAuthenticationRequest $request): Response
    {
        $props = [
            'canManageTwoFactor' => Features::canManageTwoFactorAuthentication(),
            'canManagePasskeys' => Features::canManagePasskeys(),

            'passkeys' => Features::canManagePasskeys()
                ? $request->user()
                    ->passkeys()
                    ->select([
                        'id',
                        'name',
                        'credential',
                        'created_at',
                        'last_used_at',
                    ])
                    ->latest()
                    ->get()
                    ->map(fn ($passkey) => [
                        'id' => $passkey->id,
                        'name' => $passkey->name,
                        'authenticator' => $passkey->authenticator,
                        'created_at_diff' => $passkey->created_at->diffForHumans(),
                        'last_used_at_diff' => $passkey->last_used_at?->diffForHumans(),
                    ])
                    ->values()
                    ->all()
                : [],

            'passwordRules' => Password::defaults()->toPasswordRulesString(),
        ];

        if (Features::canManageTwoFactorAuthentication()) {
            $request->ensureStateIsValid();

            $props['twoFactorEnabled'] = $request->user()
                ->hasEnabledTwoFactorAuthentication();

            $props['requiresConfirmation'] = Features::optionEnabled(
                Features::twoFactorAuthentication(),
                'confirm'
            );
        }

        return Inertia::render('settings/security', $props);
    }

    /**
     * Actualizar la contraseña.
     */
    public function update(PasswordUpdateRequest $request): RedirectResponse
    {
        // La cuenta Administrador solamente puede ser modificada por Developer.
        abort_if(
            $request->user()->hasRole('Administrador'),
            403,
            'Solamente Developer puede modificar la contraseña de la cuenta Administrador.'
        );

        $validated = $request->validated();

        $user = $request->user();

        $user->update([
            'password' => $validated['password'],
        ]);

        // Mantener la sesión actual e invalidar las demás sesiones.
        Auth::logoutOtherDevices($validated['password']);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('Password updated.'),
        ]);

        return back();
    }
}
