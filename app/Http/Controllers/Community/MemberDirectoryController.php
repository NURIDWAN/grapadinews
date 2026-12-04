<?php

namespace App\Http\Controllers\Community;

use App\Enums\MembershipTier;
use App\Http\Controllers\Controller;
use App\Models\CommunityPost;
use App\Models\User;
use App\Support\CommunityPresenter;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class MemberDirectoryController extends Controller
{
    public function index(Request $request): Response
    {
        $viewer = $request->user();
        $search = trim((string) $request->input('search', ''));
        $tier = (string) $request->input('tier', '');
        $network = (string) $request->input('network', '');

        $followingIds = $viewer ? $viewer->following()->pluck('users.id')->all() : [];

        $query = User::query()
            ->with('roles')
            ->withCount(['followers', 'communityPosts' => fn ($q) => $q->visible()]);

        if ($search !== '') {
            $query->where(function ($q) use ($search): void {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('job_title', 'like', "%{$search}%")
                    ->orWhere('company', 'like', "%{$search}%")
                    ->orWhere('city', 'like', "%{$search}%")
                    ->orWhere('member_number', 'like', "%{$search}%");
            });
        }

        if ($tier !== '' && MembershipTier::tryFrom($tier) !== null) {
            $query->where('membership_tier', $tier);
        }

        if ($network === 'following' && $viewer) {
            $query->whereIn('id', $followingIds ?: [0]);
        }

        $members = $query->orderByDesc('is_verified_member')
            ->latest('id')
            ->paginate(12)
            ->withQueryString()
            ->through(fn (User $member) => CommunityPresenter::memberSummary($member, $viewer, $followingIds));

        return Inertia::render('community/members', [
            'members' => $members,
            'filters' => [
                'search' => $search,
                'tier' => $tier,
                'network' => $network,
            ],
            ...CommunityPresenter::sidebarData($viewer, $followingIds),
        ]);
    }

    public function show(Request $request, User $user): Response
    {
        $viewer = $request->user();
        $user->loadCount([
            'followers',
            'following',
            'communityPosts' => fn ($q) => $q->visible(),
        ]);

        $followingIds = $viewer ? $viewer->following()->pluck('users.id')->all() : [];
        $likedPostIds = DB::table('community_post_likes')
            ->where($viewer !== null ? 'user_id' : 'session_id', $viewer?->id ?? $request->session()->getId())
            ->pluck('community_post_id')
            ->all();
        $savedPostIds = $viewer ? $viewer->savedCommunityPosts()->pluck('community_posts.id')->all() : [];

        $posts = $user->communityPosts()
            ->visible()
            ->with([
                'user',
                'group:id,name,slug',
                'comments' => fn ($q) => $q->with('user:id,name,profile_photo,is_verified_member')->latest()->take(10),
            ])
            ->withCount(['likes', 'comments'])
            ->latest()
            ->paginate(10)
            ->withQueryString()
            ->through(fn (CommunityPost $post) => CommunityPresenter::postItem($post, $viewer, $likedPostIds, $savedPostIds));

        return Inertia::render('community/member-show', [
            'member' => [
                ...CommunityPresenter::memberSummary($user, $viewer, $followingIds),
                'following_count' => $user->following_count,
                'connections_count' => $user->followers_count + $user->following_count,
            ],
            'posts' => $posts,
            ...CommunityPresenter::sidebarData($viewer, $followingIds),
        ]);
    }

    public function toggleFollow(Request $request, User $user): RedirectResponse
    {
        $viewer = $request->user();

        if ($viewer->id === $user->id) {
            return back()->with('error', 'Anda tidak dapat mengikuti akun sendiri.');
        }

        if ($viewer->following()->where('following_id', $user->id)->exists()) {
            $viewer->following()->detach($user->id);
        } else {
            $viewer->following()->attach($user->id);
        }

        return back();
    }
}
