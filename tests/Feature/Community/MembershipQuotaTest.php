<?php

use App\Enums\MembershipTier;
use App\Models\CommunityPost;
use App\Models\User;
use App\Services\MembershipService;
use Database\Seeders\RolesAndPermissionsSeeder;

test('new free member has 5 initial posting quota and can post up to 5 times', function () {
    $user = User::factory()->create([
        'membership_tier' => MembershipTier::Free,
    ]);

    expect(MembershipService::remainingFreePosts($user))->toBe(5)
        ->and(MembershipService::canCreateCommunityPost($user))->toBeTrue();

    for ($i = 1; $i <= 5; $i++) {
        $this->actingAs($user)
            ->post(route('community.posts.store'), [
                'type' => 'general',
                'body' => "Postingan gratis ke-{$i}",
            ])
            ->assertRedirect();
    }

    $user->refresh();
    expect($user->free_posts_used)->toBe(5)
        ->and(MembershipService::remainingFreePosts($user))->toBe(0)
        ->and(MembershipService::canCreateCommunityPost($user))->toBeFalse();
});

test('free member 6th post is locked and rejected', function () {
    $user = User::factory()->create([
        'membership_tier' => MembershipTier::Free,
        'free_posts_used' => 5,
    ]);

    $this->actingAs($user)
        ->post(route('community.posts.store'), [
            'type' => 'general',
            'body' => 'Postingan ke-6 harus terkunci',
        ])
        ->assertSessionHasErrors('quota');

    expect(CommunityPost::where('user_id', $user->id)->count())->toBe(0);
});

test('deleting an old post does not reset initial 5-post free quota', function () {
    $user = User::factory()->create([
        'membership_tier' => MembershipTier::Free,
        'free_posts_used' => 4,
    ]);

    $this->actingAs($user)
        ->post(route('community.posts.store'), [
            'type' => 'general',
            'body' => 'Postingan ke-5',
        ])
        ->assertRedirect();

    $post = CommunityPost::where('user_id', $user->id)->firstOrFail();

    $this->actingAs($user)
        ->delete(route('community.posts.destroy', $post))
        ->assertRedirect();

    $user->refresh();
    expect($user->free_posts_used)->toBe(5)
        ->and(MembershipService::canCreateCommunityPost($user))->toBeFalse();

    $this->actingAs($user)
        ->post(route('community.posts.store'), [
            'type' => 'general',
            'body' => 'Coba posting ulang setelah hapus',
        ])
        ->assertSessionHasErrors('quota');
});

test('active premium member can post beyond 5 posts without quota limit', function () {
    $user = User::factory()->create([
        'membership_tier' => MembershipTier::Pro,
        'free_posts_used' => 5,
        'membership_expires_at' => now()->addMonth(),
    ]);

    expect(MembershipService::hasActivePremium($user))->toBeTrue()
        ->and(MembershipService::remainingFreePosts($user))->toBeNull();

    $this->actingAs($user)
        ->post(route('community.posts.store'), [
            'type' => 'opportunity',
            'opportunity_category' => 'business',
            'title' => 'Promosi Usaha Premium',
            'body' => 'Postingan ke-6 berhasil untuk Premium Member.',
        ])
        ->assertRedirect();

    expect(CommunityPost::where('user_id', $user->id)->count())->toBe(1);
});

test('rich editor empty html is rejected and unsafe tags are stripped on store', function () {
    $user = User::factory()->create([
        'membership_tier' => MembershipTier::Free,
    ]);

    $this->actingAs($user)
        ->post(route('community.posts.store'), [
            'type' => 'general',
            'body' => '<p></p>',
        ])
        ->assertSessionHasErrors('body');

    $this->actingAs($user)
        ->post(route('community.posts.store'), [
            'type' => 'general',
            'body' => '<p><strong>Promo Bisnis</strong> terbaik</p><script>alert(1)</script>',
        ])
        ->assertRedirect();

    $post = CommunityPost::where('user_id', $user->id)->firstOrFail();
    expect($post->body)->toContain('<strong>Promo Bisnis</strong>')
        ->and($post->body)->not->toContain('<script>');
});

test('expired premium member falls back to free quota check', function () {
    $user = User::factory()->create([
        'membership_tier' => MembershipTier::Pro,
        'free_posts_used' => 5,
        'membership_expires_at' => now()->subDay(),
    ]);

    expect(MembershipService::hasActivePremium($user))->toBeFalse()
        ->and(MembershipService::canCreateCommunityPost($user))->toBeFalse();
});

test('admin user is automatically active premium without quota limits', function () {
    $this->seed(RolesAndPermissionsSeeder::class);

    $admin = User::factory()->create([
        'membership_tier' => MembershipTier::Free,
        'free_posts_used' => 5,
        'membership_expires_at' => null,
    ]);
    $admin->assignRole('admin');

    expect(MembershipService::resolvedTier($admin))->toBe(MembershipTier::Pro)
        ->and(MembershipService::hasActivePremium($admin))->toBeTrue()
        ->and(MembershipService::remainingFreePosts($admin))->toBeNull()
        ->and(MembershipService::canCreateCommunityPost($admin))->toBeTrue();

    $this->actingAs($admin)
        ->post(route('community.posts.store'), [
            'type' => 'general',
            'body' => 'Postingan admin tanpa batasan kuota.',
        ])
        ->assertRedirect();

    $admin->refresh();
    expect($admin->free_posts_used)->toBe(5)
        ->and(CommunityPost::where('user_id', $admin->id)->count())->toBe(1);
});
