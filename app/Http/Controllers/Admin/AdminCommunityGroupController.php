<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\CommunityGroupRequest;
use App\Models\CommunityGroup;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class AdminCommunityGroupController extends Controller
{
    public function index(): Response
    {
        $groups = CommunityGroup::query()
            ->withCount(['members', 'posts'])
            ->latest()
            ->paginate(15);

        return Inertia::render('admin/community/groups/index', [
            'groups' => $groups,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/community/groups/create');
    }

    public function store(CommunityGroupRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        CommunityGroup::create([
            'name' => $validated['name'],
            'description' => $validated['description'] ?? null,
            'accent_color' => $validated['accent_color'] ?? '#2b3b4c',
            'is_active' => $validated['is_active'] ?? true,
            'created_by' => $request->user()->id,
        ]);

        return to_route('admin.community.groups.index')
            ->with('success', 'Grup komunitas berhasil dibuat.');
    }

    public function edit(CommunityGroup $group): Response
    {
        return Inertia::render('admin/community/groups/edit', [
            'group' => $group,
        ]);
    }

    public function update(CommunityGroupRequest $request, CommunityGroup $group): RedirectResponse
    {
        $group->update($request->validated());

        return to_route('admin.community.groups.index')
            ->with('success', 'Grup komunitas berhasil diperbarui.');
    }

    public function destroy(CommunityGroup $group): RedirectResponse
    {
        $group->delete();

        return to_route('admin.community.groups.index')
            ->with('success', 'Grup komunitas berhasil dihapus.');
    }
}
