<?php

use App\Enums\MembershipTier;
use App\Enums\PostStatus;
use App\Models\Category;
use App\Models\CommunityPost;
use App\Models\Post;
use App\Models\User;
use App\Services\MembershipService;
use Database\Seeders\RolesAndPermissionsSeeder;

test('new free member can publish 10 community posts', function () {
    $user = User::factory()->create([
        'membership_tier' => MembershipTier::Free,
    ]);

    expect(MembershipService::remainingFreePosts($user))->toBe(10)
        ->and(MembershipService::canCreateCommunityPost($user))->toBeTrue();

    for ($i = 1; $i <= 10; $i++) {
        $this->actingAs($user)
            ->post(route('community.posts.store'), [
                'type' => 'general',
                'body' => "Postingan gratis ke-{$i}",
            ])
            ->assertRedirect();
    }

    $user->refresh();
    expect($user->free_posts_used)->toBe(10)
        ->and(MembershipService::remainingFreePosts($user))->toBe(0)
        ->and(MembershipService::canCreateCommunityPost($user))->toBeFalse();
});

test('a free member cannot publish an eleventh community post', function () {
    $user = User::factory()->create([
        'membership_tier' => MembershipTier::Free,
        'free_posts_used' => 10,
    ]);

    $this->actingAs($user)
        ->post(route('community.posts.store'), [
            'type' => 'general',
            'body' => 'Postingan ke-11 harus terkunci',
        ])
        ->assertSessionHasErrors('quota');

    expect(CommunityPost::where('user_id', $user->id)->count())->toBe(0);
});

test('deleting a community post does not reset the free quota', function () {
    $user = User::factory()->create([
        'membership_tier' => MembershipTier::Free,
        'free_posts_used' => 9,
    ]);

    $this->actingAs($user)
        ->post(route('community.posts.store'), [
            'type' => 'general',
            'body' => 'Postingan ke-10',
        ])
        ->assertRedirect();

    $post = CommunityPost::where('user_id', $user->id)->firstOrFail();

    $this->actingAs($user)
        ->delete(route('community.posts.destroy', $post))
        ->assertRedirect();

    $user->refresh();
    expect($user->free_posts_used)->toBe(10)
        ->and(MembershipService::canCreateCommunityPost($user))->toBeFalse();

    $this->actingAs($user)
        ->post(route('community.posts.store'), [
            'type' => 'general',
            'body' => 'Coba posting ulang setelah hapus',
        ])
        ->assertSessionHasErrors('quota');
});

test('active premium member can post after using all 10 free posts', function () {
    $user = User::factory()->create([
        'membership_tier' => MembershipTier::Pro,
        'free_posts_used' => 10,
        'membership_expires_at' => now()->addMonth(),
    ]);

    expect(MembershipService::hasActivePremium($user))->toBeTrue()
        ->and(MembershipService::remainingFreePosts($user))->toBeNull();

    $this->actingAs($user)
        ->post(route('community.posts.store'), [
            'type' => 'opportunity',
            'opportunity_category' => 'business',
            'title' => 'Promosi Usaha Premium',
            'body' => 'Postingan ke-11 berhasil untuk Premium Member.',
        ])
        ->assertRedirect();

    expect(CommunityPost::where('user_id', $user->id)->count())->toBe(1);
});

test('a stale member record cannot consume the last available quota twice', function () {
    $user = User::factory()->create(['free_posts_used' => 9]);
    $staleUser = $user->fresh();

    expect(MembershipService::consumePostQuota($user))->toBeTrue()
        ->and(MembershipService::consumePostQuota($staleUser))->toBeFalse()
        ->and($user->fresh()->free_posts_used)->toBe(10);
});

test('a contributor can submit an eleventh article after exhausting the community quota', function () {
    $this->seed(RolesAndPermissionsSeeder::class);
    $writer = User::factory()->create(['free_posts_used' => 10])->assignRole('contributor');
    $category = Category::factory()->create();
    Post::factory()->for($writer, 'user')->count(10)->create(['category_id' => $category->id]);

    expect(MembershipService::canCreateCommunityPost($writer))->toBeFalse();

    $this->actingAs($writer)
        ->post(route('posts.store'), [
            'title' => 'Artikel Kesebelas',
            'body' => 'Artikel ini diajukan untuk peninjauan redaksi.',
            'category_id' => $category->id,
            'status' => PostStatus::Pending->value,
        ])
        ->assertRedirectToRoute('posts.index');

    expect($writer->posts()->count())->toBe(11)
        ->and($writer->fresh()->free_posts_used)->toBe(10);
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
        'free_posts_used' => 10,
        'membership_expires_at' => now()->subDay(),
    ]);

    expect(MembershipService::hasActivePremium($user))->toBeFalse()
        ->and(MembershipService::canCreateCommunityPost($user))->toBeFalse();
});

test('admin user is automatically active premium without quota limits', function () {
    $this->seed(RolesAndPermissionsSeeder::class);

    $admin = User::factory()->create([
        'membership_tier' => MembershipTier::Free,
        'free_posts_used' => 10,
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
    expect($admin->free_posts_used)->toBe(10)
        ->and(CommunityPost::where('user_id', $admin->id)->count())->toBe(1);
});
