<?php

use App\Models\User;
use Illuminate\Database\Migrations\Migration;
use Spatie\Permission\Models\Role;

return new class extends Migration
{
    public function up(): void
    {
        foreach ([User::MEMBER_ROLE, User::AUTHOR_ROLE, 'admin'] as $role) {
            Role::findOrCreate($role, 'web');
        }
    }

    public function down(): void
    {
        // Portal roles may be in use by existing accounts and are not removed.
    }
};
