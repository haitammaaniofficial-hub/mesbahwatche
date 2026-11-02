<?php

use App\Models\Cart;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('carts:prune {--days=30}', function () {
    $count = Cart::query()->where('updated_at', '<', now()->subDays((int) $this->option('days')))->delete();
    $this->info("Deleted {$count} abandoned cart(s).");
})->purpose('Delete carts that have not been updated recently');

Schedule::command('carts:prune')->daily();
Schedule::command('sanctum:prune-expired --hours=24')->daily();
