<?php

use App\Models\CommunityEvent;
use App\Models\CommunityGroup;
use App\Models\CommunityPost;
use App\Models\CommunityPostComment;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;

beforeEach(function () {
    $this->seed(RolesAndPermissionsSeeder::class);
});

test('member can like save and comment on a community post', function () {
    $author = User::factory()->create();
    $member = User::factory()->create();
    $post = CommunityPost::factory()->create(['user_id' => $author->id]);

    $this->actingAs($member)
        ->post(route('community.posts.like', $post))
        ->assertRedirect();
    expect($post->likes()->where('user_id', $member->id)->exists())->toBeTrue();

    $this->actingAs($member)
        ->post(route('community.posts.like', $post))
        ->assertRedirect();
    expect($post->likes()->where('user_id', $member->id)->exists())->toBeFalse();

    $this->actingAs($member)
        ->post(route('community.posts.save', $post))
        ->assertRedirect();
    expect($post->saves()->where('user_id', $member->id)->exists())->toBeTrue();

    $this->actingAs($member)
        ->post(route('community.posts.comments.store', $post), [
            'body' => 'Insight yang sangat bermanfaat!',
        ])
        ->assertRedirect();

    $comment = CommunityPostComment::query()->where('community_post_id', $post->id)->first();
    expect($comment)->not->toBeNull()
        ->and($comment->body)->toBe('Insight yang sangat bermanfaat!');

    $this->actingAs($member)
        ->delete(route('community.comments.destroy', $comment))
        ->assertRedirect();
    expect(CommunityPostComment::find($comment->id))->toBeNull();
});

test('member can follow and unfollow another member', function () {
    $memberA = User::factory()->create();
    $memberB = User::factory()->create();

    $this->actingAs($memberA)
        ->post(route('community.members.follow', $memberB))
        ->assertRedirect();
    expect($memberA->following()->where('following_id', $memberB->id)->exists())->toBeTrue();

    $this->actingAs($memberA)
        ->post(route('community.members.follow', $memberB))
        ->assertRedirect();
    expect($memberA->following()->where('following_id', $memberB->id)->exists())->toBeFalse();
});

test('member can join and leave community group and rsvp event', function () {
    $member = User::factory()->create();
    $group = CommunityGroup::factory()->create(['name' => 'Business Growth']);
    $event = CommunityEvent::factory()->create(['title' => 'Networking Night']);

    $this->actingAs($member)
        ->post(route('community.groups.join', $group))
        ->assertRedirect();
    expect($group->members()->where('user_id', $member->id)->exists())->toBeTrue();

    $this->actingAs($member)
        ->post(route('community.events.rsvp', $event))
        ->assertRedirect();
    expect($event->attendees()->where('user_id', $member->id)->exists())->toBeTrue();

    $this->get(route('community.groups.show', $group))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('community/group-show'));

    $this->get(route('community.events.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('community/events'));
});
