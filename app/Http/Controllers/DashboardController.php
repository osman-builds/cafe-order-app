<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Customer;
use App\Models\Order;
use App\Models\Product;
use Illuminate\Support\Facades\DB;
use Illuminate\View\View;

class DashboardController extends Controller
{
    public function index(): View
    {
        $totalCategories = Category::count();
        $totalCustomers = Customer::count();
        $totalProducts = Product::count();
        $totalOrders = Order::count();

        $totalRevenue = (float) DB::table('order_product')
            ->join('orders', 'orders.id', '=', 'order_product.order_id')
            ->join('products', 'products.id', '=', 'order_product.product_id')
            ->where('orders.status', '!=', 'Cancelled')
            ->selectRaw('COALESCE(SUM(products.price * order_product.quantity), 0) as revenue')
            ->value('revenue');

        $lowStockCount = Product::where('stock', '<=', 15)->count();

        $products = Product::with('category')
            ->withCount('orders')
            ->orderByDesc('orders_count')
            ->orderBy('name')
            ->get();

        $customers = Customer::withCount('orders')
            ->orderByDesc('orders_count')
            ->orderBy('name')
            ->get();

        return view('dashboard', compact(
            'totalCategories',
            'totalCustomers',
            'totalProducts',
            'totalOrders',
            'totalRevenue',
            'lowStockCount',
            'products',
            'customers'
        ));
    }
}
