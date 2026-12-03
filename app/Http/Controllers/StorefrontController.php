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
            'cart_json' => ['required', 'string', 'max:10000'],
        ]);

        $cartItems = json_decode($validated['cart_json'], true);

        if (! is_array($cartItems) || empty($cartItems) || count($cartItems) > 30) {
            return back()->with('error', 'Your cart is empty or exceeds the item limit.')->withInput();
        }

        $order = DB::transaction(function () use ($validated, $cartItems) {
            // Use firstOrCreate so unauthenticated guests cannot overwrite an existing customer's profile
            $customer = Customer::firstOrCreate(
                ['email' => strtolower(trim($validated['customer_email']))],
                [
                    'name' => trim($validated['customer_name']),
                    'phone' => trim($validated['customer_phone']),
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
                $noteLines[] = trim($validated['notes']);
            }

            $aggregated = [];
            foreach ($cartItems as $line) {
                $productId = (int) ($line['product_id'] ?? 0);
                $qty = min(20, max(1, (int) ($line['quantity'] ?? 1)));
                $options = mb_substr(trim((string) ($line['options'] ?? '')), 0, 160);

                $product = Product::lockForUpdate()->findOrFail($productId);
                $aggregated[$productId] = ($aggregated[$productId] ?? 0) + $qty;

                if ($options !== '') {
                    $noteLines[] = "{$qty}x {$product->name}: {$options}";
                }

                $product->decrement('stock', min($product->stock, $qty));
            }

            $order = Order::create([
                'order_no' => $orderNo,
                'order_date' => now()->toDateString(),
                'status' => 'Pending',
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

        // Mask customer PII for unauthenticated public tracker requests (mitigates IDOR PII exposure)
        $parts = preg_split('/\s+/', trim($order->customer->name)) ?: ['Guest'];
        $maskedCustomerName = count($parts) > 1
            ? $parts[0].' '.mb_substr($parts[1], 0, 1).'.'
            : $parts[0];

        return view('track', compact('order', 'grandTotal', 'maskedCustomerName'));
    }
}
