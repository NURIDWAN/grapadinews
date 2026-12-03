<?php

use App\Enums\MembershipTier;
use App\Models\CommunityEvent;
use App\Models\CommunityGroup;
use App\Models\CommunityPost;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;

beforeEach(function () {
    $this->seed(RolesAndPermissionsSeeder::class);
});

test('non admin cannot access community admin endpoints', function () {
    $member = User::factory()->create();

    $this->actingAs($member)
        ->get(route('admin.community.members.index'))
        ->assertForbidden();

    $this->actingAs($member)
        ->get(route('admin.community.groups.index'))
        ->assertForbidden();
});

test('admin can update member tier and verification status', function () {
    $admin = User::factory()->create();
    $admin->assignRole('admin');
    $member = User::factory()->create();

    $this->actingAs($admin)
        ->patch(route('admin.community.members.update', $member), [
            'membership_tier' => MembershipTier::Founding->value,
            'is_verified_member' => true,
            'job_title' => 'Managing Partner',
            'company' => 'Grapadi Capital',
            'city' => 'Surabaya',
        ])
        ->assertRedirect();

    $member->refresh();
    expect($member->membership_tier)->toBe(MembershipTier::Founding)
        ->and($member->is_verified_member)->toBeTrue()
        ->and($member->job_title)->toBe('Managing Partner');
});

test('admin can create group, create event, and moderate posts', function () {
    $admin = User::factory()->create();
    $admin->assignRole('admin');
    $member = User::factory()->create();
    $post = CommunityPost::factory()->create(['user_id' => $member->id]);

    $this->actingAs($admin)
        ->post(route('admin.community.groups.store'), [
            'name' => 'Property Syndicate',
            'description' => 'Forum investasi properti.',
            'accent_color' => '#473523',
            'is_active' => true,
        ])
        ->assertRedirect(route('admin.community.groups.index'));

    expect(CommunityGroup::where('name', 'Property Syndicate')->exists())->toBeTrue();

    $this->actingAs($admin)
        ->post(route('admin.community.events.store'), [
            'title' => 'Founder Meetup 2026',
            'description' => 'Annual gathering',
            'event_type' => 'Offline',
            'location_or_link' => 'Jakarta Selatan',
            'starts_at' => now()->addDays(10)->format('Y-m-d\TH:i'),
            'is_published' => true,
        ])
        ->assertRedirect(route('admin.community.events.index'));

    expect(CommunityEvent::where('title', 'Founder Meetup 2026')->exists())->toBeTrue();

    $this->actingAs($admin)
        ->patch(route('admin.community.posts.pin', $post))
        ->assertRedirect();
    $this->actingAs($admin)
        ->patch(route('admin.community.posts.hide', $post))
        ->assertRedirect();

    $post->refresh();
    expect($post->is_pinned)->toBeTrue()
        ->and($post->is_hidden)->toBeTrue();
});
