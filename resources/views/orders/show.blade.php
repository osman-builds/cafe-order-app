@extends('layouts.app')

@section('title', 'Order ' . $order->order_no . ' - ' . config('app.name'))

@section('content')
<div class="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
    <div>
        <h2 class="fw-bold mb-0">Order Details: {{ $order->order_no }}</h2>
        <p class="text-muted mb-0">View itemized order ticket, customer profile, and manage ordered products.</p>
    </div>
    <div class="d-flex gap-2">
        <button type="button" onclick="window.print()" class="btn btn-outline-dark btn-sm rounded-pill px-3">Print Receipt</button>
        <a href="{{ route('orders.edit', $order) }}" class="btn btn-outline-primary btn-sm rounded-pill px-3">Edit Order</a>
        <a href="{{ route('orders.index') }}" class="btn btn-outline-secondary btn-sm rounded-pill px-3">Back to Orders</a>
    </div>
</div>

<!-- Order & Customer Information -->
<div class="row g-3 mb-4">
    <div class="col-md-6">
        <div class="card h-100">
            <div class="card-header bg-transparent fw-bold">Order Information</div>
            <div class="card-body">
                <dl class="row mb-0">
                    <dt class="col-sm-4 text-muted">Order No</dt>
                    <dd class="col-sm-8 fw-semibold">{{ $order->order_no }}</dd>

                    <dt class="col-sm-4 text-muted">Order Date</dt>
                    <dd class="col-sm-8">{{ $order->order_date->format('d M Y') }} ({{ $order->order_date->format('Y-m-d') }})</dd>

                    <dt class="col-sm-4 text-muted">Status</dt>
                    <dd class="col-sm-8 mb-0 d-flex align-items-center gap-2 flex-wrap">
                        <span class="badge rounded-pill {{ $order->status_badge_class }}">
                            {{ $order->status }}
                        </span>
                        <form action="{{ route('orders.status', $order) }}" method="POST" class="d-inline-flex gap-1">
                            @csrf
                            @method('PATCH')
                            <label for="orderStatusSelect" class="visually-hidden">Move order status</label>
                            <select id="orderStatusSelect" name="status" class="form-select form-select-sm rounded-pill" onchange="this.form.submit()">
                                @foreach (['Pending', 'Preparing', 'Ready', 'Completed', 'Cancelled'] as $st)
                                    <option value="{{ $st }}" {{ $order->status === $st ? 'selected' : '' }}>Move: {{ $st }}</option>
                                @endforeach
                            </select>
                        </form>
                    </dd>
                </dl>
            </div>
        </div>
    </div>

    <div class="col-md-6">
        <div class="card h-100">
            <div class="card-header bg-transparent fw-bold">Customer Information</div>
            <div class="card-body">
                <dl class="row mb-0">
                    <dt class="col-sm-4 text-muted">Name</dt>
                    <dd class="col-sm-8 fw-semibold">{{ $order->customer->name }}</dd>

                    <dt class="col-sm-4 text-muted">Email</dt>
                    <dd class="col-sm-8">{{ $order->customer->email }}</dd>

                    <dt class="col-sm-4 text-muted">Phone</dt>
                    <dd class="col-sm-8 mb-0">{{ $order->customer->phone }}</dd>
                </dl>
            </div>
        </div>
    </div>
</div>

<!-- Add Product Form -->
<div class="card mb-4">
    <div class="card-header bg-transparent fw-bold">Add Product to Order</div>
    <div class="card-body">
        @if ($errors->any())
            <div class="alert alert-danger rounded-4">
                <ul class="mb-0">
                    @foreach ($errors->all() as $error)
                        <li>{{ $error }}</li>
                    @endforeach
                </ul>
            </div>
        @endif

        <form action="{{ route('orders.products.add', $order) }}" method="POST" class="row g-3 align-items-end" novalidate>
            @csrf
            <div class="col-md-7">
                <label for="product_id" class="form-label fw-semibold">Product</label>
                <select id="product_id" name="product_id" class="form-select @error('product_id') is-invalid @enderror">
                    <option value="">-- Select Product --</option>
                    @foreach ($products as $product)
                        <option value="{{ $product->id }}" {{ old('product_id') == $product->id ? 'selected' : '' }}>
                            {{ $product->name }} — {{ $product->category->name }} (${{ number_format($product->price, 2) }})
                        </option>
                    @endforeach
                </select>
                @error('product_id')
                    <div class="invalid-feedback">{{ $message }}</div>
                @enderror
            </div>

            <div class="col-md-3">
                <label for="quantity" class="form-label fw-semibold">Quantity</label>
                <input type="number"
                       id="quantity"
                       name="quantity"
                       min="1"
                       class="form-control @error('quantity') is-invalid @enderror"
                       value="{{ old('quantity', 1) }}">
                @error('quantity')
                    <div class="invalid-feedback">{{ $message }}</div>
                @enderror
            </div>

            <div class="col-md-2 d-grid">
                <button type="submit" class="btn btn-primary rounded-pill">+ Add Item</button>
            </div>
        </form>
    </div>
