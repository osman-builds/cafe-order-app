@extends('layouts.app')

@section('title', config('app.name', 'Ember & Brew') . ' — Order Coffee & Pastries Online')

@section('content')
<!-- Hero Showcase -->
<div class="hero-banner p-4 p-md-5 mb-4 shadow-lg">
    <div class="row align-items-center py-2">
        <div class="col-lg-7">
            <span class="badge rounded-pill px-3 py-2 mb-3" style="background: rgba(200,109,59,0.92); font-weight:600;">
                SPECIALTY COFFEE HOUSE &amp; ARTISANAL BAKERY
            </span>
            <h1 class="display-5 fw-bold mb-3">Crafted in Small Batches, Poured Fresh to Order.</h1>
            <p class="lead opacity-75 mb-4">
                Browse the complete <strong>{{ config('app.name', 'Ember & Brew') }}</strong> menu below, customize your cup, and place your order directly — routed straight to our Cashier &amp; Kitchen bar in real time.
            </p>
            <div class="d-flex flex-wrap gap-2">
                <a href="#full-menu" class="btn btn-primary btn-lg rounded-pill px-4">Order From Menu &darr;</a>
                <button type="button" class="btn btn-outline-light btn-lg rounded-pill px-4" data-bs-toggle="offcanvas" data-bs-target="#storefrontCartDrawer">
                    View Cart (<span id="heroCartCount">0</span>)
                </button>
                @auth
                    <a href="{{ route('orders.kitchen') }}" class="btn btn-warning btn-lg rounded-pill px-4 text-dark fw-semibold">Open Kitchen Queue &rarr;</a>
                @endauth
            </div>
        </div>
        <div class="col-lg-5 d-none d-lg-block text-end">
            <div class="p-4 rounded-4 text-start d-inline-block" style="background: rgba(255,255,255,0.12); backdrop-filter: blur(12px); width: 100%; max-width: 360px;">
                <div class="small text-uppercase opacity-75 fw-semibold mb-2">How Live Ordering Works</div>
                <ol class="small mb-3 ps-3 space-y-1 opacity-90">
                    <li class="mb-1">Pick drinks &amp; pastries from the full menu and customize milk, size, or sweetness.</li>
                    <li class="mb-1">Checkout in your Cart Drawer (no account needed).</li>
                    <li>Your ticket goes to <strong>Cashier &rarr; Kitchen Prep &rarr; Ready for Pickup</strong>!</li>
                </ol>
                <form onsubmit="event.preventDefault(); const v = document.getElementById('quickTrackInput').value.trim(); if(v) globalThis.location.href = '/track/' + encodeURIComponent(v);" class="d-flex gap-2">
                    <label for="quickTrackInput" class="visually-hidden">Track Order Number</label>
                    <input id="quickTrackInput" type="text" class="form-control form-control-sm rounded-pill bg-white text-dark border-0 px-3" placeholder="Track Order # (e.g. ORD-1001)">
                    <button type="submit" class="btn btn-sm btn-primary rounded-pill px-3">Track</button>
                </form>
            </div>
        </div>
    </div>
</div>

@if ($errors->any())
    <div class="alert alert-danger rounded-4 mb-4">
        <strong>Please check your checkout details:</strong>
        <ul class="mb-0 mt-1">
            @foreach ($errors->all() as $error)
                <li>{{ $error }}</li>
            @endforeach
        </ul>
    </div>
@endif

<!-- Interactive Menu Controls -->
<div id="full-menu" class="d-flex flex-column flex-md-row justify-content-between align-items-md-end gap-3 mb-4 pt-2">
    <div>
        <span class="text-uppercase small fw-bold" style="color:#c86d3b;">Full Café Menu ({{ $products->count() }} Items)</span>
        <h2 class="fw-bold mb-0">Choose Your Drinks &amp; Pastries</h2>
    </div>
    <div class="d-flex gap-2" style="min-width: 280px;">
        <label for="menuSearchInput" class="visually-hidden">Search menu items</label>
        <input type="search"
               id="menuSearchInput"
               class="form-control rounded-pill px-3"
               placeholder="Search espresso, latte, matcha, cake...">
    </div>
</div>

