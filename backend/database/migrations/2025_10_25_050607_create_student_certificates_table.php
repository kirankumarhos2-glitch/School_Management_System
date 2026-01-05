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
       
    Schema::create('student_certificates', function (Blueprint $table) {
        $table->id();
        $table->string('student_id');
        $table->string('student_name');
        $table->string('class_name')->nullable();
        $table->string('section')->nullable();
        $table->string('gender')->nullable();
        $table->string('certificate_type');
        $table->text('certificate_body');
        $table->timestamps();
    });
}


    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('student_certificates');
    }
};
