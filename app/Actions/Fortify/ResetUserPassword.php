<?php

namespace App\Actions\Fortify;

use App\Concerns\PasswordValidationRules;
use App\Models\User;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;
use Laravel\Fortify\Contracts\ResetsUserPasswords;

class ResetUserPassword implements ResetsUserPasswords
{
    use PasswordValidationRules;

    /**
     * Validar y restablecer una contraseña olvidada.
     *
     * @param array<string, string> $input
     */
    public function reset(User $user, array $input): void
    {
        // Proteger la cuenta Administrador frente a la recuperación por correo.
        if ($user->hasRole('Administrador')) {
            throw ValidationException::withMessages([
                'email' => 'La contraseña de la cuenta Administrador solamente puede ser modificada por Developer.',
            ]);
        }

        Validator::make($input, [
            'password' => $this->passwordRules(),
        ])->validate();

        $user->forceFill([
            'password' => $input['password'],
        ])->save();
    }
}
