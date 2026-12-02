@extends('layouts.app')

@section('title', config('app.name', 'Ember & Brew') . ' — Specialty Coffee & Bakehouse')

@section('content')
<!-- Hero Showcase -->
<div class="hero-banner p-4 p-md-5 mb-5 shadow-lg">
    <div class="row align-items-center py-3">
        <div class="col-lg-7">
            <span class="badge rounded-pill px-3 py-2 mb-3" style="background: rgba(200,109,59,0.9); font-weight:600;">
                SMALL-BATCH ROASTERY &amp; ARTISANAL BAKEHOUSE
            </span>
            <h1 class="display-4 fw-bold mb-3">Crafted in Small Batches, Poured with Precision.</h1>
            <p class="lead opacity-75 mb-4">
                Welcome to <strong>{{ config('app.name', 'Ember & Brew') }}</strong> — a full-stack café ordering, POS, and analytics platform managing single-origin espresso, ceremonial matcha, and freshly laminated pastries.
            </p>
            <div class="d-flex flex-wrap gap-3">
                @auth
                    <a href="{{ route('dashboard') }}" class="btn btn-primary btn-lg rounded-pill px-4">Open Studio Dashboard</a>
                    <a href="{{ route('orders.create') }}" class="btn btn-outline-light btn-lg rounded-pill px-4">+ New Counter Order</a>
                @else
                    <a href="{{ route('login') }}" class="btn btn-primary btn-lg rounded-pill px-4">Staff / Admin Sign In</a>
                    <a href="#signature-menu" class="btn btn-outline-light btn-lg rounded-pill px-4">Explore Menu</a>
                @endauth
            </div>
        </div>
        <div class="col-lg-5 d-none d-lg-block text-end">
            <div class="p-4 rounded-4 text-start d-inline-block" style="background: rgba(255,255,255,0.1); backdrop-filter: blur(10px); max-width: 340px;">
                <div class="small text-uppercase opacity-75 fw-semibold mb-2">Today's Roaster Highlights</div>
                <div class="fw-bold fs-5 mb-1">Ethiopian Yirgacheffe</div>
                <p class="small opacity-75 mb-3">Tasting notes of Calabrian bergamot, dark cacao nibs, and wildflower honey.</p>
                <div class="d-flex justify-content-between small border-top border-light border-opacity-25 pt-2">
                    <span>Daily Hours</span>
                    <span class="fw-semibold">7:30 AM – 10:00 PM</span>
                </div>
            </div>
        </div>
    </div>
</div>

<!-- Category Strip -->
@if ($categories->count())
    <div class="row g-3 mb-5">
        @foreach ($categories as $category)
            <div class="col-6 col-lg-3">
                <div class="card h-100 p-3 text-center">
                    <div class="fw-bold fs-5 font-serif">{{ $category->name }}</div>
                    <div class="small text-muted mt-1">{{ $category->products_count }} handcrafted items</div>
                </div>
            </div>
        @endforeach
    </div>
@endif

<!-- Signature Menu Grid -->
<div id="signature-menu" class="d-flex justify-content-between align-items-end mb-4 flex-wrap gap-2">
    <div>
        <span class="text-uppercase small fw-bold" style="color:#c86d3b;">Curated Menu</span>
        <h2 class="fw-bold mb-0">Signature Drinks &amp; Pastries</h2>
    </div>
    @auth
        <a href="{{ route('products.index') }}" class="btn btn-outline-secondary rounded-pill btn-sm px-3">Manage Full Catalog &rarr;</a>
    @endauth
</div>

<div class="row g-4 mb-4">
    @forelse ($featuredProducts as $product)
        <div class="col-sm-6 col-lg-3">
            <div class="card menu-card h-100 d-flex flex-column">
                <div class="position-relative overflow-hidden">
                    <img src="{{ $product->photo }}"
                         alt="{{ $product->name }}"
                         class="w-100 menu-card-img"
                         loading="lazy"
                         onerror="this.src='https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=800&q=80'">
                    @if ($product->badge)
                        <span class="position-absolute top-0 start-0 m-3 badge rounded-pill bg-dark bg-opacity-75 px-3 py-2">
                            {{ $product->badge }}
                        </span>
                    @endif
                </div>
                <div class="card-body d-flex flex-column">
                    <div class="small text-muted mb-1">{{ $product->category->name }}</div>
                    <h5 class="fw-bold mb-2">{{ $product->name }}</h5>
                    <p class="small text-muted flex-grow-1 mb-3">
                        {{ $product->description ?: 'Freshly prepared to order using specialty-grade ingredients.' }}
                    </p>
                    <div class="d-flex justify-content-between align-items-center pt-2 border-top">
                        <span class="fw-bold fs-5" style="color:#c86d3b;">RM {{ number_format($product->price, 2) }}</span>
                        @auth
                            <a href="{{ route('products.show', $product) }}" class="btn btn-sm btn-outline-secondary rounded-pill px-3">Details</a>
                        @else
                            <span class="badge bg-success-subtle text-success rounded-pill">Available</span>
                        @endauth
                    </div>
                </div>
            </div>
        </div>
    @empty
        <div class="col-12">
            <div class="card p-4 text-center text-muted">
                Menu items will appear here once seeded.
            </div>
        </div>
    @endforelse
</div>
@endsection
