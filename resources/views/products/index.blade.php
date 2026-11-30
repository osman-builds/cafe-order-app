@extends('layouts.app')

@section('title', 'Products - ' . config('app.name'))

@section('content')
<div class="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
    <div>
        <h2 class="fw-bold mb-0">Products</h2>
        <p class="text-muted mb-0">Manage café menu items and stock levels.</p>
    </div>
    @can('create', App\Models\Product::class)
        <a href="{{ route('products.create') }}" class="btn btn-primary">+ Add Product</a>
    @endcan
</div>

<div class="card">
    <div class="card-body p-0">
        <div class="table-responsive">
            <table class="table table-hover align-middle mb-0">
                <thead class="table-light">
                    <tr>
                        <th>#</th>
                        <th>Product Name</th>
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
                            <td class="fw-semibold">{{ $product->name }}</td>
                            <td>
                                <span class="badge bg-secondary">{{ $product->category->name }}</span>
                            </td>
                            <td class="text-end">RM {{ number_format($product->price, 2) }}</td>
                            <td class="text-center">
                                <span class="badge {{ $product->stock > 10 ? 'bg-success' : 'bg-warning text-dark' }}">
                                    {{ $product->stock }}
                                </span>
                            </td>
                            <td class="text-end text-nowrap">
                                <a href="{{ route('products.show', $product) }}" class="btn btn-sm btn-outline-info">View</a>

                                @can('update', $product)
                                    <a href="{{ route('products.edit', $product) }}" class="btn btn-sm btn-outline-primary">Edit</a>
                                @endcan

                                @can('delete', $product)
                                    <button type="button"
                                            class="btn btn-sm btn-outline-danger"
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
        <div class="card-footer bg-white d-flex justify-content-between align-items-center flex-wrap gap-2">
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
