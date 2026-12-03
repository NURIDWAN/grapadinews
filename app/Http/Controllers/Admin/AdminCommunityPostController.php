<?php

namespace App\Http\Controllers\Admin;

use App\Helpers\ImageHelper;
use App\Http\Controllers\Controller;
use App\Models\CommunityPost;
use App\Support\CommunityPresenter;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AdminCommunityPostController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim((string) $request->input('search', ''));

        $query = CommunityPost::query()
            ->with(['user', 'group:id,name,slug'])
            ->withCount(['likes', 'comments']);

        if ($search !== '') {
            $query->where(function ($q) use ($search): void {
                $q->where('body', 'like', "%{$search}%")
                    ->orWhere('title', 'like', "%{$search}%")
                    ->orWhereHas('user', fn ($uq) => $uq->where('name', 'like', "%{$search}%"));
            });
        }

        $posts = $query->latest()
            ->paginate(15)
            ->withQueryString()
            ->through(fn (CommunityPost $post) => [
                ...CommunityPresenter::postItem($post, $request->user()),
                'is_hidden' => (bool) $post->is_hidden,
            ]);

        return Inertia::render('admin/community/posts/index', [
            'posts' => $posts,
            'filters' => [
                'search' => $search,
            ],
        ]);
    }

    public function togglePin(CommunityPost $communityPost): RedirectResponse
    {
        $communityPost->update(['is_pinned' => ! $communityPost->is_pinned]);

        return back()->with('success', $communityPost->is_pinned ? 'Postingan disematkan.' : 'Sematkan dilepas.');
    }

    public function toggleHidden(CommunityPost $communityPost): RedirectResponse
    {
        $communityPost->update(['is_hidden' => ! $communityPost->is_hidden]);

        return back()->with('success', $communityPost->is_hidden ? 'Postingan disembunyikan.' : 'Postingan ditampilkan kembali.');
    }

    public function destroy(CommunityPost $communityPost): RedirectResponse
    {
        ImageHelper::delete($communityPost->image);
        $communityPost->delete();

        return back()->with('success', 'Postingan komunitas berhasil dihapus.');
    }
}
