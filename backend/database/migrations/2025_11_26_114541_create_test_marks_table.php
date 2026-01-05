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
        Schema::create('test_marks', function (Blueprint $table) {
            $table->id();
        $table->string('student_id');            // STU000001
        $table->unsignedBigInteger('class_id');  // Class ID

        $table->json('year')->nullable();        // JSON (["2025-26"])
        $table->json('test')->nullable();        // JSON (["SA1"])
        $table->json('subject_marks')->nullable(); // JSON array

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('test_marks');
    }
};
