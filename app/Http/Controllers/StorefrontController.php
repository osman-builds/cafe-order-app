<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Customer;
use App\Models\Order;
use App\Models\Product;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\View\View;

class StorefrontController extends Controller
{
    public function index(): View
    {
        $categories = Schema::hasTable('categories')
            ? Category::withCount('products')->get()
            : collect();

        $products = Schema::hasTable('products')
            ? Product::with('category')->orderBy('category_id')->orderBy('id')->get()
            : collect();

        return view('welcome', compact('categories', 'products'));
    }

    public function checkout(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'customer_name' => ['required', 'string', 'max:255'],
            'customer_email' => ['required', 'email', 'max:255'],
            'customer_phone' => ['required', 'string', 'max:30'],
            'order_type' => ['required', 'in:Dine-In,Takeaway'],
            'notes' => ['nullable', 'string', 'max:500'],
            'cart_json' => ['required', 'string'],
        ]);

        $cartItems = json_decode($validated['cart_json'], true);

        if (! is_array($cartItems) || empty($cartItems)) {
            return back()->with('error', 'Your cart is empty. Please choose at least one item from the menu.')->withInput();
        }

        $order = DB::transaction(function () use ($validated, $cartItems) {
            $customer = Customer::updateOrCreate(
                ['email' => strtolower(trim($validated['customer_email']))],
                [
                    'name' => $validated['customer_name'],
                    'phone' => $validated['customer_phone'],
                ]
            );

            $latestId = (int) Order::max('id') + 1001;
            $orderNo = 'ORD-'.$latestId;
            while (Order::where('order_no', $orderNo)->exists()) {
                $latestId++;
                $orderNo = 'ORD-'.$latestId;
            }

            $noteLines = [];
            if (! empty($validated['notes'])) {
                $noteLines[] = $validated['notes'];
            }

            $aggregated = [];
            foreach ($cartItems as $line) {
                $productId = (int) ($line['product_id'] ?? 0);
                $qty = max(1, (int) ($line['quantity'] ?? 1));
                $options = trim((string) ($line['options'] ?? ''));

                $product = Product::findOrFail($productId);
                $aggregated[$productId] = ($aggregated[$productId] ?? 0) + $qty;

                if ($options !== '') {
                    $noteLines[] = "{$qty}x {$product->name}: {$options}";
                }

                $product->decrement('stock', min($product->stock, $qty));
            }

            $order = Order::create([
                'order_no' => $orderNo,
                'order_date' => now()->toDateString(),
                'status' => 'Pending', // Arrives at Cashier queue first -> then Kitchen Preparing -> Ready -> Completed
                'order_type' => $validated['order_type'],
                'notes' => implode(' | ', $noteLines) ?: null,
                'customer_id' => $customer->id,
            ]);

            $attachPayload = [];
            foreach ($aggregated as $pid => $totalQty) {
                $attachPayload[$pid] = ['quantity' => $totalQty];
            }
            $order->products()->attach($attachPayload);

            return $order;
        });

        return redirect()->route('storefront.track', $order->order_no)
            ->with('success', "Order {$order->order_no} placed! Sent to Cashier & Kitchen queue.");
    }

    public function track(string $orderNo): View
    {
        $order = Order::with(['customer', 'products.category'])
            ->where('order_no', $orderNo)
            ->firstOrFail();

        $grandTotal = $order->products->sum(fn ($p) => (float) $p->price * (int) $p->pivot->quantity);

        return view('track', compact('order', 'grandTotal'));
    }
}
