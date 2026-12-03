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

class CafeOrderSystemTest extends TestCase
{
    use RefreshDatabase;

    private const ROUTE_LOGIN = '/login';
    private const ROUTE_DASHBOARD = '/dashboard';
    private const ROUTE_PRODUCTS = '/products';
    private const ROUTE_ORDERS = '/orders';
    private const ROUTE_CATEGORIES = '/categories';
    private const ROUTE_CUSTOMERS = '/customers';
    private const SUFFIX_CREATE = '/create';
    private const ADMIN_EMAIL = 'admin@emberandbrew.com';
    private const CASHIER_EMAIL = 'cashier@emberandbrew.com';

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_guest_can_view_welcome_login_and_register_pages(): void
    {
        $this->get('/')->assertStatus(200)->assertSee(config('app.name'));
        $this->get(self::ROUTE_LOGIN)->assertStatus(200)->assertSee('Login');
        $this->get('/register')->assertStatus(200)->assertSee('Register');
    }

    public function test_guest_is_redirected_from_protected_routes(): void
    {
        $this->get(self::ROUTE_DASHBOARD)->assertRedirect(self::ROUTE_LOGIN);
        $this->get(self::ROUTE_PRODUCTS)->assertRedirect(self::ROUTE_LOGIN);
        $this->get(self::ROUTE_ORDERS)->assertRedirect(self::ROUTE_LOGIN);
        $this->get(self::ROUTE_CATEGORIES)->assertRedirect(self::ROUTE_LOGIN);
        $this->get(self::ROUTE_CUSTOMERS)->assertRedirect(self::ROUTE_LOGIN);
    }

    public function test_seeded_data_meets_minimum_requirements_and_relationships(): void
    {
        $this->assertGreaterThanOrEqual(3, Category::count());
        $this->assertGreaterThanOrEqual(3, Customer::count());
        $this->assertGreaterThanOrEqual(8, Product::count());
        $this->assertGreaterThanOrEqual(5, Order::count());

        $this->assertDatabaseHas('users', ['email' => self::ADMIN_EMAIL, 'role' => 'admin']);
        $this->assertDatabaseHas('users', ['email' => self::CASHIER_EMAIL, 'role' => 'cashier']);

        foreach (Order::with('products')->get() as $order) {
            $this->assertGreaterThanOrEqual(2, $order->products->count());
            $this->assertNotNull($order->customer);
        }
    }

    public function test_admin_can_access_all_modules_and_sees_crud_buttons(): void
    {
        $admin = User::where('email', self::ADMIN_EMAIL)->firstOrFail();

        $this->actingAs($admin)->get(self::ROUTE_DASHBOARD)
            ->assertStatus(200)
            ->assertSee('Total Categories')
            ->assertSee('Products &amp; Order Count', false)
            ->assertSee('Customers &amp; Order Count', false)
            ->assertSee('Categories')
            ->assertSee('Customers');

        $this->actingAs($admin)->get(self::ROUTE_PRODUCTS)
            ->assertStatus(200)
            ->assertSee('+ Add Product')
            ->assertSee('Edit')
            ->assertSee('Delete');

        $this->actingAs($admin)->get(self::ROUTE_CATEGORIES)->assertStatus(200);
        $this->actingAs($admin)->get(self::ROUTE_CATEGORIES.self::SUFFIX_CREATE)->assertStatus(200);
        $this->actingAs($admin)->get(self::ROUTE_CUSTOMERS)->assertStatus(200);
        $this->actingAs($admin)->get(self::ROUTE_CUSTOMERS.self::SUFFIX_CREATE)->assertStatus(200);
    }

