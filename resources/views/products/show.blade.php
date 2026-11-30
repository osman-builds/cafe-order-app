@extends('layouts.app')

@section('title', $product->name . ' - ' . config('app.name'))

@section('content')
<div class="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
    <div>
        <h2 class="fw-bold mb-0">{{ $product->name }}</h2>
        <p class="text-muted mb-0">Product details and order history.</p>
    </div>
    <div class="d-flex gap-2">
        @can('update', $product)
            <a href="{{ route('products.edit', $product) }}" class="btn btn-primary btn-sm">Edit Product</a>
        @endcan
        <a href="{{ route('products.index') }}" class="btn btn-outline-secondary btn-sm">Back to Products</a>
    </div>
</div>

<div class="card mb-4">
    <div class="card-body">
        <div class="row g-3">
            <div class="col-md-4">
                <div class="text-muted small">Category</div>
                <div class="fw-semibold fs-5">{{ $product->category->name }}</div>
            </div>
            <div class="col-md-4">
                <div class="text-muted small">Price</div>
                <div class="fw-semibold fs-5">RM {{ number_format($product->price, 2) }}</div>
            </div>
            <div class="col-md-4">
                <div class="text-muted small">Stock</div>
                <div class="fw-semibold fs-5">{{ $product->stock }} units</div>
            </div>
        </div>
    </div>
</div>

<div class="card">
    <div class="card-header bg-white py-3">
        <h5 class="mb-0 fw-bold">Orders Containing This Product ({{ $product->orders->count() }})</h5>
    </div>
    <div class="card-body p-0">
        <div class="table-responsive">
            <table class="table table-hover align-middle mb-0">
                <thead class="table-light">
                    <tr>
                        <th>Order No</th>
                        <th>Order Date</th>
                        <th>Customer</th>
                        <th>Status</th>
                        <th class="text-center">Quantity</th>
                        <th class="text-end">Action</th>
                    </tr>
                </thead>
                <tbody>
                    @forelse ($product->orders as $order)
                        <tr>
                            <td class="fw-semibold">{{ $order->order_no }}</td>
                            <td>{{ $order->order_date->format('Y-m-d') }}</td>
                            <td>{{ $order->customer->name }}</td>
                            <td>
                                <span class="badge {{ $order->status === 'Completed' ? 'bg-success' : ($order->status === 'Pending' ? 'bg-warning text-dark' : 'bg-danger') }}">
                                    {{ $order->status }}
                                </span>
                            </td>
                            <td class="text-center">{{ $order->pivot->quantity }}</td>
                            <td class="text-end">
                                <a href="{{ route('orders.show', $order) }}" class="btn btn-sm btn-outline-info">View Order</a>
                            </td>
                        </tr>
                    @empty
                        <tr>
                            <td colspan="6" class="text-center text-muted py-4">This product has not been ordered yet.</td>
                        </tr>
                    @endforelse
                </tbody>
            </table>
        </div>
    </div>
</div>
@endsection
