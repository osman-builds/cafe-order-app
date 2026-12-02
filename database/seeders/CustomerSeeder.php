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
                'phone' => '+1 (555) 234-5678',
            ],
            [
                'name' => 'Amara Okafor',
                'email' => 'amara.okafor@example.com',
                'phone' => '+1 (555) 345-6789',
            ],
            [
                'name' => 'Liam Carter',
                'email' => 'liam.carter@example.com',
                'phone' => '+1 (555) 456-7890',
            ],
            [
                'name' => 'Sofia Morales',
                'email' => 'sofia.morales@example.com',
                'phone' => '+1 (555) 567-8901',
            ],
            [
                'name' => 'Kwame Mensah',
                'email' => 'kwame.mensah@example.com',
                'phone' => '+1 (555) 678-9012',
            ],
        ];

        foreach ($customers as $customer) {
            Customer::create($customer);
        }
    }
}
