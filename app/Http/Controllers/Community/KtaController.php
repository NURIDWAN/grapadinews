<?php

namespace App\Http\Controllers\Community;

use App\Helpers\ImageHelper;
use App\Http\Controllers\Controller;
use App\Http\Requests\Community\UpdateKtaRequest;
use App\Models\User;
use App\Services\MemberNumberService;
use App\Services\MembershipService;
use App\Support\CommunityPresenter;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class KtaController extends Controller
{
    public function show(Request $request): Response
    {
        $user = $request->user();
        MemberNumberService::assignToUser($user);
        $user->refresh();

        return Inertia::render('community/kta', [
            'member' => CommunityPresenter::memberSummary($user, $user),
            'memberSinceIso' => ($user->member_since ?? $user->created_at)?->toDateString(),
            'verifyUrl' => route('kta.verify', $user->member_number),
        ]);
    }

    public function update(UpdateKtaRequest $request): RedirectResponse
    {
        $user = $request->user();
        $validated = $request->validated();

        $attributes = [
            'name' => $validated['name'],
            'job_title' => $validated['job_title'] ?? null,
            'company' => $validated['company'] ?? null,
            'city' => $validated['city'] ?? null,
            'bio' => $validated['bio'] ?? null,
        ];

        if (MembershipService::hasActivePremium($user)) {
            $attributes['business_category'] = $validated['business_category'] ?? null;
            $attributes['business_website'] = $validated['business_website'] ?? null;
            $attributes['business_whatsapp'] = $validated['business_whatsapp'] ?? null;
            $attributes['business_description'] = $validated['business_description'] ?? null;
        }

        $user->fill($attributes);

        if ($request->hasFile('profile_photo')) {
            ImageHelper::delete($user->profile_photo);
            $user->profile_photo = ImageHelper::storeAsWebp(
                $request->file('profile_photo'),
                'profile-photos',
                quality: 85,
                maxWidth: 600,
            );
        }

        $user->save();

        if ($request->boolean('from_dashboard')) {
            return to_route('dashboard')->with('success', 'Pengaturan member berhasil diperbarui.');
        }

        return to_route('kta.show')->with('success', 'Data KTA Digital berhasil diperbarui.');
    }

    public function verify(string $memberNumber): Response
    {
        $member = User::query()
            ->with('roles')
            ->where('member_number', $memberNumber)
            ->withCount(['followers', 'communityPosts' => fn ($q) => $q->visible()])
            ->first();

        return Inertia::render('community/kta-verify', [
            'searchedNumber' => $memberNumber,
            'isValid' => $member !== null,
            'member' => $member ? CommunityPresenter::memberSummary($member) : null,
            'verifyUrl' => $member ? route('kta.verify', $member->member_number) : null,
        ]);
    }
}
