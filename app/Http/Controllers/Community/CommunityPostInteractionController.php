<?php

namespace App\Http\Controllers\Community;

use App\Http\Controllers\Controller;
use App\Http\Requests\Community\StoreCommunityCommentRequest;
use App\Models\CommunityPost;
use App\Models\CommunityPostComment;
use App\Models\CommunityPostLike;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class CommunityPostInteractionController extends Controller
{
    public function toggleLike(Request $request, CommunityPost $communityPost): RedirectResponse
    {
        $user = $request->user();
        $identity = $user !== null
            ? ['user_id' => $user->id, 'session_id' => null]
            : ['user_id' => null, 'session_id' => $request->session()->getId()];
        $like = CommunityPostLike::query()
            ->where('community_post_id', $communityPost->id)
            ->where($user !== null ? 'user_id' : 'session_id', $user !== null ? $user->id : $request->session()->getId())
            ->first();

        if ($like !== null) {
            $like->delete();
        } else {
            CommunityPostLike::query()->create([
                'community_post_id' => $communityPost->id,
                ...$identity,
            ]);
        }

        return back();
    }

    public function toggleSave(Request $request, CommunityPost $communityPost): RedirectResponse
    {
        $user = $request->user();

        if ($communityPost->saves()->where('user_id', $user->id)->exists()) {
            $communityPost->saves()->detach($user->id);
        } else {
            $communityPost->saves()->attach($user->id);
        }

        return back();
    }

    public function storeComment(StoreCommunityCommentRequest $request, CommunityPost $communityPost): RedirectResponse
    {
        $communityPost->comments()->create([
            'user_id' => $request->user()->id,
            'body' => $request->validated('body'),
        ]);

        return back()->with('success', 'Komentar berhasil ditambahkan.');
    }

    public function destroyComment(Request $request, CommunityPostComment $comment): RedirectResponse
    {
        $user = $request->user();

        if ($comment->user_id !== $user->id && ! $user->hasRole('admin')) {
            abort(403);
        }

        $comment->delete();

        return back()->with('success', 'Komentar dihapus.');
    }
}
