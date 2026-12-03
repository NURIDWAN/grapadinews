<?php

namespace App\Http\Controllers\Admin;

use App\Enums\MembershipTier;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateMemberMembershipRequest;
use App\Models\User;
use App\Services\MemberNumberService;
use App\Support\CommunityPresenter;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AdminCommunityMemberController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim((string) $request->input('search', ''));
        $tier = (string) $request->input('tier', '');

        $query = User::query()
            ->with('roles')
            ->withCount(['followers', 'communityPosts']);

        if ($search !== '') {
            $query->where(function ($q) use ($search): void {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('member_number', 'like', "%{$search}%")
                    ->orWhere('company', 'like', "%{$search}%");
            });
        }

        if ($tier !== '' && MembershipTier::tryFrom($tier) !== null) {
            $query->where('membership_tier', $tier);
        }

        $members = $query->latest('id')
            ->paginate(15)
            ->withQueryString()
            ->through(fn (User $member) => [
                ...CommunityPresenter::memberSummary($member),
                'email' => $member->email,
            ]);

        return Inertia::render('admin/community/members/index', [
            'members' => $members,
            'filters' => [
                'search' => $search,
                'tier' => $tier,
            ],
            'tiers' => collect(MembershipTier::cases())->map(fn (MembershipTier $item) => [
                'value' => $item->value,
                'label' => $item->label(),
            ])->all(),
        ]);
    }

    public function update(UpdateMemberMembershipRequest $request, User $user): RedirectResponse
    {
        MemberNumberService::assignToUser($user);

        $validated = $request->validated();
        $user->update([
            'membership_tier' => $validated['membership_tier'],
            'is_verified_member' => $validated['is_verified_member'],
            'job_title' => $validated['job_title'] ?? $user->job_title,
            'company' => $validated['company'] ?? $user->company,
            'city' => $validated['city'] ?? $user->city,
        ]);

        return back()->with('success', "Keanggotaan {$user->name} berhasil diperbarui.");
    }
}
