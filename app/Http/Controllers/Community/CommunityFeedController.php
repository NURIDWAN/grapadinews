<?php

namespace App\Http\Controllers\Community;

use App\Enums\CommunityPostType;
use App\Enums\OpportunityCategory;
use App\Http\Controllers\Controller;
use App\Models\CommunityPost;
use App\Support\CommunityPresenter;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class CommunityFeedController extends Controller
{
    public function index(Request $request): Response
    {
        $viewer = $request->user();
        $sort = (string) $request->input('sort', 'latest');
        $type = (string) $request->input('type', '');
        $category = (string) $request->input('category', '');
        $search = trim((string) $request->input('search', ''));
        $savedOnly = $request->boolean('saved') && $viewer !== null;
        $postId = max(0, $request->integer('post'));
        $wantsComposer = $request->boolean('compose');

        $followingIds = $viewer ? $viewer->following()->pluck('users.id')->all() : [];
        $likedPostIds = DB::table('community_post_likes')
            ->where($viewer !== null ? 'user_id' : 'session_id', $viewer?->id ?? $request->session()->getId())
            ->pluck('community_post_id')
            ->all();
        $savedPostIds = $viewer ? $viewer->savedCommunityPosts()->pluck('community_posts.id')->all() : [];

        $query = CommunityPost::query()
            ->visible()
            ->with([
                'user',
                'group:id,name,slug',
                'comments' => fn ($q) => $q->with('user:id,name,profile_photo,is_verified_member')->latest()->take(10),
            ])
            ->withCount(['likes', 'comments']);

        if ($postId > 0) {
            $query->whereKey($postId);
        }

        if ($type !== '' && CommunityPostType::tryFrom($type) !== null) {
            $query->where('type', $type);
        }

        if ($category === 'promotion') {
            $query->whereIn('opportunity_category', [
                OpportunityCategory::Business->value,
                OpportunityCategory::ProductService->value,
                OpportunityCategory::Property->value,
            ]);
        } elseif ($category !== '') {
            $query->where('opportunity_category', $category);
        }

        if ($savedOnly) {
            $query->whereIn('id', $savedPostIds ?: [0]);
        }

        if ($search !== '') {
            $query->where(function ($q) use ($search): void {
                $q->where('body', 'like', "%{$search}%")
                    ->orWhere('title', 'like', "%{$search}%")
                    ->orWhereHas('user', fn ($uq) => $uq->where('name', 'like', "%{$search}%"));
            });
        }

        if ($sort === 'following' && $viewer) {
            $ids = array_merge($followingIds, [$viewer->id]);
            $query->whereIn('user_id', $ids)->latest();
        } elseif ($sort === 'popular') {
            $query->orderByDesc('is_pinned')
                ->orderByDesc('likes_count')
                ->orderByDesc('comments_count')
                ->latest();
        } else {
            $query->orderByDesc('is_pinned')->latest();
        }

        $posts = $query->paginate(10)
            ->withQueryString()
            ->through(fn (CommunityPost $post) => CommunityPresenter::postItem(
                $post,
                $viewer,
                $likedPostIds,
                $savedPostIds,
            ));

        return Inertia::render('community/index', [
            'posts' => $posts,
            'composeRequested' => $viewer !== null && $wantsComposer,
            'guestComposeRequested' => $viewer === null && $wantsComposer,
            'filters' => [
                'sort' => $sort,
                'type' => $type,
                'category' => $category,
                'search' => $search,
                'saved' => $savedOnly,
                'post' => $postId ?: null,
            ],
            ...CommunityPresenter::sidebarData($viewer, $followingIds),
        ]);
    }
}
