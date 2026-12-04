<?php

use App\Enums\MembershipTier;
use App\Models\MembershipUpgrade;
use App\Models\User;
use App\Services\MembershipService;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Spatie\Permission\Models\Role;

test('guests and members can view membership plans page', function () {
    $this->get(route('community.membership.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('community/membership')
            ->where('monthlyPrice', 10000)
            ->where('freePostQuota', 10)
        );
});

test('member can submit premium upgrade request with payment proof', function () {
    Storage::fake('public');

    $user = User::factory()->create([
        'membership_tier' => MembershipTier::Free,
    ]);

    $this->actingAs($user)
        ->post(route('community.membership.upgrade'), [
            'duration_months' => 3,
            'payment_proof' => UploadedFile::fake()->image('bukti.jpg', 600, 800),
            'notes' => 'Transfer BCA Rp30.000',
        ])
        ->assertRedirect(route('community.membership.index'));

    $upgrade = MembershipUpgrade::where('user_id', $user->id)->first();
    expect($upgrade)->not->toBeNull()
        ->and($upgrade->duration_months)->toBe(3)
        ->and($upgrade->amount)->toBe(30000)
        ->and($upgrade->status)->toBe('pending');
});

test('admin can approve upgrade request and activate premium membership', function () {
    Role::findOrCreate('admin');
    $admin = User::factory()->create();
    $admin->assignRole('admin');

    $member = User::factory()->create([
        'membership_tier' => MembershipTier::Free,
        'free_posts_used' => 10,
    ]);

    $upgrade = MembershipUpgrade::create([
        'user_id' => $member->id,
        'target_tier' => MembershipTier::Pro,
        'duration_months' => 1,
        'amount' => 10000,
        'status' => 'pending',
    ]);

    $this->actingAs($admin)
        ->patch(route('admin.community.upgrades.approve', $upgrade))
        ->assertRedirect();

    $upgrade->refresh();
    $member->refresh();

    expect($upgrade->status)->toBe('approved')
        ->and($upgrade->reviewed_by)->toBe($admin->id)
        ->and($member->membership_tier)->toBe(MembershipTier::Pro)
        ->and($member->is_verified_member)->toBeTrue()
        ->and($member->membership_expires_at)->not->toBeNull()
        ->and(MembershipService::hasActivePremium($member))->toBeTrue()
        ->and(MembershipService::canCreateCommunityPost($member))->toBeTrue();
});

test('admin can reject upgrade request with note', function () {
    Role::findOrCreate('admin');
    $admin = User::factory()->create();
    $admin->assignRole('admin');

    $member = User::factory()->create([
        'membership_tier' => MembershipTier::Free,
    ]);

    $upgrade = MembershipUpgrade::create([
        'user_id' => $member->id,
        'target_tier' => MembershipTier::Pro,
        'duration_months' => 1,
        'amount' => 10000,
        'status' => 'pending',
    ]);

    $this->actingAs($admin)
        ->patch(route('admin.community.upgrades.reject', $upgrade), [
            'admin_note' => 'Nominal transfer tidak sesuai.',
        ])
        ->assertRedirect();

    $upgrade->refresh();
    $member->refresh();

    expect($upgrade->status)->toBe('rejected')
        ->and($upgrade->admin_note)->toBe('Nominal transfer tidak sesuai.')
        ->and($member->membership_tier)->toBe(MembershipTier::Free);
});

test('only active premium member saves extended business profile fields', function () {
    $freeUser = User::factory()->create([
        'membership_tier' => MembershipTier::Free,
    ]);

    $this->actingAs($freeUser)
        ->post(route('community.kta.update'), [
            'name' => $freeUser->name,
            'business_category' => 'Properti',
            'business_website' => 'https://example.com',
        ])
        ->assertRedirectToRoute('community.kta.show');

    $freeUser->refresh();
    expect($freeUser->business_category)->toBeNull();

    $premiumUser = User::factory()->create([
        'membership_tier' => MembershipTier::Pro,
        'membership_expires_at' => now()->addMonth(),
    ]);

    $this->actingAs($premiumUser)
        ->post(route('community.kta.update'), [
            'name' => $premiumUser->name,
            'business_category' => 'Properti & Investasi',
            'business_website' => 'https://grapadi.example.com',
            'business_whatsapp' => '081234567890',
            'business_description' => 'Konsultan properti komersial.',
        ])
        ->assertRedirectToRoute('community.kta.show');

    $premiumUser->refresh();
    expect($premiumUser->business_category)->toBe('Properti & Investasi')
        ->and($premiumUser->business_website)->toBe('https://grapadi.example.com')
        ->and($premiumUser->business_whatsapp)->toBe('081234567890');
});
