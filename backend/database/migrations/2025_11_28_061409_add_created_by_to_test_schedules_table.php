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
        

        Schema::table('test_schedules', function (Blueprint $table) {
        $table->json('created_by')->nullable()->after('date'); // Stores teacher IDs ["20", "25"]
    });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
     Schema::table('test_schedules', function (Blueprint $table) {
        $table->dropColumn('created_by');
    });
    }
};
