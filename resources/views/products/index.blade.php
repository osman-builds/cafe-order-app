@extends('layouts.app')

@section('title', 'Products - ' . config('app.name'))

@section('content')
<div class="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
    <div>
        <h2 class="fw-bold mb-0">Menu Catalog</h2>
        <p class="text-muted mb-0">Manage specialty beverages, pastries, imagery, and stock levels.</p>
    </div>
    @can('create', App\Models\Product::class)
        <a href="{{ route('products.create') }}" class="btn btn-primary rounded-pill px-4">+ Add Product</a>
    @endcan
</div>

<div class="card">
    <div class="card-body p-0">
        <div class="table-responsive">
            <table class="table table-hover align-middle mb-0">
                <thead class="table-light">
                    <tr>
                        <th>#</th>
                        <th>Item</th>
                        <th>Category</th>
                        <th class="text-end">Price (RM)</th>
                        <th class="text-center">Stock</th>
                        <th class="text-end">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    @forelse ($products as $product)
                        <tr>
                            <td>{{ $products->firstItem() + $loop->index }}</td>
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
                            <td>
                                <span class="badge bg-secondary rounded-pill">{{ $product->category->name }}</span>
                            </td>
                            <td class="text-end fw-semibold">RM {{ number_format($product->price, 2) }}</td>
                            <td class="text-center">
                                <span class="badge rounded-pill {{ $product->stock > 15 ? 'bg-success' : 'bg-warning text-dark' }}">
                                    {{ $product->stock }}
                                </span>
                            </td>
                            <td class="text-end text-nowrap">
                                <a href="{{ route('products.show', $product) }}" class="btn btn-sm btn-outline-info rounded-pill px-3">View</a>

                                @can('update', $product)
                                    <a href="{{ route('products.edit', $product) }}" class="btn btn-sm btn-outline-primary rounded-pill px-3">Edit</a>
                                @endcan

                                @can('delete', $product)
                                    <button type="button"
                                            class="btn btn-sm btn-outline-danger rounded-pill px-3"
                                            data-bs-toggle="modal"
                                            data-bs-target="#deleteConfirmModal"
                                            data-delete-url="{{ route('products.destroy', $product) }}"
                                            data-delete-label="Product '{{ $product->name }}'">
                                        Delete
                                    </button>
                                @endcan
                            </td>
                        </tr>
                    @empty
                        <tr>
                            <td colspan="6" class="text-center text-muted py-4">No products found.</td>
                        </tr>
                    @endforelse
                </tbody>
            </table>
        </div>
    </div>

    @if ($products->hasPages())
        <div class="card-footer bg-transparent d-flex justify-content-between align-items-center flex-wrap gap-2">
            <small class="text-muted">
                Showing {{ $products->firstItem() }} to {{ $products->lastItem() }} of {{ $products->total() }} products
            </small>
            <div>
                {{ $products->links() }}
            </div>
        </div>
    @endif
</div>
@endsection