</div>

<!-- Ordered Products Table -->
<div class="card">
    <div class="card-header bg-transparent py-3 d-flex justify-content-between align-items-center">
        <h5 class="mb-0 fw-bold">Ordered Products</h5>
        <span class="badge bg-primary rounded-pill px-3">{{ $order->products->count() }} item(s)</span>
    </div>
    <div class="card-body p-0">
        <div class="table-responsive">
            <table class="table table-hover align-middle mb-0">
                <thead class="table-light">
                    <tr>
                        <th scope="col">#</th>
                        <th scope="col">Product</th>
                        <th scope="col">Category</th>
                        <th scope="col" class="text-end">Unit Price (USD)</th>
                        <th scope="col" style="width: 210px;">Quantity</th>
                        <th scope="col" class="text-end">Line Total (USD)</th>
                        <th scope="col" class="text-end">Action</th>
                    </tr>
                </thead>
                <tbody>
                    @forelse ($order->products as $item)
                        @php
                            $lineTotal = (float) $item->price * (int) $item->pivot->quantity;
                        @endphp
                        <tr>
                            <td>{{ $loop->iteration }}</td>
                            <td>
                                <div class="d-flex align-items-center gap-3">
                                    <img src="{{ $item->photo }}" alt="{{ $item->name }}" class="product-thumb" loading="lazy">
                                    <span class="fw-semibold">{{ $item->name }}</span>
                                </div>
                            </td>
                            <td>
                                <span class="badge bg-secondary rounded-pill">{{ $item->category->name }}</span>
                            </td>
                            <td class="text-end">${{ number_format($item->price, 2) }}</td>
                            <td>
                                <form action="{{ route('orders.products.update', [$order, $item]) }}" method="POST" class="d-flex gap-1 align-items-center">
                                    @csrf
                                    @method('PUT')
                                    <label for="qty-item-{{ $item->id }}" class="visually-hidden">Quantity for {{ $item->name }}</label>
                                    <input type="number"
                                           id="qty-item-{{ $item->id }}"
                                           name="quantity"
                                           min="1"
                                           value="{{ $item->pivot->quantity }}"
                                           class="form-control form-control-sm"
                                           style="width: 75px;">
                                    <button type="submit" class="btn btn-sm btn-outline-success rounded-pill px-3">Update</button>
                                </form>
                            </td>
                            <td class="text-end fw-semibold">${{ number_format($lineTotal, 2) }}</td>
                            <td class="text-end">
                                <button type="button"
                                        class="btn btn-sm btn-outline-danger rounded-pill px-3"
                                        data-bs-toggle="modal"
                                        data-bs-target="#deleteConfirmModal"
                                        data-delete-url="{{ route('orders.products.remove', [$order, $item]) }}"
                                        data-delete-label="'{{ $item->name }}' from Order '{{ $order->order_no }}'">
                                    Remove
                                </button>
                            </td>
                        </tr>
                    @empty
                        <tr>
                            <td colspan="7" class="text-center text-muted py-4">
                                No products have been added to this order yet. Use the form above to add products.
                            </td>
                        </tr>
                    @endforelse
                </tbody>
                <tfoot class="table-light">
                    <tr>
                        <th scope="row" colspan="5" class="text-end fs-5">Order Grand Total (USD):</th>
                        <td class="text-end fs-5 fw-bold" style="color:#c86d3b;">${{ number_format($grandTotal, 2) }}</td>
                        <td></td>
                    </tr>
                </tfoot>
            </table>
        </div>
    </div>
</div>
@endsection