    public function test_cashier_authorization_rules_are_enforced(): void
    {
        $cashier = User::where('email', self::CASHIER_EMAIL)->firstOrFail();
        $product = Product::firstOrFail();

        // Can view dashboard, products, and orders
        $this->actingAs($cashier)->get(self::ROUTE_DASHBOARD)->assertStatus(200);
        $this->actingAs($cashier)->get(self::ROUTE_ORDERS)->assertStatus(200);

        // Product list hides Add, Edit, Delete buttons from cashier
        $response = $this->actingAs($cashier)->get(self::ROUTE_PRODUCTS);
        $response->assertStatus(200)
            ->assertDontSee('+ Add Product')
            ->assertDontSee('>Edit</a>', false)
            ->assertDontSee('>Delete<', false);

        // ProductPolicy forbids cashier from create/store/edit/update/delete
        $this->actingAs($cashier)->get(self::ROUTE_PRODUCTS.self::SUFFIX_CREATE)->assertStatus(403);
        $this->actingAs($cashier)->post(self::ROUTE_PRODUCTS, [])->assertStatus(403);
        $this->actingAs($cashier)->get(self::ROUTE_PRODUCTS."/{$product->id}/edit")->assertStatus(403);
        $this->actingAs($cashier)->put(self::ROUTE_PRODUCTS."/{$product->id}", [])->assertStatus(403);
        $this->actingAs($cashier)->delete(self::ROUTE_PRODUCTS."/{$product->id}")->assertStatus(403);

        // Admin-only Gate returns 403 on Category and Customer routes
        $this->actingAs($cashier)->get(self::ROUTE_CATEGORIES)->assertStatus(403);
        $this->actingAs($cashier)->get(self::ROUTE_CATEGORIES.self::SUFFIX_CREATE)->assertStatus(403);
        $this->actingAs($cashier)->get(self::ROUTE_CUSTOMERS)->assertStatus(403);
        $this->actingAs($cashier)->get(self::ROUTE_CUSTOMERS.self::SUFFIX_CREATE)->assertStatus(403);
    }

    public function test_product_crud_and_validation(): void
    {
        $admin = User::where('email', self::ADMIN_EMAIL)->firstOrFail();
        $category = Category::firstOrFail();

        // Empty submission fails validation
        $this->actingAs($admin)->post(self::ROUTE_PRODUCTS, [])
            ->assertSessionHasErrors(['name', 'price', 'stock', 'category_id']);

        // Valid creation
        $this->actingAs($admin)->post(self::ROUTE_PRODUCTS, [
            'name' => 'Mocha Frappe',
            'price' => 16.50,
            'stock' => 25,
            'category_id' => $category->id,
        ])->assertRedirect(self::ROUTE_PRODUCTS)->assertSessionHas('success');

        $product = Product::where('name', 'Mocha Frappe')->firstOrFail();

        // Update
        $this->actingAs($admin)->put(self::ROUTE_PRODUCTS."/{$product->id}", [
            'name' => 'Iced Mocha Frappe',
            'price' => 17.00,
            'stock' => 20,
            'category_id' => $category->id,
        ])->assertRedirect(self::ROUTE_PRODUCTS)->assertSessionHas('success');

        $this->assertDatabaseHas('products', ['id' => $product->id, 'name' => 'Iced Mocha Frappe']);

        // Delete
        $this->actingAs($admin)->delete(self::ROUTE_PRODUCTS."/{$product->id}")
            ->assertRedirect(self::ROUTE_PRODUCTS)->assertSessionHas('success');

        $this->assertDatabaseMissing('products', ['id' => $product->id]);
    }

