<?php

use App\Enums\MembershipTier;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

test('new users automatically receive a unique member number and free tier', function () {
    $user = User::factory()->create();

    expect($user->member_number)
        ->not->toBeNull()
        ->toMatch('/^GC-\d{4}-\d{6}$/')
        ->and($user->membership_tier)->toBe(MembershipTier::Free)
        ->and($user->member_since)->not->toBeNull();
});

test('authenticated member can view and update kta profile without changing membership tier', function () {
    Storage::fake('public');
    $user = User::factory()->create([
        'membership_tier' => MembershipTier::Free,
    ]);

    $this->actingAs($user)->get('/kta')
        ->assertRedirectToRoute('community.kta.show');

    $this->get(route('community.kta.show'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('community/kta')
            ->where('member.member_number', $user->member_number)
        );

    $this->actingAs($user)
        ->post(route('community.kta.update'), [
            'name' => 'Andika Pujangkoro',
            'job_title' => 'Founder',
            'company' => 'Grapadi International',
            'city' => 'Jakarta',
            'bio' => 'Business & Investment Advisory',
            'membership_tier' => 'founding',
            'profile_photo' => UploadedFile::fake()->image('avatar.png', 400, 400),
        ])
        ->assertRedirectToRoute('community.kta.show');

    $user->refresh();
    expect($user->name)->toBe('Andika Pujangkoro')
        ->and($user->job_title)->toBe('Founder')
        ->and($user->company)->toBe('Grapadi International')
        ->and($user->city)->toBe('Jakarta')
        ->and($user->membership_tier)->toBe(MembershipTier::Free)
        ->and($user->profile_photo)->not->toBeNull();

    Storage::disk('public')->assertExists($user->profile_photo);
});

test('public kta verification endpoint validates registered and unknown member numbers', function () {
    $user = User::factory()->create([
        'name' => 'Sarah Amelia',
        'job_title' => 'Investment Analyst',
        'is_verified_member' => true,
    ]);

    $this->get(route('kta.verify', $user->member_number))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('community/kta-verify')
            ->where('isValid', true)
            ->where('member.name', 'Sarah Amelia')
            ->where('member.is_verified_member', true)
        );

    $this->get(route('kta.verify', 'GC-2099-999999'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('community/kta-verify')
            ->where('isValid', false)
            ->where('member', null)
        );
});
