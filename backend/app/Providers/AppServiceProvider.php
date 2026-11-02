<?php

namespace App\Providers;

use App\Models\User;
use App\Services\Settings\SettingsRepository;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->singleton(SettingsRepository::class);
    }

    public function boot(): void
    {
        Model::preventSilentlyDiscardingAttributes(! $this->app->isProduction());
        JsonResource::withoutWrapping();

        $this->configureRateLimiting();
        $this->configureGates();
    }

    private function configureRateLimiting(): void
    {
        $key = fn (Request $r) => $r->user()?->id ?: $r->ip();

        RateLimiter::for('api', fn (Request $r) => Limit::perMinute(180)->by($key($r)));
        RateLimiter::for('auth', fn (Request $r) => [
            Limit::perMinute(10)->by($r->ip()),
            Limit::perMinute(5)->by(mb_strtolower((string) $r->input('email')).'|'.$r->ip()),
        ]);
        RateLimiter::for('checkout', fn (Request $r) => [Limit::perMinute(6)->by($key($r)), Limit::perHour(30)->by($r->ip())]);
        RateLimiter::for('coupon', fn (Request $r) => Limit::perMinute(10)->by($key($r)));
        RateLimiter::for('cart', fn (Request $r) => Limit::perMinute(60)->by($key($r)));
        RateLimiter::for('forms', fn (Request $r) => Limit::perMinute(5)->by($r->ip()));
        RateLimiter::for('search', fn (Request $r) => Limit::perMinute(60)->by($r->ip()));
    }

    private function configureGates(): void
    {
        Gate::define('manage-settings', fn (User $user) => $user->isAdmin());
        Gate::define('manage-staff', fn (User $user) => $user->isAdmin());
    }
}
