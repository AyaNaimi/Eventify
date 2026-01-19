<?php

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
        Schema::table('events', function (Blueprint $table) {
            $table->decimal('price', 8, 2)->default(0);
            $table->boolean('is_early_bird')->default(false);
            $table->decimal('early_bird_price', 8, 2)->nullable();
            $table->date('early_bird_deadline')->nullable();
            $table->integer('early_bird_limit')->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('events', function (Blueprint $table) {
            $table->dropColumn(['price', 'is_early_bird', 'early_bird_price', 'early_bird_deadline', 'early_bird_limit']);
        });
    }
};
