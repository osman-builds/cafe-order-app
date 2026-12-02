@extends('layouts.app')

@section('title', 'Orders - ' . config('app.name'))

@section('content')
<div class="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
    <div>
        <h2 class="fw-bold mb-0">Orders</h2>
        <p class="text-muted mb-0">Manage customer orders and ordered items.</p>
    </div>
    <div class="d-flex gap-2">
        <a href="{{ route('orders.kitchen') }}" class="btn btn-warning rounded-pill px-3 fw-semibold text-dark">Cashier &amp; Kitchen Board</a>
        <a href="{{ route('orders.create') }}" class="btn btn-primary rounded-pill px-3">+ Add Order</a>
    </div>
</div>

<div class="card">
    <div class="card-body p-0">
        <div class="table-responsive">
            <table class="table table-hover align-middle mb-0">
                <thead class="table-light">
                    <tr>
                        <th>#</th>
                        <th>Order No</th>
                        <th>Order Date</th>
                        <th>Customer</th>
                        <th>Status</th>
                        <th class="text-center">Products</th>
                        <th class="text-end">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    @forelse ($orders as $order)
                        <tr>
                            <td>{{ $orders->firstItem() + $loop->index }}</td>
                            <td class="fw-semibold">{{ $order->order_no }}</td>
                            <td>{{ $order->order_date->format('Y-m-d') }}</td>
                            <td>{{ $order->customer->name }}</td>
                            <td>
                                <span class="badge rounded-pill {{ $order->status === 'Completed' ? 'bg-success' : ($order->status === 'Ready' ? 'bg-primary' : ($order->status === 'Preparing' ? 'bg-info text-dark' : ($order->status === 'Pending' ? 'bg-warning text-dark' : 'bg-danger'))) }}">
                                    {{ $order->status }}
                                </span>
                            </td>
                            <td class="text-center">
                                <span class="badge bg-secondary rounded-pill">{{ $order->products_count }}</span>
                            </td>
                            <td class="text-end text-nowrap">
                                <a href="{{ route('orders.show', $order) }}" class="btn btn-sm btn-outline-info">View</a>
                                <a href="{{ route('orders.edit', $order) }}" class="btn btn-sm btn-outline-primary">Edit</a>
                                <button type="button"
                                        class="btn btn-sm btn-outline-danger"
                                        data-bs-toggle="modal"
                                        data-bs-target="#deleteConfirmModal"
                                        data-delete-url="{{ route('orders.destroy', $order) }}"
                                        data-delete-label="Order '{{ $order->order_no }}'">
                                    Delete
                                </button>
                            </td>
                        </tr>
                    @empty
                        <tr>
                            <td colspan="7" class="text-center text-muted py-4">No orders found.</td>
                        </tr>
                    @endforelse
                </tbody>
            </table>
        </div>
    </div>

    @if ($orders->hasPages())
        <div class="card-footer bg-white d-flex justify-content-between align-items-center flex-wrap gap-2">
            <small class="text-muted">
                Showing {{ $orders->firstItem() }} to {{ $orders->lastItem() }} of {{ $orders->total() }} orders
            </small>
            <div>
                {{ $orders->links() }}
            </div>
        </div>
    @endif
</div>
@endsection
