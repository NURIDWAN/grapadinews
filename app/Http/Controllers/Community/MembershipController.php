<?php

namespace App\Http\Controllers\Community;

use App\Enums\MembershipTier;
use App\Helpers\ImageHelper;
use App\Http\Controllers\Controller;
use App\Http\Requests\Community\StoreMembershipUpgradeRequest;
use App\Models\MembershipUpgrade;
use App\Services\MembershipService;
use App\Support\CommunityPresenter;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class MembershipController extends Controller
{
    public function index(Request $request): Response
    {
        $viewer = $request->user();

        $upgrades = $viewer
            ? $viewer->membershipUpgrades()
                ->latest()
                ->take(10)
                ->get()
                ->map(fn (MembershipUpgrade $upgrade) => [
                    'id' => $upgrade->id,
                    'duration_months' => $upgrade->duration_months,
                    'amount' => $upgrade->amount,
                    'status' => $upgrade->status,
                    'notes' => $upgrade->notes,
                    'admin_note' => $upgrade->admin_note,
                    'payment_proof_url' => $upgrade->payment_proof ? asset('storage/'.$upgrade->payment_proof) : null,
                    'created_at_formatted' => $upgrade->created_at->translatedFormat('d M Y, H:i'),
                ])
                ->values()
                ->all()
            : [];

        $hasPendingUpgrade = $viewer
            ? $viewer->membershipUpgrades()->where('status', 'pending')->exists()
            : false;

        return Inertia::render('community/membership', [
            ...CommunityPresenter::sidebarData($viewer),
            'monthlyPrice' => MembershipService::PREMIUM_MONTHLY_PRICE,
            'freePostQuota' => MembershipService::FREE_POST_QUOTA,
            'hasPendingUpgrade' => $hasPendingUpgrade,
            'upgrades' => $upgrades,
        ]);
    }

    public function dashboard(Request $request): Response
    {
        $user = $request->user();

        $upgrades = $user->membershipUpgrades()
            ->latest()
            ->take(10)
            ->get()
            ->map(fn (MembershipUpgrade $upgrade) => [
                'id' => $upgrade->id,
                'duration_months' => $upgrade->duration_months,
                'amount' => $upgrade->amount,
                'status' => $upgrade->status,
                'notes' => $upgrade->notes,
                'admin_note' => $upgrade->admin_note,
                'payment_proof_url' => $upgrade->payment_proof ? asset('storage/'.$upgrade->payment_proof) : null,
                'created_at_formatted' => $upgrade->created_at->translatedFormat('d M Y, H:i'),
            ])
            ->values()
            ->all();

        return Inertia::render('member/membership', [
            'member' => CommunityPresenter::memberSummary($user, $user),
            'monthlyPrice' => MembershipService::PREMIUM_MONTHLY_PRICE,
            'freePostQuota' => MembershipService::FREE_POST_QUOTA,
            'hasPendingUpgrade' => $user->membershipUpgrades()->where('status', 'pending')->exists(),
            'upgrades' => $upgrades,
        ]);
    }

    public function store(StoreMembershipUpgradeRequest $request): RedirectResponse
    {
        $user = $request->user();

        if ($user->membershipUpgrades()->where('status', 'pending')->exists()) {
            return back()->with('error', 'Anda masih memiliki pengajuan upgrade yang sedang menunggu verifikasi admin.');
        }

        $validated = $request->validated();
        $months = (int) $validated['duration_months'];
        $amount = $months * MembershipService::PREMIUM_MONTHLY_PRICE;

        $proofPath = ImageHelper::storeAsWebp(
            $request->file('payment_proof'),
            'membership-proofs',
            quality: 82,
            maxWidth: 1200,
        );

        $user->membershipUpgrades()->create([
            'target_tier' => MembershipTier::Pro,
            'duration_months' => $months,
            'amount' => $amount,
            'payment_method' => 'bank_transfer',
            'payment_proof' => $proofPath,
            'notes' => $validated['notes'] ?? null,
            'status' => 'pending',
        ]);

        if ($request->boolean('from_dashboard')) {
            return to_route('dashboard.membership')
                ->with('success', 'Pengajuan upgrade Premium Member berhasil dikirim. Menunggu verifikasi admin.');
        }

        return to_route('community.membership.index')
            ->with('success', 'Pengajuan upgrade Premium Member berhasil dikirim. Menunggu verifikasi admin.');
    }
}
