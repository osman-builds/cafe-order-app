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
                'description' => 'Freshly brewed espresso-based hot coffee beverages.',
            ],
            [
                'name' => 'Iced Coffee',
                'description' => 'Chilled espresso, cold brew, and signature iced coffee drinks.',
            ],
            [
                'name' => 'Tea & Matcha',
                'description' => 'Artisanal loose-leaf teas and ceremonial Japanese matcha lattes.',
            ],
            [
                'name' => 'Pastries & Cakes',
                'description' => 'Freshly baked croissants, brownies, and artisan slices of cake.',
            ],
        ];

        foreach ($categories as $category) {
            Category::create($category);
        }
    }
}
