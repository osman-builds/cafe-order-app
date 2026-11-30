<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Customer;
use App\Models\Order;
use App\Models\Product;
use Illuminate\View\View;

class DashboardController extends Controller
{
    public function index(): View
    {
        $totalCategories = Category::count();
        $totalCustomers = Customer::count();
        $totalProducts = Product::count();
        $totalOrders = Order::count();

        $products = Product::with('category')
            ->withCount('orders')
            ->orderBy('name')
            ->get();

        $customers = Customer::withCount('orders')
            ->orderBy('name')
            ->get();

        return view('dashboard', compact(
            'totalCategories',
            'totalCustomers',
            'totalProducts',
            'totalOrders',
            'products',
            'customers'
        ));
    }
}
