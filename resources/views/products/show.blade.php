@extends('layouts.app')

@section('title', $product->name . ' - ' . config('app.name'))

@section('content')
<div class="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
    <div>
        <h2 class="fw-bold mb-0">{{ $product->name }}</h2>
        <p class="text-muted mb-0">Menu item profile and order history.</p>
    </div>
    <div class="d-flex gap-2">
        @can('update', $product)
            <a href="{{ route('products.edit', $product) }}" class="btn btn-primary btn-sm rounded-pill px-3">Edit Product</a>
        @endcan
        <a href="{{ route('products.index') }}" class="btn btn-outline-secondary btn-sm rounded-pill px-3">Back to Products</a>
    </div>
</div>

<div class="card mb-4">
    <div class="row g-0 align-items-center">
        <div class="col-md-4">
            <img src="{{ $product->photo }}" alt="{{ $product->name }}" class="w-100" style="height:260px;object-fit:cover;">
        </div>
        <div class="col-md-8">
            <div class="card-body p-4">
                <div class="d-flex gap-2 mb-2">
                    <span class="badge bg-secondary rounded-pill">{{ $product->category->name }}</span>
                    @if ($product->badge)
                        <span class="badge bg-warning text-dark rounded-pill">{{ $product->badge }}</span>
                    @endif
                </div>
                <h3 class="fw-bold mb-2">{{ $product->name }}</h3>
                <p class="text-muted mb-4">{{ $product->description ?: 'Crafted fresh to order using specialty-grade ingredients.' }}</p>
                <div class="row g-3">
                    <div class="col-6 col-sm-4">
                        <div class="text-muted small">Unit Price (USD)</div>
                        <div class="fw-bold fs-4" style="color:#c86d3b;">${{ number_format($product->price, 2) }}</div>
                    </div>
                    <div class="col-6 col-sm-4">
                        <div class="text-muted small">Available Stock</div>
                        <div class="fw-bold fs-4">{{ $product->stock }} units</div>
                    </div>
                    <div class="col-6 col-sm-4">
                        <div class="text-muted small">Times Ordered</div>
                        <div class="fw-bold fs-4">{{ $product->orders->count() }}</div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</div>

<div class="card">
    <div class="card-header bg-transparent py-3">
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
                                <span class="badge rounded-pill {{ $order->status === 'Completed' ? 'bg-success' : ($order->status === 'Pending' ? 'bg-warning text-dark' : 'bg-danger') }}">
                                    {{ $order->status }}
                                </span>
                            </td>
                            <td class="text-center">{{ $order->pivot->quantity }}</td>
                            <td class="text-end">
                                <a href="{{ route('orders.show', $order) }}" class="btn btn-sm btn-outline-info rounded-pill px-3">View Order</a>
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
