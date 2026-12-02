<?php

use App\Http\Controllers\CategoryController;
use App\Http\Controllers\CustomerController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\ProductController;
use App\Models\Category;
use App\Models\Product;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Schema;

Route::get('/', function () {
    $categories = Schema::hasTable('categories') ? Category::withCount('products')->get() : collect();
    $featuredProducts = Schema::hasTable('products') ? Product::with('category')->take(8)->get() : collect();

    return view('welcome', compact('categories', 'featuredProducts'));
})->name('welcome');

Auth::routes();

Route::middleware(['auth'])->group(function () {
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');
    Route::get('/home', fn () => redirect()->route('dashboard'))->name('home');

    // Products (policy-protected in ProductController)
    Route::resource('products', ProductController::class);

    // Orders & Order Product pivot management (accessible to admin & cashier)
    Route::resource('orders', OrderController::class);
    Route::post('/orders/{order}/products', [OrderController::class, 'addProduct'])->name('orders.products.add');
    Route::put('/orders/{order}/products/{product}', [OrderController::class, 'updateProduct'])->name('orders.products.update');
    Route::delete('/orders/{order}/products/{product}', [OrderController::class, 'removeProduct'])->name('orders.products.remove');

    // Categories & Customers (admin-only Gate)
    Route::middleware(['can:admin-only'])->group(function () {
        Route::resource('categories', CategoryController::class);
        Route::resource('customers', CustomerController::class);
    });
});
