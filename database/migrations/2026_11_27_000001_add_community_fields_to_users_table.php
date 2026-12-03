<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->string('member_number')->nullable()->unique()->after('bio');
            $table->string('job_title')->nullable()->after('member_number');
            $table->string('company')->nullable()->after('job_title');
            $table->string('city')->nullable()->after('company');
            $table->string('membership_tier')->default('free')->after('city');
            $table->boolean('is_verified_member')->default(false)->after('membership_tier');
            $table->timestamp('member_since')->nullable()->after('is_verified_member');
        });

        $existingUsers = DB::table('users')->whereNull('member_number')->select(['id', 'created_at'])->get();
        foreach ($existingUsers as $user) {
            $year = $user->created_at ? date('Y', strtotime((string) $user->created_at)) : date('Y');
            $memberNumber = sprintf('GC-%s-%06d', $year, $user->id);
            DB::table('users')
                ->where('id', $user->id)
                ->update([
                    'member_number' => $memberNumber,
                    'member_since' => $user->created_at ?? now(),
                ]);
        }
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->dropUnique(['member_number']);
            $table->dropColumn([
                'member_number',
                'job_title',
                'company',
                'city',
                'membership_tier',
                'is_verified_member',
                'member_since',
            ]);
        });
    }
};
