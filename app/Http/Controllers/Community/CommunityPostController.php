<?php

namespace App\Http\Controllers\Community;

use App\Helpers\ImageHelper;
use App\Http\Controllers\Controller;
use App\Http\Requests\Community\StoreCommunityPostRequest;
use App\Models\CommunityPost;
use App\Services\MembershipService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\ValidationException;
use Throwable;

class CommunityPostController extends Controller
{
    public function store(StoreCommunityPostRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $imagePath = null;
        if ($request->hasFile('image')) {
            $imagePath = ImageHelper::storeAsWebp(
                $request->file('image'),
                'community-posts',
                quality: 82,
                maxWidth: 1200,
            );
        }

        $tags = collect($validated['tags'] ?? [])
            ->map(fn (string $tag) => ltrim(trim($tag), '#'))
            ->filter()
            ->unique()
            ->values()
            ->all();

        $user = $request->user();

        $allowedTags = '<p><br><strong><b><em><i><u><s><h2><h3><h4><ul><ol><li><blockquote><a><img><code><pre>';
        $sanitizedBody = strip_tags((string) $validated['body'], $allowedTags);

        try {
            $user->getConnection()->transaction(function () use ($user, $validated, $tags, $imagePath, $sanitizedBody): void {
                if (! MembershipService::consumePostQuota($user)) {
                    throw ValidationException::withMessages(['quota' => MembershipService::quotaExceededMessage()]);
                }

                $user->communityPosts()->create([
                    'type' => $validated['type'],
                    'opportunity_category' => $validated['opportunity_category'] ?? null,
                    'title' => $validated['title'] ?? null,
                    'body' => $sanitizedBody,
                    'community_group_id' => $validated['community_group_id'] ?? null,
                    'tags' => $tags,
                    'image' => $imagePath,
                ]);
            });
        } catch (Throwable $exception) {
            ImageHelper::delete($imagePath);

            throw $exception;
        }

        return back()->with('success', 'Postingan berhasil dibagikan ke komunitas.');
    }

    public function destroy(CommunityPost $communityPost): RedirectResponse
    {
        Gate::authorize('delete', $communityPost);

        ImageHelper::delete($communityPost->image);
        $communityPost->delete();

        return back()->with('success', 'Postingan berhasil dihapus.');
    }
}
