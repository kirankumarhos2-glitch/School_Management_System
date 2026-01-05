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
        Schema::create('student_additional_details', function (Blueprint $table) {
            $table->id();
            $table->string('student_id')->unique();
            $table->string('Nationality');
            $table->string('Blood_group');
            $table->string('religion');
            $table->string('category');
            $table->string('city');
            $table->string('fatherName');
            $table->string('motherName');
            $table->string('parentContact');
            $table->string('parentEmail');
            $table->string('state');
            $table->string('address');
            $table->string('previousSchool');
            $table->string('admissionType');
            $table->string('transferCertificate');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('student_additional_details');
    }
};
