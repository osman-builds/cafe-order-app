<?php

use App\Http\Controllers\CategoryController;
use App\Http\Controllers\CustomerController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\StorefrontController;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;

// Public Customer Storefront, Cart Checkout & Live Order Status Tracker (rate-limited)
Route::get('/', [StorefrontController::class, 'index'])->name('welcome');
Route::post('/storefront/checkout', [StorefrontController::class, 'checkout'])
    ->middleware('throttle:10,1')
    ->name('storefront.checkout');
Route::get('/track/{order_no}', [StorefrontController::class, 'track'])
    ->middleware('throttle:30,1')
    ->name('storefront.track');

Auth::routes();

Route::middleware(['auth'])->group(function () {
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');
    Route::get('/home', fn () => redirect()->route('dashboard'))->name('home');

    // Cashier & Kitchen Preparation Board
    Route::get('/kitchen', [OrderController::class, 'kitchen'])->name('orders.kitchen');
    Route::patch('/orders/{order}/status', [OrderController::class, 'updateStatus'])->name('orders.status');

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
