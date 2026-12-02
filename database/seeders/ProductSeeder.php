<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Seeder;

class ProductSeeder extends Seeder
{
    public function run(): void
    {
        $hotCoffee = Category::where('name', 'Hot Coffee')->firstOrFail();
        $icedCoffee = Category::where('name', 'Iced Coffee')->firstOrFail();
        $teaMatcha = Category::where('name', 'Tea & Matcha')->firstOrFail();
        $pastries = Category::where('name', 'Pastries & Cakes')->firstOrFail();

        $products = [
            [
                'name' => 'House Reserve Espresso',
                'price' => 3.50,
                'stock' => 50,
                'category_id' => $hotCoffee->id,
                'badge' => 'House Roast',
                'description' => 'Rich double-shot espresso with notes of dark cocoa, roasted hazelnut, and golden crema.',
                'image_url' => 'https://images.unsplash.com/photo-1510707577719-ae7c14805e3a?auto=format&fit=crop&w=800&q=80',
            ],
            [
                'name' => 'Velvet Cappuccino',
                'price' => 4.75,
                'stock' => 45,
                'category_id' => $hotCoffee->id,
                'badge' => 'Classic',
                'description' => 'Equal parts double espresso, steamed milk, and airy micro-foam dusted with organic raw cocoa.',
                'image_url' => 'https://images.unsplash.com/photo-1572442388796-11668a67e53d?auto=format&fit=crop&w=800&q=80',
            ],
            [
                'name' => 'Ember Honey Cinnamon Latte',
                'price' => 5.50,
                'stock' => 40,
                'category_id' => $hotCoffee->id,
                'badge' => 'Signature',
                'description' => 'House-roasted espresso infused with wildflower honey, warm cinnamon spice, and silky steamed milk.',
                'image_url' => 'https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=800&q=80',
            ],
            [
                'name' => 'Artisan Flat White',
                'price' => 5.00,
                'stock' => 35,
                'category_id' => $hotCoffee->id,
                'badge' => null,
                'description' => 'Double ristretto topped with glossy velvety micro-foam for a smooth, coffee-forward finish.',
                'image_url' => 'https://images.unsplash.com/photo-1577968897966-3d4325b36b61?auto=format&fit=crop&w=800&q=80',
            ],
            [
                'name' => 'Iced Long Black Americano',
                'price' => 4.25,
                'stock' => 60,
                'category_id' => $icedCoffee->id,
                'badge' => 'Refreshing',
                'description' => 'Double espresso poured over crystal-clear ice and filtered water for crisp, bright clarity.',
                'image_url' => 'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=800&q=80',
            ],
            [
                'name' => 'Iced Salted Caramel Macchiato',
                'price' => 5.95,
                'stock' => 30,
                'category_id' => $icedCoffee->id,
                'badge' => 'Bestseller',
                'description' => 'Chilled milk layered with pure vanilla bean, bold espresso, and house-made sea-salt caramel drizzle.',
                'image_url' => 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=800&q=80',
            ],
            [
                'name' => '18-Hour Slow Cold Brew',
                'price' => 5.25,
                'stock' => 25,
                'category_id' => $icedCoffee->id,
                'badge' => 'Small Batch',
                'description' => 'Coarse-ground specialty Arabica steeped cold for 18 hours—ultra-smooth with zero bitterness.',
                'image_url' => 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=800&q=80',
            ],
            [
                'name' => 'Ceremonial Matcha Latte',
                'price' => 5.75,
                'stock' => 35,
                'category_id' => $teaMatcha->id,
                'badge' => 'Bestseller',
                'description' => 'First-harvest stone-ground ceremonial matcha hand-whisked to order over creamy milk, hot or iced.',
                'image_url' => 'https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=800&q=80',
            ],
            [
                'name' => 'Botanical Earl Grey Tea',
                'price' => 3.95,
                'stock' => 50,
                'category_id' => $teaMatcha->id,
                'badge' => 'Organic',
                'description' => 'Whole-leaf black tea infused with cold-pressed citrus bergamot oil and blue cornflower petals.',
                'image_url' => 'https://images.unsplash.com/photo-1597481499750-3e6b22637e12?auto=format&fit=crop&w=800&q=80',
            ],
            [
                'name' => 'Artisan Butter Croissant',
                'price' => 4.25,
                'stock' => 20,
                'category_id' => $pastries->id,
                'badge' => 'Fresh Baked',
                'description' => '72-hour laminated pastry baked golden every morning with flaky honeycomb layers and cultured butter.',
                'image_url' => 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=800&q=80',
            ],
            [
                'name' => 'Dark Chocolate Fudge Brownie',
                'price' => 4.75,
                'stock' => 18,
                'category_id' => $pastries->id,
                'badge' => 'Indulgent',
                'description' => '70% dark cocoa brownie with a crackly top, fudgy center, and a pinch of flaky sea salt.',
                'image_url' => 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=800&q=80',
            ],
            [
                'name' => 'Caramelized Burnt Cheesecake',
                'price' => 6.95,
                'stock' => 9,
                'category_id' => $pastries->id,
                'badge' => "Chef's Pick",
                'description' => 'Deeply caramelized crust giving way to a cloud-like vanilla bean cream cheese custard center.',
                'image_url' => 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=800&q=80',
            ],
        ];

        foreach ($products as $product) {
            Product::create($product);
        }
    }
}
