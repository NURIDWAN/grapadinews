<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('community_post_likes', function (Blueprint $table): void {
            $table->foreignId('user_id')->nullable()->change();
            $table->string('session_id')->nullable()->after('user_id');
            $table->index(['community_post_id', 'session_id']);
        });
    }

    public function down(): void
    {
        Schema::table('community_post_likes', function (Blueprint $table): void {
            $table->dropIndex(['community_post_id', 'session_id']);
            $table->dropColumn('session_id');
            $table->foreignId('user_id')->nullable(false)->change();
        });
    }
};
