<?php

use App\Enums\CommunityPostType;
use App\Enums\OpportunityCategory;
use App\Models\CommunityGroup;
use App\Models\CommunityPost;
use App\Models\User;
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
