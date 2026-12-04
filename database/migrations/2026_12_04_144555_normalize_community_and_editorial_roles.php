<?php

use App\Models\User;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Spatie\Permission\Models\Role;

return new class extends Migration
{
    public function up(): void
    {
        $legacyRole = Role::query()
            ->where('name', 'community_member')
            ->where('guard_name', 'web')
            ->first();

        $communityRole = Role::query()
            ->where('name', User::MEMBER_ROLE)
            ->where('guard_name', 'web')
            ->first();

        if (! $communityRole) {
            $communityRole = Role::create([
                'name' => User::MEMBER_ROLE,
                'guard_name' => 'web',
            ]);
        }

        if ($legacyRole && $legacyRole->id !== $communityRole->id) {
            DB::table(config('permission.table_names.model_has_roles'))
                ->where('role_id', $legacyRole->id)
                ->update(['role_id' => $communityRole->id]);
            $legacyRole->delete();
        }

        // Existing editorial roles are preserved. A user may intentionally have
        // both member and author roles for access to both portals.
    }

    public function down(): void
    {
        // Role cleanup is intentionally not reversed to avoid reintroducing mixed roles.
    }
};
