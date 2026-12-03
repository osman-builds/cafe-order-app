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

class PaginationAndDashboardTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
        $this->admin = User::where('email', 'admin@emberandbrew.com')->firstOrFail();
    }

    public function test_product_and_order_lists_paginate_10_records_per_page(): void
    {
        $productsPage1 = $this->actingAs($this->admin)->get('/products');
        $productsPage1->assertStatus(200);
        $this->assertCount(10, $productsPage1->viewData('products'));

        $productsPage2 = $this->actingAs($this->admin)->get('/products?page=2');
        $productsPage2->assertStatus(200);
        $this->assertCount(2, $productsPage2->viewData('products'));

        $ordersPage1 = $this->actingAs($this->admin)->get('/orders');
        $ordersPage1->assertStatus(200);
        $this->assertCount(10, $ordersPage1->viewData('orders'));

        $ordersPage2 = $this->actingAs($this->admin)->get('/orders?page=2');
        $ordersPage2->assertStatus(200);
        $this->assertCount(2, $ordersPage2->viewData('orders'));
    }

    public function test_dashboard_displays_accurate_summary_counts_and_report_tables(): void
    {
        $response = $this->actingAs($this->admin)->get('/dashboard');
        $response->assertStatus(200)
            ->assertViewHas('totalCategories', Category::count())
            ->assertViewHas('totalCustomers', Customer::count())
            ->assertViewHas('totalProducts', Product::count())
            ->assertViewHas('totalOrders', Order::count());

        $products = $response->viewData('products');
        $this->assertTrue($products->every(fn ($p) => isset($p->orders_count) && $p->relationLoaded('category')));

        $customers = $response->viewData('customers');
        $this->assertTrue($customers->every(fn ($c) => isset($c->orders_count)));
    }

    public function test_adding_existing_product_to_order_increments_pivot_quantity(): void
    {
        $order = Order::with('products')->firstOrFail();
        $existingProduct = $order->products->first();
        $initialQty = (int) $existingProduct->pivot->quantity;

        $this->actingAs($this->admin)
            ->post("/orders/{$order->id}/products", [
                'product_id' => $existingProduct->id,
                'quantity' => 3,
            ])
            ->assertRedirect("/orders/{$order->id}")
            ->assertSessionHas('success');

        $this->assertDatabaseHas('order_product', [
            'order_id' => $order->id,
            'product_id' => $existingProduct->id,
            'quantity' => $initialQty + 3,
        ]);
    }
}
