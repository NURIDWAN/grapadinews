<?php

use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;

test('guests are redirected to the login page', function () {
    $response = $this->get(route('dashboard'));
    $response->assertRedirect(route('login'));
});

test('contributors can access the writing dashboard and community', function () {
    $this->seed(RolesAndPermissionsSeeder::class);
    $user = User::factory()->create();
    $user->assignRole('contributor');
    $this->actingAs($user);

    $response = $this->get(route('dashboard'));
    $response->assertOk()
        ->assertInertia(fn ($page) => $page->component('dashboard'));

    $this->get(route('community.index'))->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('community/index')
            ->where('auth.user.can_access_editorial', true)
        );
});

test('community members can use the feed without editorial access', function () {
    $user = User::factory()->create();

    $this->actingAs($user)->get(route('community.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('community/index')
            ->where('viewerProfile.id', $user->id)
            ->where('auth.user.can_access_editorial', false)
        );

    $this->get(route('dashboard'))->assertForbidden();
    $this->get(route('posts.create'))->assertForbidden();
    $this->post(route('posts.store'))->assertForbidden();
    $this->postJson(route('media.upload'))->assertForbidden();
});

test('community membership replaces the old dashboard membership page', function () {
    $user = User::factory()->create();

    $this->actingAs($user)->get(route('dashboard.membership'))
        ->assertRedirectToRoute('community.membership.index');

    $this->get(route('community.membership.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('community/membership')
            ->where('viewerProfile.id', $user->id)
            ->where('monthlyPrice', 10000)
            ->where('freePostQuota', 10)
        );
});

test('existing accounts gain community membership alongside their original role', function () {
    $this->seed(RolesAndPermissionsSeeder::class);
    $member = User::factory()->create()->removeRole(User::COMMUNITY_ROLE);
    $writer = User::factory()->create()->syncRoles('contributor');

    $migration = require database_path('migrations/2026_12_04_034348_add_community_member_role.php');
    $migration->up();
    $migration->up();

    expect($member->fresh()->getRoleNames()->all())->toBe([User::COMMUNITY_ROLE])
        ->and($writer->fresh()->hasAllRoles(['contributor', User::COMMUNITY_ROLE]))->toBeTrue();

    foreach ([$member, $writer] as $user) {
        $this->actingAs($user->fresh())
            ->get(route('community.kta.show'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('community/kta')
                ->where('member.id', $user->id)
            );
    }
});
