@extends('layouts.app')

@section('title', 'Dashboard - ' . config('app.name'))

@section('content')
<div class="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
    <div>
        <h2 class="fw-bold mb-0">Studio Dashboard</h2>
        <p class="text-muted mb-0">Live operational metrics, USD revenue performance, and customer order insights.</p>
    </div>
    <div class="d-flex gap-2">
        <a href="{{ route('orders.kitchen') }}" class="btn btn-warning rounded-pill px-3 fw-semibold text-dark">Cashier &amp; Kitchen Board</a>
        <a href="{{ route('orders.create') }}" class="btn btn-primary rounded-pill px-3">+ New Order</a>
        @can('create', App\Models\Product::class)
            <a href="{{ route('products.create') }}" class="btn btn-outline-secondary rounded-pill px-3">+ New Product</a>
        @endcan
    </div>
</div>

<!-- Summary Cards -->
<div class="row g-3 mb-4">
    <div class="col-sm-6 col-xl-4">
        <div class="card summary-card h-100">
            <div class="card-body">
                <div class="text-muted small text-uppercase fw-semibold">Gross Revenue (USD)</div>
                <div class="display-6 fw-bold mt-1" style="color:#c86d3b;">${{ number_format($totalRevenue ?? 0, 2) }}</div>
                <div class="small text-muted mt-1">Across {{ $totalOrders }} recorded orders</div>
            </div>
        </div>
    </div>
    <div class="col-6 col-xl-2">
        <div class="card h-100">
            <div class="card-body">
                <div class="text-muted small text-uppercase fw-semibold">Total Categories</div>
                <div class="display-6 fw-bold text-primary mt-1">{{ $totalCategories }}</div>
            </div>
        </div>
    </div>
    <div class="col-6 col-xl-2">
        <div class="card h-100">
            <div class="card-body">
                <div class="text-muted small text-uppercase fw-semibold">Total Customers</div>
                <div class="display-6 fw-bold text-success mt-1">{{ $totalCustomers }}</div>
            </div>
        </div>
    </div>
    <div class="col-6 col-xl-2">
        <div class="card h-100">
            <div class="card-body">
                <div class="text-muted small text-uppercase fw-semibold">Total Products</div>
                <div class="display-6 fw-bold text-warning mt-1">{{ $totalProducts }}</div>
                @if (($lowStockCount ?? 0) > 0)
                    <span class="badge bg-danger-subtle text-danger rounded-pill mt-1">{{ $lowStockCount }} low stock</span>
                @endif
            </div>
        </div>
    </div>
    <div class="col-6 col-xl-2">
        <div class="card h-100">
            <div class="card-body">
                <div class="text-muted small text-uppercase fw-semibold">Total Orders</div>
                <div class="display-6 fw-bold text-danger mt-1">{{ $totalOrders }}</div>
            </div>
        </div>
    </div>
</div>

<!-- Report Tables -->
<div class="row g-4">
    <div class="col-lg-7">
        <div class="card h-100">
            <div class="card-header bg-transparent py-3 d-flex justify-content-between align-items-center">
                <h5 class="mb-0 fw-bold">Products &amp; Order Count</h5>
                <a href="{{ route('products.index') }}" class="btn btn-sm btn-outline-secondary rounded-pill px-3">All Products</a>
            </div>
            <div class="card-body p-0">
                <div class="table-responsive">
                    <table class="table table-hover align-middle mb-0">
                        <thead class="table-light">
                            <tr>
                                <th>Product</th>
                                <th>Category</th>
                                <th class="text-end">Price (USD)</th>
                                <th class="text-center">Orders Count</th>
                            </tr>
                        </thead>
                        <tbody>
                            @forelse ($products as $product)
                                <tr>
                                    <td>
                                        <div class="d-flex align-items-center gap-3">
                                            <img src="{{ $product->photo }}"
                                                 alt="{{ $product->name }}"
                                                 class="product-thumb"
                                                 loading="lazy"
                                                 onerror="this.src='https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=400&q=80'">
                                            <div>
                                                <div class="fw-semibold">{{ $product->name }}</div>
                                                @if ($product->badge)
                                                    <span class="badge bg-warning-subtle text-warning-emphasis rounded-pill">{{ $product->badge }}</span>
                                                @endif
                                            </div>
                                        </div>
                                    </td>
                                    <td><span class="badge bg-secondary rounded-pill">{{ $product->category->name }}</span></td>
                                    <td class="text-end fw-semibold">${{ number_format($product->price, 2) }}</td>
                                    <td class="text-center">
                                        <span class="badge bg-primary rounded-pill px-3">{{ $product->orders_count }}</span>
                                    </td>
                                </tr>
                            @empty
                                <tr>
                                    <td colspan="4" class="text-center text-muted py-3">No products found.</td>
                                </tr>
                            @endforelse
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>

    <div class="col-lg-5">
        <div class="card h-100">
            <div class="card-header bg-transparent py-3 d-flex justify-content-between align-items-center">
                <h5 class="mb-0 fw-bold">Customers &amp; Order Count</h5>
                @can('admin-only')
                    <a href="{{ route('customers.index') }}" class="btn btn-sm btn-outline-secondary rounded-pill px-3">All Customers</a>
                @endcan
            </div>
            <div class="card-body p-0">
                <div class="table-responsive">
                    <table class="table table-hover align-middle mb-0">
                        <thead class="table-light">
                            <tr>
                                <th>#</th>
                                <th>Customer Name</th>
                                <th>Email</th>
                                <th class="text-center">Orders</th>
                            </tr>
                        </thead>
                        <tbody>
                            @forelse ($customers as $customer)
                                <tr>
                                    <td>{{ $loop->iteration }}</td>
                                    <td class="fw-semibold">{{ $customer->name }}</td>
                                    <td class="small text-muted">{{ $customer->email }}</td>
                                    <td class="text-center">
                                        <span class="badge bg-success rounded-pill px-3">{{ $customer->orders_count }}</span>
                                    </td>
                                </tr>
                            @empty
                                <tr>
                                    <td colspan="4" class="text-center text-muted py-3">No customers found.</td>
                                </tr>
                            @endforelse
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>
</div>
@endsection
