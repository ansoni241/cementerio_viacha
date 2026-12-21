<?php

use App\Models\User;

test('profile page is displayed', function () {
    $user = User::factory()->create();

    $response = $this
        ->actingAs($user)
        ->get(route('profile.edit'));

    $response->assertOk();
});

test('profile information cannot be updated by the user', function () {
    $user = User::factory()->create();

    $nombreOriginal = $user->name;
    $correoOriginal = $user->email;
    $verificacionOriginal = $user->email_verified_at;

    $response = $this
        ->actingAs($user)
        ->patch(route('profile.update'), [
            'name' => 'Test User',
            'email' => 'test@example.com',
        ]);

    $response->assertForbidden();

    $user->refresh();

    expect($user->name)->toBe($nombreOriginal);
    expect($user->email)->toBe($correoOriginal);
    expect($user->email_verified_at)->toEqual($verificacionOriginal);
});

test('profile update is forbidden even when the email address is unchanged', function () {
    $user = User::factory()->create();

    $nombreOriginal = $user->name;
    $verificacionOriginal = $user->email_verified_at;

    $response = $this
        ->actingAs($user)
        ->patch(route('profile.update'), [
            'name' => 'Test User',
            'email' => $user->email,
        ]);

    $response->assertForbidden();

    $user->refresh();

    expect($user->name)->toBe($nombreOriginal);
    expect($user->email_verified_at)->toEqual($verificacionOriginal);
});

test('user cannot delete their account even with the correct password', function () {
    $user = User::factory()->create();

    $response = $this
        ->actingAs($user)
        ->delete(route('profile.destroy'), [
            'password' => 'password',
        ]);

    $response->assertForbidden();

    expect($user->fresh())->not->toBeNull();
    $this->assertAuthenticatedAs($user);
});

test('user cannot delete their account with an incorrect password', function () {
    $user = User::factory()->create();

    $response = $this
        ->actingAs($user)
        ->from(route('profile.edit'))
        ->delete(route('profile.destroy'), [
            'password' => 'wrong-password',
        ]);

    $response->assertForbidden();

    expect($user->fresh())->not->toBeNull();
    $this->assertAuthenticatedAs($user);
});
