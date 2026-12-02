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
                'name' => 'Single-Origin Espresso',
                'price' => 8.50,
                'stock' => 50,
                'category_id' => $hotCoffee->id,
                'badge' => 'Single Origin',
                'description' => 'Rich Ethiopian Yirgacheffe double shot with notes of dark cocoa, bergamot, and toasted hazelnut.',
                'image_url' => 'https://images.unsplash.com/photo-1510707577719-ae7c14805e3a?auto=format&fit=crop&w=800&q=80',
            ],
            [
                'name' => 'Velvet Cappuccino',
                'price' => 12.00,
                'stock' => 45,
                'category_id' => $hotCoffee->id,
                'badge' => 'Classic',
                'description' => 'Equal parts espresso, steamed milk, and airy micro-foam dusted with organic raw cacao.',
                'image_url' => 'https://images.unsplash.com/photo-1572442388796-11668a67e53d?auto=format&fit=crop&w=800&q=80',
            ],
            [
                'name' => 'Ember Honey Cinnamon Latte',
                'price' => 13.50,
                'stock' => 40,
                'category_id' => $hotCoffee->id,
                'badge' => 'Signature',
                'description' => 'House-roasted espresso infused with wildflower honey, Ceylon cinnamon, and silky textured milk.',
                'image_url' => 'https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=800&q=80',
            ],
            [
                'name' => 'Artisan Flat White',
                'price' => 13.00,
                'stock' => 35,
                'category_id' => $hotCoffee->id,
                'badge' => null,
                'description' => 'Double ristretto topped with glossy velvety steamed milk for a bold coffee-forward finish.',
                'image_url' => 'https://images.unsplash.com/photo-1577968897966-3d4325b36b61?auto=format&fit=crop&w=800&q=80',
            ],
            [
                'name' => 'Iced Long Black Americano',
                'price' => 10.00,
                'stock' => 60,
                'category_id' => $icedCoffee->id,
                'badge' => 'Refreshing',
                'description' => 'Double espresso poured over crystal-clear ice and filtered spring water for crisp citrus clarity.',
                'image_url' => 'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=800&q=80',
            ],
            [
                'name' => 'Iced Salted Caramel Macchiato',
                'price' => 15.50,
                'stock' => 30,
                'category_id' => $icedCoffee->id,
                'badge' => 'Bestseller',
                'description' => 'Chilled milk layered with Madagascar vanilla, espresso, and house-made sea-salt caramel drizzle.',
                'image_url' => 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=800&q=80',
            ],
            [
                'name' => '18-Hour Slow Cold Brew',
                'price' => 14.00,
                'stock' => 25,
                'category_id' => $icedCoffee->id,
                'badge' => 'Small Batch',
                'description' => 'Coarse-ground Kenyan & Colombian beans steeped cold for 18 hours—ultra-smooth with zero bitterness.',
                'image_url' => 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=800&q=80',
            ],
            [
                'name' => 'Uji Ceremonial Matcha Latte',
                'price' => 14.50,
                'stock' => 35,
                'category_id' => $teaMatcha->id,
                'badge' => 'Bestseller',
                'description' => 'First-harvest stone-ground Uji matcha hand-whisked to order over creamy milk, hot or iced.',
                'image_url' => 'https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=800&q=80',
            ],
            [
                'name' => 'Imperial Earl Grey Botanical Tea',
                'price' => 9.50,
                'stock' => 50,
                'category_id' => $teaMatcha->id,
                'badge' => 'Organic',
                'description' => 'High-grown black tea leaves scented with cold-pressed Calabrian bergamot and blue cornflower.',
                'image_url' => 'https://images.unsplash.com/photo-1597481499750-3e6b22637e12?auto=format&fit=crop&w=800&q=80',
            ],
            [
                'name' => 'French Cultured Butter Croissant',
                'price' => 9.00,
                'stock' => 20,
                'category_id' => $pastries->id,
                'badge' => 'Fresh Baked',
                'description' => '72-hour laminated pastry baked golden every morning with honeycomb layers and French butter.',
                'image_url' => 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=800&q=80',
            ],
            [
                'name' => 'Valrhona Dark Fudge Brownie',
                'price' => 11.50,
                'stock' => 18,
                'category_id' => $pastries->id,
                'badge' => 'Indulgent',
                'description' => '70% dark chocolate brownie with a crackly top, fudgy center, and flaky Maldon sea salt.',
                'image_url' => 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=800&q=80',
            ],
            [
                'name' => 'San Sebastián Burnt Cheesecake',
                'price' => 16.00,
                'stock' => 8,
                'category_id' => $pastries->id,
                'badge' => "Chef's Pick",
                'description' => 'Caramelized Basque crust giving way to a cloud-like vanilla bean cream cheese custard center.',
                'image_url' => 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=800&q=80',
            ],
        ];

        foreach ($products as $product) {
            Product::create($product);
        }
    }
}
