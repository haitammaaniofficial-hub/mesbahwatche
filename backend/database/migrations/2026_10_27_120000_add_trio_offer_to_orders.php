<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Records the 1+1=3 offer on orders: the value given away (also included in
 * discount_total) and how many units of each line were free.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->decimal('offer_discount', 10, 2)->default(0)->after('discount_total');
        });
        Schema::table('order_items', function (Blueprint $table) {
            $table->unsignedSmallInteger('free_quantity')->default(0)->after('quantity');
        });
    }

    public function down(): void
    {
        Schema::table('order_items', fn (Blueprint $table) => $table->dropColumn('free_quantity'));
        Schema::table('orders', fn (Blueprint $table) => $table->dropColumn('offer_discount'));
    }
};
