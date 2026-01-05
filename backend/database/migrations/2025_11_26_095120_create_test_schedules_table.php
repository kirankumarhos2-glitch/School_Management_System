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
        Schema::create('test_schedules', function (Blueprint $table) {
            $table->id();
             $table->unsignedBigInteger('class_id');
            // Storing arrays of data as requested
            $table->json('test')->nullable();        // ["test1", "Test"]
            $table->json('schedule')->nullable();    // [[{subject:..., date:...}]]
            $table->json('year')->nullable();        // [2025]
            $table->json('start_time')->nullable();  // [["09:00", "10:00"]]
            $table->json('end_time')->nullable();    // [["11:00", "12:00"]]
            $table->json('date')->nullable(); 
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('test_schedules');
    }
};
