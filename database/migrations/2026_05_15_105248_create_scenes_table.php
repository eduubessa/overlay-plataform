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
        Schema::create('scene_categories', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('name', 60)->unique();
            $table->string('color', 7)->default('#a78bfa');
            $table->integer('sort_order')->default(0);
            $table->timestamps();
        });

        Schema::create('scenes', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('category_id')
                ->constrained('scenes_categories')
                ->cascadeOnDelete();
            $table->string('name', 80);
            $table->string('description', 200)->nullable();
            $table->string('slug', 120)->unique();
            $table->string('icon', 10)->nullable();
            $table->string('hotkey', 8)->nullable();
            $table->boolean('is_live')->default(false);
            $table->boolean('is_system')->default(false);
            $table->integer('sort_order')->default(0);
            $table->timestamp('activated_at')->nullable();
            $table->timestamps();
        });

        Schema::create('scene_schedules', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('scene_id')->constrained('scenes')->cascadeOnDelete();
            $table->enum('type', ['datetime', 'countdown']);
            $table->timestamp('trigger_at');
            $table->unsignedInteger('duration_seconds')->nullable();
            $table->enum('status', ['pending', 'triggered', 'cancelled'])->default('pending');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('scenes');
    }
};
