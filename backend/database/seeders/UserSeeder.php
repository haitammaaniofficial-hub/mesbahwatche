<?php

namespace Database\Seeders;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        $email = env('ADMIN_EMAIL', 'admin@mesbahwatches.test');
        $password = env('ADMIN_PASSWORD');

        if (User::query()->where('email', $email)->exists()) {
            return;
        }

        if (! $password) {
            $password = Str::password(16);
            $this->command?->warn("ADMIN_PASSWORD not set — generated admin password for {$email}: {$password}");
        }

        $admin = new User(['name' => 'Administrateur', 'email' => $email, 'password' => $password]);
        $admin->forceFill(['role' => UserRole::Admin, 'email_verified_at' => now()])->save();
    }
}
