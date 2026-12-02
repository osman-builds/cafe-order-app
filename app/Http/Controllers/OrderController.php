<?php

namespace App\Http\Controllers;

use App\Models\Customer;
use App\Models\Order;
use App\Models\Product;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\View\View;

class OrderController extends Controller
{
    public const STATUSES = ['Pending', 'Preparing', 'Ready', 'Completed', 'Cancelled'];

    public function index(): View
    {
        $orders = Order::with('customer')
            ->withCount('products')
            ->latest()
            ->paginate(10);

        return view('orders.index', compact('orders'));
    }

    public function kitchen(): View
    {
        $orders = Order::with(['customer', 'products.category'])
            ->whereIn('status', ['Pending', 'Preparing', 'Ready', 'Completed'])
            ->latest()
            ->get();

        return view('orders.kitchen', compact('orders'));
    }

    public function updateStatus(Request $request, Order $order): RedirectResponse
    {
        $validated = $request->validate([
            'status' => ['required', 'in:'.implode(',', self::STATUSES)],
        ]);

        $order->update(['status' => $validated['status']]);

        return back()->with('success', "Order {$order->order_no} moved to {$validated['status']}.");
    }

    public function create(): View
    {
        $customers = Customer::orderBy('name')->get();

        return view('orders.create', compact('customers'));
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'order_no' => ['required', 'string', 'max:50', 'unique:orders,order_no'],
            'order_date' => ['required', 'date'],
            'status' => ['required', 'in:'.implode(',', self::STATUSES)],
            'customer_id' => ['required', 'exists:customers,id'],
        ]);

        Order::create($validated);

        return redirect()->route('orders.index')
            ->with('success', 'Order created successfully.');
    }

    public function show(Order $order): View
    {
        $order->load(['customer', 'products.category']);
        $products = Product::with('category')->orderBy('name')->get();

        $grandTotal = $order->products->sum(function ($product) {
            return (float) $product->price * (int) $product->pivot->quantity;
        });

        return view('orders.show', compact('order', 'products', 'grandTotal'));
    }

    public function edit(Order $order): View
    {
        $customers = Customer::orderBy('name')->get();

        return view('orders.edit', compact('order', 'customers'));
    }

    public function update(Request $request, Order $order): RedirectResponse
    {
        $validated = $request->validate([
            'order_no' => ['required', 'string', 'max:50', 'unique:orders,order_no,'.$order->id],
            'order_date' => ['required', 'date'],
            'status' => ['required', 'in:'.implode(',', self::STATUSES)],
            'customer_id' => ['required', 'exists:customers,id'],
        ]);

        $order->update($validated);

        return redirect()->route('orders.index')
            ->with('success', 'Order updated successfully.');
    }

    public function destroy(Order $order): RedirectResponse
    {
        $order->delete();

        return redirect()->route('orders.index')
            ->with('success', 'Order deleted successfully.');
    }

    public function addProduct(Request $request, Order $order): RedirectResponse
    {
        $validated = $request->validate([
            'product_id' => ['required', 'exists:products,id'],
            'quantity' => ['required', 'integer', 'min:1'],
        ]);

        $existing = $order->products()->where('product_id', $validated['product_id'])->first();

        if ($existing) {
            $newQuantity = $existing->pivot->quantity + (int) $validated['quantity'];
            $order->products()->updateExistingPivot($validated['product_id'], [
                'quantity' => $newQuantity,
            ]);
        } else {
            $order->products()->attach($validated['product_id'], [
                'quantity' => (int) $validated['quantity'],
            ]);
        }

        return redirect()->route('orders.show', $order)
            ->with('success', 'Product added to order successfully.');
    }

    public function updateProduct(Request $request, Order $order, Product $product): RedirectResponse
    {
        $validated = $request->validate([
            'quantity' => ['required', 'integer', 'min:1'],
        ]);

        $order->products()->updateExistingPivot($product->id, [
            'quantity' => (int) $validated['quantity'],
        ]);

        return redirect()->route('orders.show', $order)
            ->with('success', 'Product quantity updated successfully.');
    }

    public function removeProduct(Order $order, Product $product): RedirectResponse
    {
        $order->products()->detach($product->id);

        return redirect()->route('orders.show', $order)
            ->with('success', 'Product removed from order successfully.');
    }
}
