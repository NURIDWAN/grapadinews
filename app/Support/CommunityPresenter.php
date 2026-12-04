<?php

namespace App\Support;

use App\Models\CommunityEvent;
use App\Models\CommunityGroup;
use App\Models\CommunityPost;
use App\Models\CommunityPostComment;
use App\Models\User;
use App\Services\MembershipService;

class CommunityPresenter
{
    /**
     * @return array{
     *     id: int,
     *     type_label: string,
     *     title: ?string,
     *     excerpt: string,
     *     image_url: ?string,
     *     created_at: string,
     *     created_at_human: string,
     *     likes_count: int,
     *     comments_count: int,
     *     author: array{id: int, name: string, profile_photo_url: ?string}
     * }
     */
    public static function postPreview(CommunityPost $post): array
    {
        $body = str($post->body)
            ->replaceMatches('/<br\b[^>]*>|<\/(?:p|li|div|h[1-6]|blockquote)>/i', ' ')
            ->stripTags()
            ->toString();

        return [
            'id' => $post->id,
            'type_label' => $post->type->label(),
            'title' => $post->title,
            'excerpt' => str(html_entity_decode($body, ENT_QUOTES | ENT_HTML5, 'UTF-8'))
                ->squish()
                ->limit(180)
                ->toString(),
            'image_url' => $post->image ? asset('storage/'.$post->image) : null,
            'created_at' => $post->created_at->toISOString(),
            'created_at_human' => $post->created_at->locale('id')->diffForHumans(),
            'likes_count' => (int) $post->likes_count,
            'comments_count' => (int) $post->comments_count,
            'author' => [
                'id' => $post->user->id,
                'name' => $post->user->name,
                'profile_photo_url' => $post->user->profile_photo ? asset('storage/'.$post->user->profile_photo) : null,
            ],
        ];
    }

    /**
     * @param  array<int, int>  $followingIds
     * @return array<string, mixed>
     */
    public static function memberSummary(User $member, ?User $viewer = null, array $followingIds = []): array
    {
        $tier = MembershipService::resolvedTier($member);
        $isPremium = $tier->isPaid();
        $remainingFreePosts = MembershipService::remainingFreePosts($member);

        return [
            'id' => $member->id,
            'name' => $member->name,
            'member_number' => $member->member_number,
            'headline' => $member->displayHeadline(),
            'job_title' => $member->job_title,
            'company' => $member->company,
            'city' => $member->city,
            'bio' => $member->bio,
            'profile_photo_url' => $member->profile_photo ? asset('storage/'.$member->profile_photo) : null,
            'membership_tier' => $tier->value,
            'membership_tier_label' => $tier->label(),
            'membership_tier_title' => $tier->title(),
            'is_premium' => $isPremium,
            'free_posts_used' => (int) $member->free_posts_used,
            'free_posts_limit' => MembershipService::FREE_POST_QUOTA,
            'remaining_free_posts' => $remainingFreePosts,
            'can_post' => MembershipService::canCreateCommunityPost($member),
            'membership_expires_at_formatted' => $member->membership_expires_at?->translatedFormat('d M Y'),
            'business_category' => $isPremium ? $member->business_category : null,
            'business_website' => $isPremium ? $member->business_website : null,
            'business_whatsapp' => $isPremium ? $member->business_whatsapp : null,
            'business_description' => $isPremium ? $member->business_description : null,
            'is_verified_member' => (bool) $member->is_verified_member,
            'member_since_formatted' => ($member->member_since ?? $member->created_at)?->translatedFormat('d M Y') ?? '—',
            'is_following' => $viewer ? in_array($member->id, $followingIds, true) : false,
            'followers_count' => $member->followers_count ?? null,
            'posts_count' => $member->community_posts_count ?? null,
        ];
    }

