<?php

use App\Models\User;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Spatie\Permission\Models\Role;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        $role = Role::findOrCreate('community_member', 'web');
        $modelType = (new User)->getMorphClass();
        $pivotTable = config('permission.table_names.model_has_roles');

        DB::table('users')->select('id')->chunkById(500, function (Collection $users) use ($role, $modelType, $pivotTable): void {
            DB::table($pivotTable)->insertOrIgnore($users->map(fn (object $user): array => [
                'role_id' => $role->id,
                'model_id' => $user->id,
                'model_type' => $modelType,
            ])->all());
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Role::query()->where('name', 'community_member')->where('guard_name', 'web')->first()?->delete();
    }
};