    public function test_order_crud_and_pivot_product_management(): void
    {
        $cashier = User::where('email', self::CASHIER_EMAIL)->firstOrFail();
        $customer = Customer::firstOrFail();
        $product1 = Product::firstOrFail();
        $product2 = Product::skip(1)->firstOrFail();

        // Create new empty order
        $this->actingAs($cashier)->post(self::ROUTE_ORDERS, [
            'order_no' => 'ORD-9999',
            'order_date' => '2026-12-01',
            'status' => 'Pending',
            'customer_id' => $customer->id,
        ])->assertRedirect(self::ROUTE_ORDERS)->assertSessionHas('success');

        $order = Order::where('order_no', 'ORD-9999')->firstOrFail();

        // Before adding products
        $this->actingAs($cashier)->get(self::ROUTE_ORDERS."/{$order->id}")
            ->assertStatus(200)
            ->assertSee('No products have been added to this order yet.');

        // Add two products
        $this->actingAs($cashier)->post(self::ROUTE_ORDERS."/{$order->id}/products", [
            'product_id' => $product1->id,
            'quantity' => 2,
        ])->assertRedirect(self::ROUTE_ORDERS."/{$order->id}");

        $this->actingAs($cashier)->post(self::ROUTE_ORDERS."/{$order->id}/products", [
            'product_id' => $product2->id,
            'quantity' => 1,
        ])->assertRedirect(self::ROUTE_ORDERS."/{$order->id}");

        // Update quantity using updateExistingPivot
        $this->actingAs($cashier)->put(self::ROUTE_ORDERS."/{$order->id}/products/{$product1->id}", [
            'quantity' => 3,
        ])->assertRedirect(self::ROUTE_ORDERS."/{$order->id}");

        $this->assertDatabaseHas('order_product', [
            'order_id' => $order->id,
            'product_id' => $product1->id,
            'quantity' => 3,
        ]);

        // Grand total rendered on show page in USD
        $expectedGrandTotal = number_format(($product1->price * 3) + ($product2->price * 1), 2);
        $this->actingAs($cashier)->get(self::ROUTE_ORDERS."/{$order->id}")
            ->assertStatus(200)
            ->assertSee('$'.$expectedGrandTotal);

        // Remove product
        $this->actingAs($cashier)->delete(self::ROUTE_ORDERS."/{$order->id}/products/{$product2->id}")
            ->assertRedirect(self::ROUTE_ORDERS."/{$order->id}");

        $this->assertDatabaseMissing('order_product', [
            'order_id' => $order->id,
            'product_id' => $product2->id,
        ]);
    }

    public function test_public_storefront_checkout_flows_from_cashier_to_kitchen(): void
    {
        $product1 = Product::firstOrFail();
        $product2 = Product::skip(1)->firstOrFail();
        $initialStock = $product1->stock;

        // Public visitor sees ALL seeded menu items on /
        $home = $this->get('/');
        $home->assertStatus(200);
        foreach (Product::all() as $prod) {
            $home->assertSee($prod->name);
        }

        // Public visitor submits cart checkout
        $cartPayload = json_encode([
            ['product_id' => $product1->id, 'quantity' => 2, 'options' => 'Large · Oat Milk'],
            ['product_id' => $product2->id, 'quantity' => 1, 'options' => 'Warmed'],
        ]);

        $checkout = $this->post('/storefront/checkout', [
            'customer_name' => 'Jordan Taylor',
            'customer_email' => 'jordan.taylor@example.com',
            'customer_phone' => '+1 (555) 999-1122',
            'order_type' => 'Takeaway',
            'notes' => 'Extra napkins please',
            'cart_json' => $cartPayload,
        ]);

        $order = Order::latest('id')->firstOrFail();
        $checkout->assertRedirect("/track/{$order->order_no}");
        $this->assertEquals('Pending', $order->status);
        $this->assertEquals($initialStock - 2, $product1->fresh()->stock);

        // Public tracker displays order & USD total
        $this->get("/track/{$order->order_no}")
            ->assertStatus(200)
            ->assertSee($order->order_no)
            ->assertSee('1. With Cashier');

        // Cashier sees order on Kitchen board & advances Pending -> Preparing -> Ready -> Completed
        $cashier = User::where('email', self::CASHIER_EMAIL)->firstOrFail();
        $this->actingAs($cashier)->get('/kitchen')->assertStatus(200)->assertSee($order->order_no);

        $this->actingAs($cashier)->patch(self::ROUTE_ORDERS."/{$order->id}/status", ['status' => 'Preparing'])->assertRedirect();
        $this->assertEquals('Preparing', $order->fresh()->status);

        $this->actingAs($cashier)->patch(self::ROUTE_ORDERS."/{$order->id}/status", ['status' => 'Ready'])->assertRedirect();
        $this->assertEquals('Ready', $order->fresh()->status);

        $this->actingAs($cashier)->patch(self::ROUTE_ORDERS."/{$order->id}/status", ['status' => 'Completed'])->assertRedirect();
        $this->assertEquals('Completed', $order->fresh()->status);
    }
}