<!-- Category Filter Pills -->
<div class="d-flex gap-2 overflow-auto pb-3 mb-4" id="categoryFilterBar">
    <button type="button" class="btn btn-dark rounded-pill px-4 btn-sm fw-semibold cat-pill active" data-category="all">
        All Items ({{ $products->count() }})
    </button>
    @foreach ($categories as $category)
        <button type="button" class="btn btn-outline-secondary rounded-pill px-4 btn-sm fw-semibold cat-pill" data-category="{{ $category->id }}">
            {{ $category->name }} ({{ $category->products_count }})
        </button>
    @endforeach
</div>

<!-- Complete Menu Grid -->
<div class="row g-4 mb-5" id="storefrontMenuGrid">
    @forelse ($products as $product)
        @php
            $isDrink = !str_contains(strtolower($product->category->name), 'pastr');
        @endphp
        <div class="col-sm-6 col-lg-4 col-xl-3 storefront-item"
             data-category="{{ $product->category_id }}"
             data-search="{{ strtolower($product->name . ' ' . $product->category->name . ' ' . $product->description) }}">
            <div class="card menu-card h-100 d-flex flex-column">
                <div class="position-relative overflow-hidden">
                    <img src="{{ $product->photo }}"
                         alt="{{ $product->name }}"
                         class="w-100 menu-card-img"
                         loading="lazy">
                    @if ($product->badge)
                        <span class="position-absolute top-0 start-0 m-3 badge rounded-pill bg-dark bg-opacity-75 px-3 py-2">
                            {{ $product->badge }}
                        </span>
                    @endif
                    <span class="position-absolute bottom-0 start-0 m-3 badge rounded-pill bg-dark bg-opacity-75">
                        {{ $product->category->name }}
                    </span>
                </div>
                <div class="card-body d-flex flex-column">
                    <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
                        <h5 class="fw-bold mb-0">{{ $product->name }}</h5>
                        <span class="fw-bold fs-5 text-nowrap" style="color:#c86d3b;">${{ number_format($product->price, 2) }}</span>
                    </div>
                    <p class="small text-muted flex-grow-1 mb-3">
                        {{ $product->description ?: 'Freshly prepared to order using specialty-grade ingredients.' }}
                    </p>

                    @php
                        $productJson = json_encode([
                            'id' => $product->id,
                            'name' => $product->name,
                            'price' => (float) $product->price,
                            'photo' => $product->photo,
                            'category' => $product->category->name,
                            'isDrink' => $isDrink,
                        ]);
                    @endphp
                    <div class="d-flex gap-2 pt-2 border-top">
                        <button type="button"
                                class="btn btn-outline-secondary btn-sm rounded-pill flex-fill"
                                {{ $product->stock <= 0 ? 'disabled' : '' }}
                                data-product="{{ $productJson }}"
                                onclick="openItemCustomizer(JSON.parse(this.dataset.product))">
                            Customize
                        </button>
                        <button type="button"
                                class="btn btn-primary btn-sm rounded-pill flex-fill fw-semibold"
                                {{ $product->stock <= 0 ? 'disabled' : '' }}
                                data-product="{{ $productJson }}"
                                onclick="quickAddToCart(JSON.parse(this.dataset.product))">
                            {{ $product->stock <= 0 ? 'Sold Out' : '+ Add to Cart' }}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    @empty
        <div class="col-12">
            <div class="card p-5 text-center text-muted">
                No menu items available yet. Run <code>php artisan migrate:fresh --seed</code> to load the menu.
            </div>
        </div>
    @endforelse
</div>

<!-- Floating Bottom Cart Pill -->
<div id="floatingCartBar" class="position-fixed bottom-0 end-0 p-4 d-none" style="z-index: 1040;">
    <button type="button"
            class="btn btn-lg btn-primary rounded-pill shadow-lg px-4 py-3 fw-bold d-flex align-items-center gap-2"
            data-bs-toggle="offcanvas"
            data-bs-target="#storefrontCartDrawer">
        <span>Checkout Cart</span>
        <span class="badge bg-dark rounded-pill" id="floatingCartSummary">0 items · $0.00</span>
    </button>
</div>

