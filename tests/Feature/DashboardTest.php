<?php

use App\Models\User;
use Spatie\Permission\Models\Permission;

test('guests are redirected to the login page', function () {
    $response = $this->get(route('dashboard'));

    $response->assertRedirect(route('login'));
});

test('authenticated users with dashboard permission can visit the dashboard', function () {
    $permission = Permission::findOrCreate(
        'dashboard.view',
        'web'
    );

    $user = User::factory()->create();

    $user->givePermissionTo($permission);

    $this->actingAs($user);

    $response = $this->get(route('dashboard'));

    $response->assertOk();
});