    /**
     * @param  array<int, int>  $likedPostIds
     * @param  array<int, int>  $savedPostIds
     * @return array<string, mixed>
     */
    public static function postItem(
        CommunityPost $post,
        ?User $viewer = null,
        array $likedPostIds = [],
        array $savedPostIds = [],
    ): array {
        $canDelete = $viewer !== null && ($post->user_id === $viewer->id || $viewer->hasRole('admin'));

        return [
            'id' => $post->id,
            'type' => $post->type->value,
            'type_label' => $post->type->label(),
            'opportunity_category' => $post->opportunity_category?->value,
            'opportunity_category_label' => $post->opportunity_category?->label(),
            'title' => $post->title,
            'body' => $post->body,
            'image_url' => $post->image ? asset('storage/'.$post->image) : null,
            'tags' => $post->tags ?? [],
            'is_pinned' => (bool) $post->is_pinned,
            'created_at_human' => $post->created_at->diffForHumans(),
            'created_at' => $post->created_at->toISOString(),
            'likes_count' => $post->likes_count ?? 0,
            'comments_count' => $post->comments_count ?? 0,
            'is_liked' => in_array($post->id, $likedPostIds, true),
            'is_saved' => $viewer ? in_array($post->id, $savedPostIds, true) : false,
            'can_delete' => $canDelete,
            'author' => self::memberSummary($post->user, $viewer),
            'group' => $post->group ? [
                'id' => $post->group->id,
                'name' => $post->group->name,
                'slug' => $post->group->slug,
            ] : null,
            'comments' => $post->relationLoaded('comments')
                ? $post->comments->map(fn (CommunityPostComment $comment) => [
                    'id' => $comment->id,
                    'body' => $comment->body,
                    'created_at_human' => $comment->created_at->diffForHumans(),
                    'can_delete' => $viewer !== null && ($comment->user_id === $viewer->id || $viewer->hasRole('admin')),
                    'author' => [
                        'id' => $comment->user->id,
                        'name' => $comment->user->name,
                        'profile_photo_url' => $comment->user->profile_photo ? asset('storage/'.$comment->user->profile_photo) : null,
                        'is_verified_member' => (bool) $comment->user->is_verified_member,
                    ],
                ])->values()->all()
                : [],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public static function viewerProfile(User $viewer): array
    {
        $viewer->loadCount([
            'followers',
            'following',
            'communityPosts' => fn ($query) => $query->visible(),
        ]);

        return [
            ...self::memberSummary($viewer),
            'connections_count' => (int) $viewer->followers_count + (int) $viewer->following_count,
            'followers_count' => (int) $viewer->followers_count,
            'following_count' => (int) $viewer->following_count,
            'posts_count' => (int) $viewer->community_posts_count,
        ];
    }

    /**
     * @param  array<int, int>|null  $followingIds
     * @return array<string, mixed>
     */
    public static function sidebarData(?User $viewer = null, ?array $followingIds = null): array
    {
        $followingIds ??= $viewer ? $viewer->following()->pluck('users.id')->all() : [];
        $joinedGroupIds = $viewer ? $viewer->communityGroups()->pluck('community_groups.id')->all() : [];
        $rsvpEventIds = $viewer ? $viewer->communityEvents()->pluck('community_events.id')->all() : [];

        $peopleToConnect = User::query()
            ->with('roles')
            ->when($viewer, fn ($q) => $q->where('id', '!=', $viewer->id))
            ->orderByDesc('is_verified_member')
            ->latest('id')
            ->take(4)
            ->get()
            ->map(fn (User $member) => self::memberSummary($member, $viewer, $followingIds))
            ->values()
            ->all();

        $featuredOpportunities = CommunityPost::query()
            ->visible()
            ->opportunities()
            ->with('user:id,name')
            ->latest()
            ->take(3)
            ->get()
            ->map(fn (CommunityPost $post) => [
                'id' => $post->id,
                'category_label' => $post->opportunity_category?->label() ?? 'OPPORTUNITY',
                'title' => $post->title ?: str($post->body)->limit(68)->toString(),
                'author_name' => $post->user->name,
                'created_at_human' => $post->created_at->diffForHumans(),
            ])
            ->values()
            ->all();

        $upcomingEvents = CommunityEvent::query()
            ->published()
            ->upcoming()
            ->withCount('attendees')
            ->take(3)
            ->get()
            ->map(fn (CommunityEvent $event) => [
                'id' => $event->id,
                'title' => $event->title,
                'slug' => $event->slug,
                'event_type' => $event->event_type,
                'location_or_link' => $event->location_or_link,
                'day' => $event->starts_at->format('d'),
                'month' => strtoupper($event->starts_at->translatedFormat('M')),
                'time' => $event->starts_at->format('H.i').' WIB',
                'attendees_count' => $event->attendees_count,
                'is_attending' => in_array($event->id, $rsvpEventIds, true),
            ])
            ->values()
            ->all();

        $popularGroups = CommunityGroup::query()
            ->active()
            ->withCount('members')
            ->orderByDesc('members_count')
            ->take(4)
            ->get()
            ->map(fn (CommunityGroup $group) => [
                'id' => $group->id,
                'name' => $group->name,
                'slug' => $group->slug,
                'accent_color' => $group->accent_color,
                'members_count' => $group->members_count,
                'is_joined' => in_array($group->id, $joinedGroupIds, true),
            ])
            ->values()
            ->all();

        return [
            'viewerProfile' => $viewer ? self::viewerProfile($viewer) : null,
            'monthlyPrice' => MembershipService::PREMIUM_MONTHLY_PRICE,
            'freePostQuota' => MembershipService::FREE_POST_QUOTA,
            'hasPendingUpgrade' => fn (): bool => $viewer?->membershipUpgrades()->where('status', 'pending')->exists() ?? false,
            'peopleToConnect' => $peopleToConnect,
            'featuredOpportunities' => $featuredOpportunities,
            'upcomingEvents' => $upcomingEvents,
            'popularGroups' => $popularGroups,
            'allGroups' => CommunityGroup::query()->active()->orderBy('name')->get(['id', 'name', 'slug']),
        ];
    }
}
