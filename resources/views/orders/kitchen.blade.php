@extends('layouts.app')

@section('title', 'Cashier & Kitchen Workflow - ' . config('app.name'))

@section('content')
@php
    $columns = [
        'Pending'   => ['title' => '1. Cashier Queue',    'badge' => 'bg-warning text-dark', 'next' => 'Preparing', 'btn' => 'Send to Kitchen →'],
        'Preparing' => ['title' => '2. Kitchen Preparing', 'badge' => 'bg-info text-dark',    'next' => 'Ready',     'btn' => 'Mark Ready →'],
        'Ready'     => ['title' => '3. Ready for Pickup',  'badge' => 'bg-primary',           'next' => 'Completed', 'btn' => 'Complete Order ✓'],
        'Completed' => ['title' => '4. Completed',         'badge' => 'bg-success',           'next' => null,        'btn' => null],
    ];
@endphp

<div class="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
    <div>
        <span class="text-uppercase small fw-bold" style="color:#c86d3b;">Live Order Pipeline</span>
        <h2 class="fw-bold mb-0">Cashier &amp; Kitchen Preparation Board</h2>
        <p class="text-muted mb-0">Customer storefront orders arrive in Cashier Queue &rarr; move to Kitchen Preparing &rarr; Ready &rarr; Completed.</p>
    </div>
    <div class="d-flex gap-2">
        <a href="{{ route('orders.create') }}" class="btn btn-primary rounded-pill px-3">+ Manual Counter Order</a>
        <a href="{{ route('orders.index') }}" class="btn btn-outline-secondary rounded-pill px-3">All Orders List</a>
    </div>
</div>

<div class="row g-3">
    @foreach ($columns as $statusKey => $col)
        @php
            $colOrders = $orders->where('status', $statusKey);
        @endphp
        <div class="col-md-6 col-xl-3">
            <div class="card h-100 bg-body-tertiary">
                <div class="card-header bg-transparent py-3 d-flex justify-content-between align-items-center">
                    <span class="fw-bold small text-uppercase">{{ $col['title'] }}</span>
                    <span class="badge rounded-pill {{ $col['badge'] }}">{{ $colOrders->count() }}</span>
                </div>
                <div class="card-body d-flex flex-column gap-3" style="max-height: 70vh; overflow-y: auto;">
                    @forelse ($colOrders as $order)
                        @php
                            $total = $order->products->sum(fn ($p) => (float) $p->price * (int) $p->pivot->quantity);
                        @endphp
                        <div class="card shadow-sm">
                            <div class="card-body p-3">
                                <div class="d-flex justify-content-between align-items-center mb-1">
                                    <a href="{{ route('orders.show', $order) }}" class="fw-bold text-decoration-none" style="color:#c86d3b;">
                                        {{ $order->order_no }}
                                    </a>
                                    <span class="badge bg-secondary rounded-pill">{{ $order->order_type ?? 'Dine-In' }}</span>
                                </div>
                                <div class="small fw-semibold mb-2">{{ $order->customer->name }}</div>

                                <ul class="list-unstyled small border-top border-bottom py-2 mb-2">
                                    @forelse ($order->products as $prod)
                                        <li><strong>{{ $prod->pivot->quantity }}&times;</strong> {{ $prod->name }}</li>
                                    @empty
                                        <li class="text-muted">No items attached yet</li>
                                    @endforelse
                                </ul>

                                @if ($order->notes)
                                    <div class="small text-muted mb-2" style="font-size: 11px;">
                                        <strong>Notes:</strong> {{ $order->notes }}
                                    </div>
                                @endif

                                <div class="d-flex justify-content-between align-items-center pt-1">
                                    <span class="fw-bold small">${{ number_format($total, 2) }}</span>
                                    @if ($col['next'])
                                        <form action="{{ route('orders.status', $order) }}" method="POST">
                                            @csrf
                                            @method('PATCH')
                                            <input type="hidden" name="status" value="{{ $col['next'] }}">
                                            <button type="submit" class="btn btn-sm btn-primary rounded-pill px-3">
                                                {{ $col['btn'] }}
                                            </button>
                                        </form>
                                    @else
                                        <a href="{{ route('storefront.track', $order->order_no) }}" class="btn btn-sm btn-outline-secondary rounded-pill px-2">Receipt</a>
                                    @endif
                                </div>
                            </div>
                        </div>
                    @empty
                        <div class="text-center text-muted small py-4">No orders in this stage.</div>
                    @endforelse
                </div>
            </div>
        </div>
    @endforeach
</div>
@endsection
