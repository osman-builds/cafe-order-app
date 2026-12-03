@extends('layouts.app')

@section('title', 'Track Order ' . $order->order_no . ' - ' . config('app.name'))

@section('content')
@php
    $stages = [
        'Pending'   => ['label' => '1. With Cashier',   'desc' => 'Order received at counter register'],
        'Preparing' => ['label' => '2. In Kitchen',     'desc' => 'Barista & kitchen preparing items'],
        'Ready'     => ['label' => '3. Ready for Pickup', 'desc' => 'Ready at pickup counter / table'],
        'Completed' => ['label' => '4. Completed',      'desc' => 'Order served & completed'],
    ];
    $keys = array_keys($stages);
    $currentIdx = array_search($order->status, $keys);
@endphp

<div class="row justify-content-center">
    <div class="col-lg-9">
        <div class="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
            <div>
                <span class="text-uppercase small fw-bold" style="color:#c86d3b;">Live Order Tracker</span>
                <h2 class="fw-bold mb-0">Order {{ $order->order_no }}</h2>
            </div>
            <div class="d-flex gap-2">
                <a href="{{ route('storefront.track', $order->order_no) }}" class="btn btn-outline-secondary btn-sm rounded-pill px-3">Refresh Status</a>
                <button type="button" onclick="window.print()" class="btn btn-outline-dark btn-sm rounded-pill px-3">Print Receipt</button>
                <a href="{{ route('welcome') }}" class="btn btn-primary btn-sm rounded-pill px-3">&larr; Back to Menu</a>
            </div>
        </div>

        <!-- 4-Stage Pipeline -->
        <div class="card p-4 mb-4">
            @if ($order->status === 'Cancelled')
                <div class="alert alert-danger mb-0 rounded-3">This order has been cancelled.</div>
            @else
                <div class="row g-3 text-center">
                    @foreach ($stages as $key => $stage)
                        @php
                            $idx = array_search($key, $keys);
                            $done = $currentIdx !== false && $idx <= $currentIdx;
                        @endphp
                        <div class="col-6 col-md-3">
                            <div class="p-3 rounded-4 h-100 border {{ $done ? 'border-warning bg-warning-subtle text-dark' : 'text-muted' }}">
                                <div class="fw-bold small">{{ $stage['label'] }}</div>
                                <div style="font-size: 12px;" class="mt-1">{{ $stage['desc'] }}</div>
                            </div>
                        </div>
                    @endforeach
                </div>
            @endif
        </div>

        <!-- Receipt Summary -->
        <div class="card">
            <div class="card-header bg-transparent py-3 d-flex justify-content-between align-items-center flex-wrap gap-2">
                <div>
                    @auth
                        <strong>Customer:</strong> {{ $order->customer->name }} ({{ $order->customer->phone }})
                    @else
                        <strong>Customer:</strong> {{ $maskedCustomerName }}
                    @endauth
                    &middot; <span class="badge bg-secondary rounded-pill">{{ $order->order_type ?? 'Dine-In' }}</span>
                </div>
                <span class="text-muted small">{{ $order->order_date->format('M d, Y') }}</span>
            </div>

            @if ($order->notes)
                <div class="px-4 py-2 bg-body-tertiary border-bottom small">
                    <strong>Preparation Notes:</strong> {{ $order->notes }}
                </div>
            @endif

            <div class="card-body p-0">
                <div class="table-responsive">
                    <table class="table align-middle mb-0">
                        <thead class="table-light">
                            <tr>
                                <th scope="col">Item</th>
                                <th scope="col">Category</th>
                                <th scope="col" class="text-end">Unit Price</th>
                                <th scope="col" class="text-center">Qty</th>
                                <th scope="col" class="text-end">Line Total</th>
                            </tr>
                        </thead>
                        <tbody>
                            @foreach ($order->products as $item)
                                <tr>
                                    <td>
                                        <div class="d-flex align-items-center gap-3">
                                            <img src="{{ $item->photo }}" alt="{{ $item->name }}" class="product-thumb">
                                            <span class="fw-semibold">{{ $item->name }}</span>
                                        </div>
                                    </td>
                                    <td><span class="badge bg-secondary rounded-pill">{{ $item->category->name }}</span></td>
                                    <td class="text-end">${{ number_format($item->price, 2) }}</td>
                                    <td class="text-center fw-bold">{{ $item->pivot->quantity }}</td>
                                    <td class="text-end fw-semibold">${{ number_format($item->price * $item->pivot->quantity, 2) }}</td>
                                </tr>
                            @endforeach
                        </tbody>
                        <tfoot class="table-light">
                            <tr>
                                <th scope="row" colspan="4" class="text-end fs-5">Grand Total (USD):</th>
                                <td class="text-end fs-5 fw-bold" style="color:#c86d3b;">${{ number_format($grandTotal, 2) }}</td>
                            </tr>
                        </tfoot>
                    </table>
                </div>
            </div>
        </div>
    </div>
</div>
@endsection
