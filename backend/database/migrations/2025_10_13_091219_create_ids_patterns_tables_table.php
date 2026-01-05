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
        Schema::create('ids_patterns_tables', function (Blueprint $table) {
            $table->id();
            $table->string("name");
            $table->string("prefix");
            $table->integer("length");
            $table->timestamps();
        });
    }


    public function down(): void
    {
        Schema::dropIfExists('ids_patterns_tables');
    }
};
