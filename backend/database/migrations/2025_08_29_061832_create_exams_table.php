<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::table('exams', function (Blueprint $table) {
            $table->json('subjects')->change();
            $table->json('start_times')->change();
            $table->json('end_times')->change();
        });
    }

    public function down()
    {
        Schema::table('exams', function (Blueprint $table) {
            $table->string('subjects')->change();
            $table->string('start_times')->change();
            $table->string('end_times')->change();
        });
    }
};