<!-- Customize Item Modal -->
<div class="modal fade" id="customizeItemModal" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content rounded-4 overflow-hidden">
            <div class="modal-header border-0 pb-0">
                <h5 class="modal-title fw-bold font-serif" id="custModalTitle">Customize Item</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <div class="modal-body">
                <div id="drinkOptionsGroup">
                    <div class="mb-3">
                        <label for="custSize" class="form-label small fw-bold text-uppercase text-muted">Size</label>
                        <select id="custSize" class="form-select rounded-3">
                            <option value="Regular">Regular (12oz)</option>
                            <option value="Large">Large (16oz)</option>
                        </select>
                    </div>
                    <div class="mb-3">
                        <label for="custMilk" class="form-label small fw-bold text-uppercase text-muted">Milk Preference</label>
                        <select id="custMilk" class="form-select rounded-3">
                            <option value="Whole Milk">Whole Milk</option>
                            <option value="Oat Milk">Barista Oat Milk</option>
                            <option value="Almond Milk">Almond Milk</option>
                            <option value="Skim Milk">Skim Milk</option>
                            <option value="No Milk / Black">No Milk / Black</option>
                        </select>
                    </div>
                    <div class="mb-3">
                        <label for="custSweet" class="form-label small fw-bold text-uppercase text-muted">Sweetness</label>
                        <select id="custSweet" class="form-select rounded-3">
                            <option value="100% Regular">100% Regular</option>
                            <option value="70% Less Sweet">70% Less Sweet</option>
                            <option value="50% Half Sweet">50% Half Sweet</option>
                            <option value="Unsweetened">0% Unsweetened</option>
                        </select>
                    </div>
                </div>
                <div id="pastryOptionsGroup" class="mb-3 d-none">
                    <label for="custWarming" class="form-label small fw-bold text-uppercase text-muted">Serving Style</label>
                    <select id="custWarming" class="form-select rounded-3">
                        <option value="Warmed in Oven">Warmed in Oven</option>
                        <option value="Room Temperature">Room Temperature</option>
                    </select>
                </div>
                <div class="row g-2 align-items-end">
                    <div class="col-4">
                        <label for="custQty" class="form-label small fw-bold text-uppercase text-muted">Quantity</label>
                        <input type="number" id="custQty" min="1" value="1" class="form-control rounded-3">
                    </div>
                    <div class="col-8">
                        <label for="custNote" class="form-label small fw-bold text-uppercase text-muted">Barista Note</label>
                        <input type="text" id="custNote" class="form-control rounded-3" placeholder="e.g. extra hot, light ice...">
                    </div>
                </div>
            </div>
            <div class="modal-footer border-0 pt-0">
                <button type="button" class="btn btn-secondary rounded-pill px-3" data-bs-dismiss="modal">Cancel</button>
                <button type="button" class="btn btn-primary rounded-pill px-4 fw-semibold" onclick="confirmCustomizedAdd()">Add to Cart</button>
            </div>
        </div>
    </div>
</div>

<!-- Slide-Over Shopping Cart & Checkout Offcanvas -->
<div class="offcanvas offcanvas-end" tabindex="-1" id="storefrontCartDrawer" aria-labelledby="storefrontCartLabel" style="width: 430px;">
    <div class="offcanvas-header border-bottom">
        <div>
            <h5 class="offcanvas-title fw-bold font-serif" id="storefrontCartLabel">Your Order Cart</h5>
            <small class="text-muted">Sent straight to Cashier &amp; Kitchen upon checkout</small>
        </div>
        <button type="button" class="btn-close" data-bs-dismiss="offcanvas" aria-label="Close"></button>
    </div>
    <div class="offcanvas-body d-flex flex-column">
        <div id="cartItemsList" class="flex-grow-1 overflow-auto mb-3"></div>

        <form id="storefrontCheckoutForm" action="{{ route('storefront.checkout') }}" method="POST" class="border-top pt-3 d-none">
            @csrf
            <input type="hidden" name="cart_json" id="checkoutCartJson">

            <div class="d-flex justify-content-between align-items-center mb-3">
                <span class="fw-bold fs-5">Order Total (USD)</span>
                <span class="fw-bold fs-4" style="color:#c86d3b;" id="cartSubtotalDisplay">$0.00</span>
            </div>

            <div class="mb-2">
                <label for="checkoutOrderType" class="form-label small fw-semibold mb-1">Dining Preference</label>
                <select id="checkoutOrderType" name="order_type" class="form-select form-select-sm rounded-3">
                    <option value="Dine-In">Dine-In (Table Service)</option>
                    <option value="Takeaway">Takeaway / Pickup</option>
                </select>
            </div>

            <div class="mb-2">
                <label for="checkoutCustomerName" class="visually-hidden">Your Full Name</label>
                <input id="checkoutCustomerName" type="text" name="customer_name" class="form-control form-control-sm rounded-3" placeholder="Your Full Name *" value="{{ old('customer_name', auth()->user()->name ?? '') }}" required>
            </div>
            <div class="row g-2 mb-2">
                <div class="col-6">
                    <label for="checkoutCustomerEmail" class="visually-hidden">Email Address</label>
                    <input id="checkoutCustomerEmail" type="email" name="customer_email" class="form-control form-control-sm rounded-3" placeholder="Email Address *" value="{{ old('customer_email', auth()->user()->email ?? '') }}" required>
                </div>
                <div class="col-6">
                    <label for="checkoutCustomerPhone" class="visually-hidden">Phone Number</label>
                    <input id="checkoutCustomerPhone" type="text" name="customer_phone" class="form-control form-control-sm rounded-3" placeholder="Phone Number *" value="{{ old('customer_phone') }}" required>
                </div>
            </div>
            <div class="mb-3">
                <label for="checkoutNotes" class="visually-hidden">Optional Order Note</label>
                <input id="checkoutNotes" type="text" name="notes" class="form-control form-control-sm rounded-3" placeholder="Optional order note (e.g. Table 4)..." value="{{ old('notes') }}">
            </div>

            <button type="submit" class="btn btn-primary w-100 rounded-pill py-2 fw-bold">
                Place Order &rarr; Send to Cashier
            </button>
        </form>
    </div>
