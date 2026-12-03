<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Customer;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SecurityHardeningTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_responses_include_owasp_security_headers(): void
    {
        $response = $this->get('/');

        $response->assertStatus(200)
            ->assertHeader('X-Frame-Options', 'DENY')
            ->assertHeader('X-Content-Type-Options', 'nosniff')
            ->assertHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
            ->assertHeader('Cross-Origin-Opener-Policy', 'same-origin');

        $this->assertNotEmpty($response->headers->get('Content-Security-Policy'));
        $this->assertNotEmpty($response->headers->get('Permissions-Policy'));
    }

    public function test_public_tracker_masks_customer_pii_for_guests(): void
    {
        $order = Order::with('customer')->firstOrFail();

        $guestResponse = $this->get("/track/{$order->order_no}");
        $guestResponse->assertStatus(200)
            ->assertDontSee($order->customer->phone)
            ->assertDontSee($order->customer->email);

        $staff = User::where('email', 'cashier@emberandbrew.com')->firstOrFail();
        $this->actingAs($staff)
            ->get("/track/{$order->order_no}")
            ->assertStatus(200)
            ->assertSee($order->customer->phone);
    }

    public function test_public_checkout_cannot_overwrite_existing_customer_profile(): void
    {
        $existing = Customer::firstOrFail();
        $originalName = $existing->name;
        $originalPhone = $existing->phone;
        $product = Product::firstOrFail();

        $this->post('/storefront/checkout', [
            'customer_name' => 'Attacker Overwrite',
            'customer_email' => $existing->email,
            'customer_phone' => '+1 (555) 000-0000',
            'order_type' => 'Takeaway',
            'cart_json' => json_encode([
                ['product_id' => $product->id, 'quantity' => 1, 'options' => 'Regular'],
            ]),
        ])->assertRedirect();

        $existing->refresh();
        $this->assertSame($originalName, $existing->name);
        $this->assertSame($originalPhone, $existing->phone);
    }

    public function test_product_rejects_non_http_image_url_schemes(): void
    {
        $admin = User::where('email', 'admin@emberandbrew.com')->firstOrFail();
        $category = Category::firstOrFail();

        $this->actingAs($admin)
            ->post('/products', [
                'name' => 'XSS Attempt Coffee',
                'price' => 5.00,
                'stock' => 10,
                'category_id' => $category->id,
                'image_url' => 'javascript:alert(1)',
            ])
            ->assertSessionHasErrors('image_url');
    }
}
