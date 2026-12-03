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
            $table->unsignedInteger('free_posts_used')->default(0)->after('membership_tier');
            $table->timestamp('membership_expires_at')->nullable()->after('free_posts_used');
            $table->string('business_category')->nullable()->after('company');
            $table->string('business_website')->nullable()->after('business_category');
            $table->string('business_whatsapp', 30)->nullable()->after('business_website');
            $table->text('business_description')->nullable()->after('business_whatsapp');
        });

        $postCounts = DB::table('community_posts')
            ->selectRaw('user_id, COUNT(*) as total')
            ->groupBy('user_id')
            ->get();

        foreach ($postCounts as $row) {
            DB::table('users')
                ->where('id', $row->user_id)
                ->update(['free_posts_used' => (int) $row->total]);
        }
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->dropColumn([
                'free_posts_used',
                'membership_expires_at',
                'business_category',
                'business_website',
                'business_whatsapp',
                'business_description',
            ]);
        });
    }
};
