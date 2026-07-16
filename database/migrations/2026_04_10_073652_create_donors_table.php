<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('donors', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('twitch_id')->unique();
            $table->string('username');
            $table->decimal('total_contributed', 12, 2)->default(0);
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('donation_contributions', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('donor_id');
            $table->foreignUuid('donation_goal_id');
            $table->decimal('amount', 12, 2);
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('donation_goals', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('streamer_id')->unique()->index();
            $table->string('name');
            $table->string('target_amount', 12, 2);
            $table->string('current_amount', 12, 2)->default(0);
            $table->string('currency')->default('EUR');
            $table->boolean('is_active')->default(true);
            $table->timestamps();
            $table->softDeletes();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('donation_goals');
        Schema::dropIfExists('donation_contributions');
        Schema::dropIfExists('donors');
    }
};
