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
            ->post('/categories', [])
            ->assertSessionHasErrors(['name', 'description']);

        // Create
        $this->actingAs($this->admin)
            ->post('/categories', [
                'name' => 'Signature Frappes',
                'description' => 'Blended ice beverages with whipped cream.',
            ])
            ->assertRedirect('/categories')
            ->assertSessionHas('success');

        $category = Category::where('name', 'Signature Frappes')->firstOrFail();

        // Duplicate name rejected
        $this->actingAs($this->admin)
            ->post('/categories', [
                'name' => 'Signature Frappes',
                'description' => 'Duplicate test.',
            ])
            ->assertSessionHasErrors('name');

        // Show & Edit
        $this->actingAs($this->admin)->get("/categories/{$category->id}")->assertStatus(200);
        $this->actingAs($this->admin)->get("/categories/{$category->id}/edit")->assertStatus(200);

        // Update
        $this->actingAs($this->admin)
            ->put("/categories/{$category->id}", [
                'name' => 'Blended Frappes',
                'description' => 'Updated blended drinks.',
            ])
            ->assertRedirect('/categories')
            ->assertSessionHas('success');

        $this->assertDatabaseHas('categories', ['id' => $category->id, 'name' => 'Blended Frappes']);

        // Delete
        $this->actingAs($this->admin)
            ->delete("/categories/{$category->id}")
            ->assertRedirect('/categories')
            ->assertSessionHas('success');

        $this->assertDatabaseMissing('categories', ['id' => $category->id]);
    }

    public function test_admin_can_crud_customers_with_validation(): void
    {
        // Validation on empty / invalid email
        $this->actingAs($this->admin)
            ->post('/customers', [
                'name' => '',
                'email' => 'not-an-email',
                'phone' => '',
            ])
            ->assertSessionHasErrors(['name', 'email', 'phone']);

        // Create
        $this->actingAs($this->admin)
            ->post('/customers', [
                'name' => 'Elena Rossi',
                'email' => 'elena.rossi@example.com',
                'phone' => '+60 19-111 2233',
            ])
            ->assertRedirect('/customers')
            ->assertSessionHas('success');

        $customer = Customer::where('email', 'elena.rossi@example.com')->firstOrFail();

        // Duplicate email rejected
        $this->actingAs($this->admin)
            ->post('/customers', [
                'name' => 'Duplicate Elena',
                'email' => 'elena.rossi@example.com',
                'phone' => '+60 19-111 2234',
            ])
            ->assertSessionHasErrors('email');

        // Show & Edit
        $this->actingAs($this->admin)->get("/customers/{$customer->id}")->assertStatus(200);
        $this->actingAs($this->admin)->get("/customers/{$customer->id}/edit")->assertStatus(200);

        // Update
        $this->actingAs($this->admin)
            ->put("/customers/{$customer->id}", [
                'name' => 'Elena M. Rossi',
                'email' => 'elena.rossi@example.com',
                'phone' => '+60 19-999 8877',
            ])
            ->assertRedirect('/customers')
            ->assertSessionHas('success');

        $this->assertDatabaseHas('customers', ['id' => $customer->id, 'name' => 'Elena M. Rossi']);

        // Delete
        $this->actingAs($this->admin)
            ->delete("/customers/{$customer->id}")
            ->assertRedirect('/customers')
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
