<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Add void tracking columns to incoming_goods and outgoing_goods tables.
     * Void is a compensating reversal — original records are preserved for full audit trail.
     */
    public function up(): void
    {
        Schema::table('incoming_goods', function (Blueprint $table) {
            $table->boolean('is_voided')->default(false)->after('notes')->index();
            $table->timestamp('voided_at')->nullable()->after('is_voided');
            $table->foreignId('voided_by')->nullable()->after('voided_at')->constrained('users')->nullOnDelete();
            $table->string('void_reason', 500)->nullable()->after('voided_by');
        });

        Schema::table('outgoing_goods', function (Blueprint $table) {
            $table->boolean('is_voided')->default(false)->after('notes')->index();
            $table->timestamp('voided_at')->nullable()->after('is_voided');
            $table->foreignId('voided_by')->nullable()->after('voided_at')->constrained('users')->nullOnDelete();
            $table->string('void_reason', 500)->nullable()->after('voided_by');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('incoming_goods', function (Blueprint $table) {
            $table->dropForeign(['voided_by']);
            $table->dropColumn(['is_voided', 'voided_at', 'voided_by', 'void_reason']);
        });

        Schema::table('outgoing_goods', function (Blueprint $table) {
            $table->dropForeign(['voided_by']);
            $table->dropColumn(['is_voided', 'voided_at', 'voided_by', 'void_reason']);
        });
    }
};
