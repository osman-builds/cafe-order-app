<?php

namespace Database\Seeders;

use App\Models\Customer;
use App\Models\Order;
use App\Models\Product;
use Illuminate\Database\Seeder;

class OrderSeeder extends Seeder
{
    public function run(): void
    {
        $customers = Customer::all();
        $products = Product::all();

        $ordersData = [
            ['order_no' => 'ORD-1001', 'order_date' => '2026-11-20', 'status' => 'Completed', 'customer_idx' => 0, 'items' => [[0, 2], [9, 1]]],
            ['order_no' => 'ORD-1002', 'order_date' => '2026-11-21', 'status' => 'Completed', 'customer_idx' => 1, 'items' => [[1, 1], [10, 2]]],
            ['order_no' => 'ORD-1003', 'order_date' => '2026-11-22', 'status' => 'Pending',   'customer_idx' => 2, 'items' => [[2, 2], [7, 1], [11, 1]]],
            ['order_no' => 'ORD-1004', 'order_date' => '2026-11-23', 'status' => 'Completed', 'customer_idx' => 3, 'items' => [[4, 2], [5, 1]]],
            ['order_no' => 'ORD-1005', 'order_date' => '2026-11-24', 'status' => 'Cancelled', 'customer_idx' => 4, 'items' => [[6, 1], [8, 2]]],
            ['order_no' => 'ORD-1006', 'order_date' => '2026-11-25', 'status' => 'Completed', 'customer_idx' => 0, 'items' => [[3, 1], [11, 2]]],
            ['order_no' => 'ORD-1007', 'order_date' => '2026-11-26', 'status' => 'Pending',   'customer_idx' => 1, 'items' => [[5, 2], [9, 2]]],
            ['order_no' => 'ORD-1008', 'order_date' => '2026-11-27', 'status' => 'Completed', 'customer_idx' => 2, 'items' => [[7, 2], [10, 1]]],
            ['order_no' => 'ORD-1009', 'order_date' => '2026-11-28', 'status' => 'Completed', 'customer_idx' => 3, 'items' => [[2, 1], [4, 1], [9, 1]]],
            ['order_no' => 'ORD-1010', 'order_date' => '2026-11-29', 'status' => 'Pending',   'customer_idx' => 4, 'items' => [[0, 1], [6, 2]]],
            ['order_no' => 'ORD-1011', 'order_date' => '2026-11-30', 'status' => 'Completed', 'customer_idx' => 0, 'items' => [[1, 2], [8, 1]]],
            ['order_no' => 'ORD-1012', 'order_date' => '2026-12-01', 'status' => 'Pending',   'customer_idx' => 1, 'items' => [[3, 2], [11, 1]]],
        ];

        foreach ($ordersData as $data) {
            $order = Order::create([
                'order_no' => $data['order_no'],
                'order_date' => $data['order_date'],
                'status' => $data['status'],
                'customer_id' => $customers[$data['customer_idx']]->id,
            ]);

            $attachData = [];
            foreach ($data['items'] as [$productIdx, $qty]) {
                $attachData[$products[$productIdx]->id] = ['quantity' => $qty];
            }
            $order->products()->attach($attachData);
        }
    }
}
