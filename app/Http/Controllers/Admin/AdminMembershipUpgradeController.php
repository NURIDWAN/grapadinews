<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\MembershipUpgrade;
use App\Services\MembershipService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class AdminMembershipUpgradeController extends Controller
{
    public function index(Request $request): Response
    {
        $status = (string) $request->input('status', '');

        $query = MembershipUpgrade::query()
            ->with(['user:id,name,email,member_number,membership_tier,membership_expires_at', 'reviewer:id,name']);

        if (in_array($status, ['pending', 'approved', 'rejected'], true)) {
            $query->where('status', $status);
        }

        $upgrades = $query->latest()
            ->paginate(15)
            ->withQueryString()
            ->through(fn (MembershipUpgrade $upgrade) => [
                'id' => $upgrade->id,
                'duration_months' => $upgrade->duration_months,
                'amount' => $upgrade->amount,
                'status' => $upgrade->status,
                'notes' => $upgrade->notes,
                'admin_note' => $upgrade->admin_note,
                'payment_proof_url' => $upgrade->payment_proof ? asset('storage/'.$upgrade->payment_proof) : null,
                'created_at_formatted' => $upgrade->created_at->translatedFormat('d M Y, H:i'),
                'reviewed_at_formatted' => $upgrade->reviewed_at?->translatedFormat('d M Y, H:i'),
                'reviewer_name' => $upgrade->reviewer?->name,
                'user' => [
                    'id' => $upgrade->user->id,
                    'name' => $upgrade->user->name,
                    'email' => $upgrade->user->email,
                    'member_number' => $upgrade->user->member_number,
                    'membership_tier' => $upgrade->user->membership_tier->value,
                ],
            ]);

        return Inertia::render('admin/community/upgrades/index', [
            'upgrades' => $upgrades,
            'filters' => [
                'status' => $status,
            ],
        ]);
    }

    public function approve(Request $request, MembershipUpgrade $membershipUpgrade): RedirectResponse
    {
        if ($membershipUpgrade->status !== 'pending') {
            return back()->with('error', 'Pengajuan ini sudah diproses sebelumnya.');
        }

        DB::transaction(function () use ($request, $membershipUpgrade): void {
            $membershipUpgrade->update([
                'status' => 'approved',
                'reviewed_by' => $request->user()->id,
                'reviewed_at' => now(),
                'admin_note' => $request->input('admin_note'),
            ]);

            MembershipService::activatePremium(
                $membershipUpgrade->user,
                $membershipUpgrade->duration_months,
                $membershipUpgrade->target_tier,
            );
        });

        return back()->with('success', "Premium Member untuk {$membershipUpgrade->user->name} berhasil diaktifkan.");
    }

    public function reject(Request $request, MembershipUpgrade $membershipUpgrade): RedirectResponse
    {
        if ($membershipUpgrade->status !== 'pending') {
            return back()->with('error', 'Pengajuan ini sudah diproses sebelumnya.');
        }

        $validated = $request->validate([
            'admin_note' => ['nullable', 'string', 'max:500'],
        ]);

        $membershipUpgrade->update([
            'status' => 'rejected',
            'reviewed_by' => $request->user()->id,
            'reviewed_at' => now(),
            'admin_note' => $validated['admin_note'] ?? 'Bukti pembayaran tidak valid.',
        ]);

        return back()->with('success', "Pengajuan upgrade {$membershipUpgrade->user->name} ditolak.");
    }
}