</div>
@endsection

@push('scripts')
<script>
    const CART_KEY = 'eb_storefront_cart_usd_v1';
    let cart = [];
    let activeCustomProduct = null;

    try {
        cart = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
    } catch (e) {
        cart = [];
    }

    function saveCart() {
        localStorage.setItem(CART_KEY, JSON.stringify(cart));
        renderCartUI();
    }

    window.quickAddToCart = function (product) {
        const existing = cart.find(i => i.product_id === product.id && !i.options);
        if (existing) {
            existing.quantity += 1;
        } else {
            cart.push({
                product_id: product.id,
                name: product.name,
                price: Number(product.price),
                photo: product.photo,
                options: '',
                quantity: 1
            });
        }
        saveCart();
        const drawerEl = document.getElementById('storefrontCartDrawer');
        if (drawerEl && window.bootstrap) {
            window.bootstrap.Offcanvas.getOrCreateInstance(drawerEl).show();
        }
    };

    window.openItemCustomizer = function (product) {
        activeCustomProduct = product;
        document.getElementById('custModalTitle').textContent = product.name + ' ($' + Number(product.price).toFixed(2) + ')';
        document.getElementById('drinkOptionsGroup').classList.toggle('d-none', !product.isDrink);
        document.getElementById('pastryOptionsGroup').classList.toggle('d-none', product.isDrink);
        document.getElementById('custQty').value = 1;
        document.getElementById('custNote').value = '';
        if (window.bootstrap) {
            window.bootstrap.Modal.getOrCreateInstance(document.getElementById('customizeItemModal')).show();
        }
    };

    window.confirmCustomizedAdd = function () {
        if (!activeCustomProduct) return;
        const qty = Math.max(1, Number.parseInt(document.getElementById('custQty').value || '1', 10));
        const note = document.getElementById('custNote').value.trim();
        let parts = [];
        if (activeCustomProduct.isDrink) {
            parts.push(document.getElementById('custSize').value);
            parts.push(document.getElementById('custMilk').value);
            parts.push(document.getElementById('custSweet').value);
        } else {
            parts.push(document.getElementById('custWarming').value);
        }
        if (note) parts.push(note);
        const options = parts.join(' · ');

        const existing = cart.find(i => i.product_id === activeCustomProduct.id && i.options === options);
        if (existing) {
            existing.quantity += qty;
        } else {
            cart.push({
                product_id: activeCustomProduct.id,
                name: activeCustomProduct.name,
                price: Number(activeCustomProduct.price),
                photo: activeCustomProduct.photo,
                options: options,
                quantity: qty
            });
        }
        saveCart();
        if (window.bootstrap) {
            window.bootstrap.Modal.getInstance(document.getElementById('customizeItemModal'))?.hide();
            window.bootstrap.Offcanvas.getOrCreateInstance(document.getElementById('storefrontCartDrawer')).show();
        }
    };

    window.stepCartQty = function (idx, delta) {
        if (!cart[idx]) return;
        cart[idx].quantity += delta;
        if (cart[idx].quantity <= 0) cart.splice(idx, 1);
        saveCart();
    };

    function renderCartUI() {
        const count = cart.reduce((s, i) => s + i.quantity, 0);
        const total = cart.reduce((s, i) => s + (i.price * i.quantity), 0);

        const navBadge = document.getElementById('navbarCartCount');
        const heroBadge = document.getElementById('heroCartCount');
        const floatBar = document.getElementById('floatingCartBar');
        const floatSummary = document.getElementById('floatingCartSummary');
        const listEl = document.getElementById('cartItemsList');
        const formEl = document.getElementById('storefrontCheckoutForm');
        const subEl = document.getElementById('cartSubtotalDisplay');
        const jsonEl = document.getElementById('checkoutCartJson');

        if (navBadge) navBadge.textContent = count;
        if (heroBadge) heroBadge.textContent = count;
        if (floatBar) floatBar.classList.toggle('d-none', count === 0);
        if (floatSummary) floatSummary.textContent = `${count} item(s) · $${total.toFixed(2)}`;
        if (subEl) subEl.textContent = `$${total.toFixed(2)}`;
        if (jsonEl) jsonEl.value = JSON.stringify(cart);

        if (!listEl) return;
        if (cart.length === 0) {
            listEl.innerHTML = `<div class="text-center text-muted py-5">Your cart is empty.<br><small>Choose any drink or pastry from the menu to start your order.</small></div>`;
            formEl?.classList.add('d-none');
            return;
        }

        function escHtml(str) {
            return String(str ?? '')
                .replaceAll('&', '&amp;')
                .replaceAll('<', '&lt;')
                .replaceAll('>', '&gt;')
                .replaceAll('"', '&quot;')
                .replaceAll("'", '&#39;');
        }

        function safeImgUrl(url) {
            try {
                const parsed = new URL(url);
                if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return parsed.href;
            } catch {
                // fallback below
            }
            return 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=800&q=80';
        }

        formEl?.classList.remove('d-none');
        listEl.innerHTML = cart.map((item, idx) => `
            <div class="d-flex align-items-center gap-3 p-2 mb-2 rounded-3 border">
                <img src="${escHtml(safeImgUrl(item.photo))}" alt="${escHtml(item.name)}" style="width:48px;height:48px;object-fit:cover;border-radius:0.5rem;">
                <div class="flex-grow-1 min-w-0">
                    <div class="fw-semibold small text-truncate">${escHtml(item.name)}</div>
                    ${item.options ? `<div class="text-muted" style="font-size:11px;">${escHtml(item.options)}</div>` : ''}
                    <div class="fw-bold small" style="color:#c86d3b;">$${(Number(item.price) * Number(item.quantity)).toFixed(2)}</div>
                </div>
                <div class="d-flex align-items-center gap-1">
                    <button type="button" class="btn btn-sm btn-outline-secondary py-0 px-2" onclick="stepCartQty(${idx}, -1)">-</button>
                    <span class="small fw-bold px-1">${Number(item.quantity)}</span>
                    <button type="button" class="btn btn-sm btn-outline-secondary py-0 px-2" onclick="stepCartQty(${idx}, 1)">+</button>
                </div>
            </div>
        `).join('');
    }

    document.addEventListener('DOMContentLoaded', function () {
        renderCartUI();

        // Clear local cart after successful order placement
        const checkoutForm = document.getElementById('storefrontCheckoutForm');
        checkoutForm?.addEventListener('submit', function () {
            localStorage.removeItem(CART_KEY);
        });

        // Category & Search Filtering
        let selectedCat = 'all';
        const searchInput = document.getElementById('menuSearchInput');
        const pills = document.querySelectorAll('.cat-pill');
        const cards = document.querySelectorAll('.storefront-item');

        function applyMenuFilters() {
            const query = (searchInput?.value || '').toLowerCase().trim();
            cards.forEach(card => {
                const matchCat = selectedCat === 'all' || card.dataset.category === selectedCat;
                const matchSearch = !query || card.dataset.search.includes(query);
                card.classList.toggle('d-none', !(matchCat && matchSearch));
            });
        }

        pills.forEach(pill => {
            pill.addEventListener('click', () => {
                selectedCat = pill.dataset.category;
                pills.forEach(p => {
                    p.classList.remove('btn-dark', 'active');
                    p.classList.add('btn-outline-secondary');
                });
                pill.classList.remove('btn-outline-secondary');
                pill.classList.add('btn-dark', 'active');
                applyMenuFilters();
            });
        });

        searchInput?.addEventListener('input', applyMenuFilters);
    });
</script>
@endpush
