<?php

namespace Database\Seeders;

use App\Models\Customer;
use Illuminate\Database\Seeder;

class CustomerSeeder extends Seeder
{
    public function run(): void
    {
        $customers = [
            [
                'name' => 'Abdullahi Osman',
                'email' => 'abdullahi.osman@example.com',
                'phone' => '+60 12-345 6789',
            ],
            [
                'name' => 'Amara Okafor',
                'email' => 'amara.okafor@example.com',
                'phone' => '+60 13-456 7890',
            ],
            [
                'name' => 'Liam Carter',
                'email' => 'liam.carter@example.com',
                'phone' => '+60 14-567 8901',
            ],
            [
                'name' => 'Sofia Morales',
                'email' => 'sofia.morales@example.com',
                'phone' => '+60 16-678 9012',
            ],
            [
                'name' => 'Kwame Mensah',
                'email' => 'kwame.mensah@example.com',
                'phone' => '+60 17-789 0123',
            ],
        ];

        foreach ($customers as $customer) {
            Customer::create($customer);
        }
    }
}
