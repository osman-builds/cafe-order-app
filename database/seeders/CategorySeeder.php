<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            [
                'name' => 'Hot Coffee',
                'description' => 'Small-batch roasted espresso and velvety steamed milk beverages.',
            ],
            [
                'name' => 'Iced Coffee',
                'description' => 'Chilled espresso, slow-steeped cold brews, and signature iced coffees.',
            ],
            [
                'name' => 'Tea & Matcha',
                'description' => 'Ceremonial stone-ground matcha lattes and botanical loose-leaf teas.',
            ],
            [
                'name' => 'Pastries & Cakes',
                'description' => 'Freshly baked laminated croissants, fudge brownies, and artisan cakes.',
            ],
        ];

        foreach ($categories as $category) {
            Category::create($category);
        }
    }
}
