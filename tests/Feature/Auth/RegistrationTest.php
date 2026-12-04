<?php

use App\Models\User;

test('registration screen can be rendered', function () {
    $response = $this->get(route('register'));

    $response->assertOk();
});

test('new users can register', function () {
    $response = $this->post(route('register.store'), [
        'name' => 'Test User',
        'email' => 'test@example.com',
        'password' => 'password',
        'password_confirmation' => 'password',
    ]);

    $this->assertAuthenticatedAs(User::query()->where('email', 'test@example.com')->firstOrFail());
    expect(auth()->user()->getRoleNames()->all())->toBe([User::COMMUNITY_ROLE]);
    $response->assertRedirect(route('community.index', absolute: false));
});

test('author registration assigns only the author role', function () {
    $this->get(route('author.register'))
        ->assertOk();

    $response = $this->post(route('register.store'), [
        'name' => 'Author User',
        'email' => 'author@example.test',
        'password' => 'password',
        'password_confirmation' => 'password',
    ]);

    $author = User::query()->where('email', 'author@example.test')->firstOrFail();

    $this->assertAuthenticatedAs($author);
    expect($author->getRoleNames()->all())->toBe([User::AUTHOR_ROLE]);
    $response->assertRedirect(route('dashboard', absolute: false));
});

test('community registration assigns only the member role', function () {
    $this->get(route('community.register'))
        ->assertOk();

    $this->post(route('register.store'), [
        'name' => 'Community User',
        'email' => 'community@example.test',
        'password' => 'password',
        'password_confirmation' => 'password',
    ]);

    $member = User::query()->where('email', 'community@example.test')->firstOrFail();

    expect($member->getRoleNames()->all())->toBe([User::MEMBER_ROLE]);
});

test('community registration modal validates and signs in new community members through Fortify JSON', function () {
    $existing = User::factory()->create();

    $this->postJson(route('register.store'), [
        'name' => 'Anggota Baru',
        'email' => $existing->email,
        'password' => 'password',
        'password_confirmation' => 'mismatch',
    ])->assertUnprocessable()->assertJsonValidationErrors(['email', 'password']);

    $this->assertGuest();

    $this->postJson(route('register.store'), [
        'name' => 'Anggota Baru',
        'email' => 'anggota-baru@example.test',
        'password' => 'password',
        'password_confirmation' => 'password',

    ])->assertCreated();

    $member = User::query()->where('email', 'anggota-baru@example.test')->firstOrFail();
    $this->assertAuthenticatedAs($member);
    expect($member->getRoleNames()->all())->toBe([User::COMMUNITY_ROLE]);

    $this->get(route('community.index', ['type' => 'opportunity']))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->where('filters.type', 'opportunity')
            ->where('viewerProfile.id', $member->id)
        );
});
