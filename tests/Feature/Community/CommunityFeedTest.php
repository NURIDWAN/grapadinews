<?php

use App\Enums\CommunityPostType;
use App\Enums\MembershipTier;
use App\Enums\OpportunityCategory;
use App\Models\CommunityGroup;
use App\Models\CommunityPost;
use App\Models\User;
use App\Services\MembershipService;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

beforeEach(function () {
    $this->seed(RolesAndPermissionsSeeder::class);
});

test('guests and members can view community feed', function () {
    $user = User::factory()->create();
    CommunityPost::factory()->create([
        'user_id' => $user->id,
        'body' => 'Insight bisnis perdana di Grapadi Circle.',
    ]);

    $this->get(route('community.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('community/index')
            ->has('posts.data', 1)
            ->where('viewerProfile', null)
            ->where('hasPendingUpgrade', false)
            ->where('monthlyPrice', MembershipService::PREMIUM_MONTHLY_PRICE)
            ->where('freePostQuota', MembershipService::FREE_POST_QUOTA)
        );
});

test('the redesigned feed exposes actual quota and pending upgrade status', function () {
    $member = User::factory()->create(['free_posts_used' => 2]);
    $member->membershipUpgrades()->create([
        'target_tier' => MembershipTier::Pro,
        'duration_months' => 1,
        'amount' => MembershipService::PREMIUM_MONTHLY_PRICE,
        'status' => 'pending',
    ]);

    $this->actingAs($member)->get(route('community.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->where('viewerProfile.free_posts_used', 2)
            ->where('viewerProfile.remaining_free_posts', MembershipService::FREE_POST_QUOTA - 2)
            ->where('hasPendingUpgrade', true)
        );
});

test('community feed uses the active membership tier for premium promotion', function (int $daysUntilExpiry, bool $isPremium, MembershipTier $tier) {
    $member = User::factory()->create([
        'membership_tier' => MembershipTier::Pro,
        'membership_expires_at' => now()->addDays($daysUntilExpiry),
    ]);

    $this->actingAs($member)->get(route('community.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->where('viewerProfile.is_premium', $isPremium)
            ->where('viewerProfile.membership_tier', $tier->value)
            ->where('hasPendingUpgrade', false)
        );
})->with([
    'active premium' => [15, true, MembershipTier::Pro],
    'expired premium' => [-1, false, MembershipTier::Free],
]);

test('the community compose link prompts guests to sign in and opens the composer for members', function () {
    $composeUrl = route('community.index', ['compose' => 1]);

    $this->get($composeUrl)
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->where('composeRequested', false)
            ->where('guestComposeRequested', true)
        );

    $this->actingAs(User::factory()->create())->get($composeUrl)
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->where('composeRequested', true)
            ->where('guestComposeRequested', false)
        );
});

test('feed search can narrow a category to matching visible posts', function () {
    CommunityPost::factory()->opportunity('property')->create(['title' => 'Kemitraan Gudang']);
    CommunityPost::factory()->opportunity('investment')->create(['title' => 'Investasi Gudang']);
    CommunityPost::factory()->opportunity('property')->create(['title' => 'Ruko Komersial']);
    CommunityPost::factory()->opportunity('property')->create(['title' => 'Gudang Tersembunyi', 'is_hidden' => true]);

    $this->get(route('community.index', ['type' => 'opportunity', 'category' => 'property', 'search' => 'Gudang']))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->where('filters.search', 'Gudang')
            ->where('filters.category', 'property')
            ->has('posts.data', 1)
            ->where('posts.data.0.title', 'Kemitraan Gudang')
        );
});

test('a homepage preview link opens only the selected visible community post', function () {
    $post = CommunityPost::factory()->create();
    CommunityPost::factory()->create();

    $url = route('community.index', ['post' => $post->id]);

    $this->get($url)
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->where('filters.post', $post->id)
            ->has('posts.data', 1)
            ->where('posts.data.0.id', $post->id)
        );

    $post->update(['is_hidden' => true]);

    $this->get($url)
        ->assertOk()
        ->assertInertia(fn ($page) => $page->has('posts.data', 0));
});

test('the promotion filter groups business product and property opportunities', function () {
    foreach (['business', 'product_service', 'property', 'partnership'] as $category) {
        CommunityPost::factory()->opportunity($category)->create();
    }

    $this->get(route('community.index', ['type' => 'opportunity', 'category' => 'promotion']))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->where('filters.category', 'promotion')
            ->where('posts.data', fn ($posts) => $posts->pluck('opportunity_category')->sort()->values()->all() === ['business', 'product_service', 'property'])
        );
});

test('authenticated member can publish general and opportunity posts with image', function () {
    Storage::fake('public');
    $user = User::factory()->create();
    $group = CommunityGroup::factory()->create();

    $response = $this->actingAs($user)->post(route('community.posts.store'), [
        'type' => CommunityPostType::Opportunity->value,
        'opportunity_category' => OpportunityCategory::Partnership->value,
        'title' => 'Mitra Distribusi Jabodetabek',
        'body' => 'Sedang mencari mitra distribusi produk FMCG.',
        'community_group_id' => $group->id,
        'tags' => ['BusinessOpportunity', '#FMCG'],
        'image' => UploadedFile::fake()->image('pitch.jpg', 800, 600),
    ]);

    $response->assertRedirect();

    $post = CommunityPost::query()->first();
    expect($post)->not->toBeNull()
        ->and($post->type)->toBe(CommunityPostType::Opportunity)
        ->and($post->opportunity_category)->toBe(OpportunityCategory::Partnership)
        ->and($post->tags)->toBe(['BusinessOpportunity', 'FMCG'])
        ->and($post->image)->not->toBeNull();

    Storage::disk('public')->assertExists($post->image);
});

test('guests cannot create community posts', function () {
    $this->post(route('community.posts.store'), [
        'type' => 'general',
        'body' => 'Unauthorized post',
    ])->assertRedirect(route('login'));
});

test('feed filters by opportunity type and excludes hidden posts', function () {
    $user = User::factory()->create();
    CommunityPost::factory()->create(['user_id' => $user->id, 'type' => CommunityPostType::General]);
    CommunityPost::factory()->opportunity('property')->create(['user_id' => $user->id, 'title' => 'Aset Komersial']);
    CommunityPost::factory()->opportunity('investment')->create([
        'user_id' => $user->id,
        'title' => 'Hidden Opportunity',
        'is_hidden' => true,
    ]);

    $this->get(route('community.index', ['type' => 'opportunity']))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->has('posts.data', 1)
            ->where('posts.data.0.title', 'Aset Komersial')
        );
});

test('owner and admin can delete community post while other users are forbidden', function () {
    $owner = User::factory()->create();
    $other = User::factory()->create();
    $admin = User::factory()->create();
    $admin->assignRole('admin');

    $post = CommunityPost::factory()->create(['user_id' => $owner->id]);

    $this->actingAs($other)
        ->delete(route('community.posts.destroy', $post))
        ->assertForbidden();

    $this->actingAs($owner)
        ->delete(route('community.posts.destroy', $post))
        ->assertRedirect();

    expect(CommunityPost::find($post->id))->toBeNull();

    $post2 = CommunityPost::factory()->create(['user_id' => $owner->id]);
    $this->actingAs($admin)
        ->delete(route('community.posts.destroy', $post2))
        ->assertRedirect();

    expect(CommunityPost::find($post2->id))->toBeNull();
});
