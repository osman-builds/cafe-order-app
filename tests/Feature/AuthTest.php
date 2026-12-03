<?php

namespace Tests\Feature;

use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_user_can_register_and_defaults_to_cashier_role(): void
    {
        $response = $this->post('/register', [
            'name' => 'New Cashier',
            'email' => 'newcashier@emberandbrew.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ]);

        $response->assertRedirect('/dashboard');
        $this->assertAuthenticated();
        $this->assertDatabaseHas('users', [
            'email' => 'newcashier@emberandbrew.com',
            'role' => 'cashier',
        ]);
    }

    public function test_seeded_admin_and_cashier_can_login(): void
    {
        $this->post('/login', [
            'email' => 'admin@emberandbrew.com',
            'password' => 'password',
        ])->assertRedirect('/dashboard');

        $this->assertAuthenticatedAs(User::where('email', 'admin@emberandbrew.com')->first());

        $this->post('/logout')->assertRedirect('/');
        $this->assertGuest();

        $this->post('/login', [
            'email' => 'cashier@emberandbrew.com',
            'password' => 'password',
        ])->assertRedirect('/dashboard');

        $this->assertAuthenticatedAs(User::where('email', 'cashier@emberandbrew.com')->first());
    }

    public function test_login_fails_with_invalid_password(): void
    {
        $this->post('/login', [
            'email' => 'admin@emberandbrew.com',
            'password' => 'wrong-password',
        ])->assertSessionHasErrors('email');

        $this->assertGuest();
    }
}
