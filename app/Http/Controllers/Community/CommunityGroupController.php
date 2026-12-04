<?php

namespace App\Http\Controllers\Community;

use App\Http\Controllers\Controller;
use App\Models\CommunityGroup;
use App\Models\CommunityPost;
use App\Support\CommunityPresenter;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class CommunityGroupController extends Controller
{
    public function index(Request $request): Response
    {
        $viewer = $request->user();
        $joinedGroupIds = $viewer ? $viewer->communityGroups()->pluck('community_groups.id')->all() : [];

        $groups = CommunityGroup::query()
            ->active()
            ->withCount(['members', 'posts' => fn ($q) => $q->visible()])
            ->orderByDesc('members_count')
            ->get()
            ->map(fn (CommunityGroup $group) => [
                'id' => $group->id,
                'name' => $group->name,
                'slug' => $group->slug,
                'description' => $group->description,
                'accent_color' => $group->accent_color,
                'members_count' => $group->members_count,
                'posts_count' => $group->posts_count,
                'is_joined' => in_array($group->id, $joinedGroupIds, true),
            ])
            ->values();

        return Inertia::render('community/groups', [
            'groups' => $groups,
            ...CommunityPresenter::sidebarData($viewer),
        ]);
    }

    public function show(Request $request, CommunityGroup $group): Response
    {
        abort_unless($group->is_active, 404);

        $viewer = $request->user();
        $group->loadCount('members');

        $joinedGroupIds = $viewer ? $viewer->communityGroups()->pluck('community_groups.id')->all() : [];
        $likedPostIds = DB::table('community_post_likes')
            ->where($viewer !== null ? 'user_id' : 'session_id', $viewer?->id ?? $request->session()->getId())
            ->pluck('community_post_id')
            ->all();
        $savedPostIds = $viewer ? $viewer->savedCommunityPosts()->pluck('community_posts.id')->all() : [];

        $posts = $group->posts()
            ->visible()
            ->with([
                'user',
                'group:id,name,slug',
                'comments' => fn ($q) => $q->with('user:id,name,profile_photo,is_verified_member')->latest()->take(10),
            ])
            ->withCount(['likes', 'comments'])
            ->orderByDesc('is_pinned')
            ->latest()
            ->paginate(10)
            ->withQueryString()
            ->through(fn (CommunityPost $post) => CommunityPresenter::postItem($post, $viewer, $likedPostIds, $savedPostIds));

        return Inertia::render('community/group-show', [
            'group' => [
                'id' => $group->id,
                'name' => $group->name,
                'slug' => $group->slug,
                'description' => $group->description,
                'accent_color' => $group->accent_color,
                'members_count' => $group->members_count,
                'is_joined' => in_array($group->id, $joinedGroupIds, true),
            ],
            'posts' => $posts,
            ...CommunityPresenter::sidebarData($viewer),
        ]);
    }

    public function toggleJoin(Request $request, CommunityGroup $group): RedirectResponse
    {
        $user = $request->user();

        if ($group->members()->where('user_id', $user->id)->exists()) {
            $group->members()->detach($user->id);
        } else {
            $group->members()->attach($user->id);
        }

        return back();
    }
}
