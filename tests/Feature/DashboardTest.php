<?php

use App\Models\User;

test('guests are redirected to the login page', function () {
    $response = $this->get(route('dashboard'));
    $response->assertRedirect(route('login'));
});

test('authenticated users can visit the dashboard', function () {
    $user = User::factory()->create();
    $this->actingAs($user);

    $response = $this->get(route('dashboard'));
    $response->assertOk()
        ->assertInertia(fn ($page) => $page->component('dashboard'));
});

test('authenticated users can visit dedicated member membership page', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->get(route('dashboard.membership'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('member/membership')
            ->has('member')
            ->where('monthlyPrice', 10000)
            ->where('freePostQuota', 5)
        );
});
