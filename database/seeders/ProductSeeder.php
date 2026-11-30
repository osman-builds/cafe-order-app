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
            ['name' => 'Espresso', 'price' => 8.50, 'stock' => 50, 'category_id' => $hotCoffee->id],
            ['name' => 'Cappuccino', 'price' => 12.00, 'stock' => 45, 'category_id' => $hotCoffee->id],
            ['name' => 'Café Latte', 'price' => 12.50, 'stock' => 40, 'category_id' => $hotCoffee->id],
            ['name' => 'Flat White', 'price' => 13.00, 'stock' => 35, 'category_id' => $hotCoffee->id],
            ['name' => 'Iced Americano', 'price' => 10.00, 'stock' => 60, 'category_id' => $icedCoffee->id],
            ['name' => 'Iced Caramel Macchiato', 'price' => 15.50, 'stock' => 30, 'category_id' => $icedCoffee->id],
            ['name' => 'Cold Brew', 'price' => 14.00, 'stock' => 25, 'category_id' => $icedCoffee->id],
            ['name' => 'Matcha Latte', 'price' => 14.50, 'stock' => 35, 'category_id' => $teaMatcha->id],
            ['name' => 'Earl Grey Tea', 'price' => 9.50, 'stock' => 50, 'category_id' => $teaMatcha->id],
            ['name' => 'Butter Croissant', 'price' => 9.00, 'stock' => 20, 'category_id' => $pastries->id],
            ['name' => 'Chocolate Brownie', 'price' => 11.50, 'stock' => 18, 'category_id' => $pastries->id],
            ['name' => 'Burnt Cheesecake', 'price' => 16.00, 'stock' => 15, 'category_id' => $pastries->id],
        ];

        foreach ($products as $product) {
            Product::create($product);
        }
    }
}
