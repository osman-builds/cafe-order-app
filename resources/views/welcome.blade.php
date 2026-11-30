@extends('layouts.app')

@section('title', 'Welcome - ' . config('app.name'))

@section('content')
<div class="row justify-content-center py-5">
    <div class="col-lg-8">
        <div class="card p-4 p-md-5 text-center">
            <h1 class="display-6 fw-bold mb-3">Welcome to {{ config('app.name') }}</h1>
            <p class="lead text-muted mb-4">
                A complete Café Ordering System for managing product categories, menu items, customers, and customer orders.
            </p>
            <div class="d-flex justify-content-center gap-3 flex-wrap">
                @auth
                    <a href="{{ route('dashboard') }}" class="btn btn-primary btn-lg px-4">Go to Dashboard</a>
                    <a href="{{ route('orders.index') }}" class="btn btn-outline-secondary btn-lg px-4">View Orders</a>
                @else
                    <a href="{{ route('login') }}" class="btn btn-primary btn-lg px-4">Login</a>
                    <a href="{{ route('register') }}" class="btn btn-outline-secondary btn-lg px-4">Register</a>
                @endauth
            </div>
        </div>
    </div>
</div>
@endsection
