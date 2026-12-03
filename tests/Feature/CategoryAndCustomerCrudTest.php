<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Customer;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CategoryAndCustomerCrudTest extends TestCase
{
    use RefreshDatabase;

    private const ROUTE_CATEGORIES = '/categories';
    private const ROUTE_CUSTOMERS = '/customers';
    private const CATEGORY_FRAPPES = 'Signature Frappes';
    private const CUSTOMER_EMAIL = 'elena.rossi@example.com';

    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
        $this->admin = User::where('email', 'admin@emberandbrew.com')->firstOrFail();
    }

    public function test_admin_can_crud_categories_with_validation(): void
    {
        // Validation on empty form
        $this->actingAs($this->admin)
            ->post(self::ROUTE_CATEGORIES, [])
            ->assertSessionHasErrors(['name', 'description']);

        // Create
        $this->actingAs($this->admin)
            ->post(self::ROUTE_CATEGORIES, [
                'name' => self::CATEGORY_FRAPPES,
                'description' => 'Blended ice beverages with whipped cream.',
            ])
            ->assertRedirect(self::ROUTE_CATEGORIES)
            ->assertSessionHas('success');

        $category = Category::where('name', self::CATEGORY_FRAPPES)->firstOrFail();

        // Duplicate name rejected
        $this->actingAs($this->admin)
            ->post(self::ROUTE_CATEGORIES, [
                'name' => self::CATEGORY_FRAPPES,
                'description' => 'Duplicate test.',
            ])
            ->assertSessionHasErrors('name');

        // Show & Edit
        $this->actingAs($this->admin)->get(self::ROUTE_CATEGORIES."/{$category->id}")->assertStatus(200);
        $this->actingAs($this->admin)->get(self::ROUTE_CATEGORIES."/{$category->id}/edit")->assertStatus(200);

        // Update
        $this->actingAs($this->admin)
            ->put(self::ROUTE_CATEGORIES."/{$category->id}", [
                'name' => 'Blended Frappes',
                'description' => 'Updated blended drinks.',
            ])
            ->assertRedirect(self::ROUTE_CATEGORIES)
            ->assertSessionHas('success');

        $this->assertDatabaseHas('categories', ['id' => $category->id, 'name' => 'Blended Frappes']);

        // Delete
        $this->actingAs($this->admin)
            ->delete(self::ROUTE_CATEGORIES."/{$category->id}")
            ->assertRedirect(self::ROUTE_CATEGORIES)
            ->assertSessionHas('success');

        $this->assertDatabaseMissing('categories', ['id' => $category->id]);
    }

    public function test_admin_can_crud_customers_with_validation(): void
    {
        // Validation on empty / invalid email
        $this->actingAs($this->admin)
            ->post(self::ROUTE_CUSTOMERS, [
                'name' => '',
                'email' => 'not-an-email',
                'phone' => '',
            ])
            ->assertSessionHasErrors(['name', 'email', 'phone']);

        // Create
        $this->actingAs($this->admin)
            ->post(self::ROUTE_CUSTOMERS, [
                'name' => 'Elena Rossi',
                'email' => self::CUSTOMER_EMAIL,
                'phone' => '+1 (555) 111-2233',
            ])
            ->assertRedirect(self::ROUTE_CUSTOMERS)
            ->assertSessionHas('success');

        $customer = Customer::where('email', self::CUSTOMER_EMAIL)->firstOrFail();

        // Duplicate email rejected
        $this->actingAs($this->admin)
            ->post(self::ROUTE_CUSTOMERS, [
                'name' => 'Duplicate Elena',
                'email' => self::CUSTOMER_EMAIL,
                'phone' => '+1 (555) 111-2234',
            ])
            ->assertSessionHasErrors('email');

        // Show & Edit
        $this->actingAs($this->admin)->get(self::ROUTE_CUSTOMERS."/{$customer->id}")->assertStatus(200);
        $this->actingAs($this->admin)->get(self::ROUTE_CUSTOMERS."/{$customer->id}/edit")->assertStatus(200);

        // Update
        $this->actingAs($this->admin)
            ->put(self::ROUTE_CUSTOMERS."/{$customer->id}", [
                'name' => 'Elena M. Rossi',
                'email' => self::CUSTOMER_EMAIL,
                'phone' => '+1 (555) 999-8877',
            ])
            ->assertRedirect(self::ROUTE_CUSTOMERS)
            ->assertSessionHas('success');

        $this->assertDatabaseHas('customers', ['id' => $customer->id, 'name' => 'Elena M. Rossi']);

        // Delete
        $this->actingAs($this->admin)
            ->delete(self::ROUTE_CUSTOMERS."/{$customer->id}")
            ->assertRedirect(self::ROUTE_CUSTOMERS)
            ->assertSessionHas('success');

        $this->assertDatabaseMissing('customers', ['id' => $customer->id]);
    }

    public function test_deleting_category_and_customer_cascades_related_records(): void
    {
        $category = Category::with('products')->firstOrFail();
        $productIds = $category->products->pluck('id')->all();
        $this->assertNotEmpty($productIds);

        $category->delete();

        foreach ($productIds as $id) {
            $this->assertDatabaseMissing('products', ['id' => $id]);
        }

        $customer = Customer::with('orders')->firstOrFail();
        $orderIds = $customer->orders->pluck('id')->all();
        $this->assertNotEmpty($orderIds);

        $customer->delete();

        foreach ($orderIds as $id) {
            $this->assertDatabaseMissing('orders', ['id' => $id]);
        }
    }
}
