<?php

namespace Tests\Feature;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    public function test_customer_can_register_login_and_fetch_profile(): void
    {
        $this->postJson('/api/v1/auth/register', [
            'name' => 'Yassine', 'email' => 'yassine@example.com', 'phone' => '0612345678',
            'password' => 'secret123', 'password_confirmation' => 'secret123',
        ])->assertCreated()->assertJsonStructure(['token', 'user' => ['id', 'email']]);

        $token = $this->postJson('/api/v1/auth/login', ['email' => 'yassine@example.com', 'password' => 'secret123'])
            ->assertOk()->json('token');

        $this->withToken($token)->getJson('/api/v1/auth/me')->assertOk()->assertJsonPath('email', 'yassine@example.com');
    }

    public function test_wrong_password_is_rejected_without_revealing_account(): void
    {
        User::factory()->create(['email' => 'a@example.com']);

        $this->postJson('/api/v1/auth/login', ['email' => 'a@example.com', 'password' => 'nope'])
            ->assertStatus(422)->assertJsonPath('errors.email.0', 'Identifiants incorrects.');
    }

    public function test_customer_cannot_reach_admin_api(): void
    {
        $customer = User::factory()->create();
        $token = $customer->createToken('customer', ['customer'])->plainTextToken;

        $this->withToken($token)->getJson('/api/v1/admin/dashboard')->assertForbidden();
        $this->postJson('/api/v1/admin/auth/login', ['email' => $customer->email, 'password' => 'password'])->assertStatus(422);
    }

    public function test_admin_needs_admin_scoped_token(): void
    {
        $admin = $this->backOfficeUser();
        $customerScoped = $admin->createToken('customer', ['customer'])->plainTextToken;

        $this->withToken($customerScoped)->getJson('/api/v1/admin/dashboard')->assertForbidden();
        $this->app['auth']->forgetGuards();
        $this->withHeaders($this->adminHeaders($admin))->getJson('/api/v1/admin/dashboard')->assertOk()->assertJsonStructure(['kpis', 'series', 'latest_orders', 'inventory']);
    }

    public function test_staff_cannot_change_settings(): void
    {
        $this->seedStore();
        $staff = $this->backOfficeUser(UserRole::Staff);

        $this->withHeaders($this->adminHeaders($staff))->getJson('/api/v1/admin/orders')->assertOk();
        $this->withHeaders($this->adminHeaders($staff))->putJson('/api/v1/admin/settings', ['settings' => ['store.name' => 'X']])->assertForbidden();
    }

    public function test_disabled_account_is_blocked(): void
    {
        $user = User::factory()->create();
        $token = $user->createToken('customer', ['customer'])->plainTextToken;
        $user->forceFill(['is_active' => false])->save();

        $this->withToken($token)->getJson('/api/v1/auth/me')->assertForbidden();
        $this->postJson('/api/v1/auth/login', ['email' => $user->email, 'password' => 'password'])->assertStatus(422);
    }

    public function test_forgot_password_does_not_enumerate_accounts(): void
    {
        $this->postJson('/api/v1/auth/forgot-password', ['email' => 'nobody@example.com'])->assertOk();
    }
}
