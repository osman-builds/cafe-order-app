@extends('layouts.app')

@section('title', 'Dashboard - ' . config('app.name'))

@section('content')
<div class="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
    <div>
        <h2 class="fw-bold mb-0">Dashboard</h2>
        <p class="text-muted mb-0">Overview of café categories, customers, products, and orders.</p>
    </div>
    <div class="d-flex gap-2">
        <a href="{{ route('orders.create') }}" class="btn btn-primary btn-sm">+ New Order</a>
        @can('create', App\Models\Product::class)
            <a href="{{ route('products.create') }}" class="btn btn-outline-primary btn-sm">+ New Product</a>
        @endcan
    </div>
</div>

<!-- Summary Cards -->
<div class="row g-3 mb-4">
    <div class="col-sm-6 col-xl-3">
        <div class="card summary-card border-primary h-100">
            <div class="card-body">
                <div class="text-muted small text-uppercase fw-semibold">Total Categories</div>
                <div class="display-6 fw-bold text-primary mt-1">{{ $totalCategories }}</div>
            </div>
        </div>
    </div>
    <div class="col-sm-6 col-xl-3">
        <div class="card summary-card border-success h-100">
            <div class="card-body">
                <div class="text-muted small text-uppercase fw-semibold">Total Customers</div>
                <div class="display-6 fw-bold text-success mt-1">{{ $totalCustomers }}</div>
            </div>
        </div>
    </div>
    <div class="col-sm-6 col-xl-3">
        <div class="card summary-card border-warning h-100">
            <div class="card-body">
                <div class="text-muted small text-uppercase fw-semibold">Total Products</div>
                <div class="display-6 fw-bold text-warning mt-1">{{ $totalProducts }}</div>
            </div>
        </div>
    </div>
    <div class="col-sm-6 col-xl-3">
        <div class="card summary-card border-danger h-100">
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
            <div class="card-header bg-white py-3 d-flex justify-content-between align-items-center">
                <h5 class="mb-0 fw-bold">Products &amp; Order Count</h5>
                <a href="{{ route('products.index') }}" class="btn btn-sm btn-outline-secondary">All Products</a>
            </div>
            <div class="card-body p-0">
                <div class="table-responsive">
                    <table class="table table-hover align-middle mb-0">
                        <thead class="table-light">
                            <tr>
                                <th>#</th>
                                <th>Product Name</th>
                                <th>Category</th>
                                <th class="text-end">Price (RM)</th>
                                <th class="text-center">Orders Count</th>
                            </tr>
                        </thead>
                        <tbody>
                            @forelse ($products as $product)
                                <tr>
                                    <td>{{ $loop->iteration }}</td>
                                    <td class="fw-semibold">{{ $product->name }}</td>
                                    <td><span class="badge bg-secondary">{{ $product->category->name }}</span></td>
                                    <td class="text-end">{{ number_format($product->price, 2) }}</td>
                                    <td class="text-center">
                                        <span class="badge bg-primary rounded-pill">{{ $product->orders_count }}</span>
                                    </td>
                                </tr>
                            @empty
                                <tr>
                                    <td colspan="5" class="text-center text-muted py-3">No products found.</td>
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
            <div class="card-header bg-white py-3 d-flex justify-content-between align-items-center">
                <h5 class="mb-0 fw-bold">Customers &amp; Order Count</h5>
                @can('admin-only')
                    <a href="{{ route('customers.index') }}" class="btn btn-sm btn-outline-secondary">All Customers</a>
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
                                        <span class="badge bg-success rounded-pill">{{ $customer->orders_count }}</span>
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
