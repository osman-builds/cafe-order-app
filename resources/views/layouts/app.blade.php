<!doctype html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" data-bs-theme="light">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">

    <title>@yield('title', config('app.name', 'Ember & Brew'))</title>

    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;0,700;1,600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">

    @vite(['resources/sass/app.scss', 'resources/js/app.js'])

    <style>
        :root {
            --eb-espresso: #1c130e;
            --eb-roast: #2c1d15;
            --eb-amber: #c86d3b;
            --eb-amber-hover: #b15b2c;
            --eb-crema: #fbf7f2;
        }
        html, body {
            overflow-x: clip;
        }
        body {
            background-color: var(--eb-crema);
            font-family: 'Plus Jakarta Sans', sans-serif;
            min-height: 100vh;
            display: flex;
            flex-direction: column;
            transition: background-color 0.25s ease, color 0.25s ease;
        }
        [data-bs-theme="dark"] body {
            background-color: #120e0c;
            color: #f3ece4;
        }
        h1, h2, h3, .font-serif {
            font-family: 'Playfair Display', serif;
        }
        .navbar-cafe {
            background: rgba(28, 19, 14, 0.95);
            backdrop-filter: blur(12px);
            border-bottom: 1px solid rgba(255, 255, 255, 0.08);
        }
        .navbar-cafe .navbar-brand {
            font-family: 'Playfair Display', serif;
            font-weight: 700;
            font-size: 1.35rem;
            letter-spacing: 0.3px;
        }
        .navbar-cafe .nav-link {
            font-weight: 500;
            color: rgba(255, 255, 255, 0.78) !important;
            padding: 0.45rem 0.85rem !important;
            border-radius: 999px;
            transition: all 0.2s ease;
        }
        .navbar-cafe .nav-link:hover {
            color: #fff !important;
            background: rgba(255, 255, 255, 0.08);
        }
        .navbar-cafe .nav-link.active {
            font-weight: 600;
            color: #1c130e !important;
            background: #f5cba7;
        }
        .btn-primary {
            background-color: var(--eb-amber);
            border-color: var(--eb-amber);
        }
        .btn-primary:hover, .btn-primary:focus {
            background-color: var(--eb-amber-hover);
            border-color: var(--eb-amber-hover);
        }
        .card {
            border: 1px solid rgba(28, 19, 14, 0.07);
            border-radius: 1rem;
            box-shadow: 0 6px 24px rgba(28, 19, 14, 0.05);
            overflow: hidden;
        }
        [data-bs-theme="dark"] .card {
            background-color: #1c1613;
            border-color: rgba(255, 255, 255, 0.08);
        }
        .product-thumb {
            width: 52px;
            height: 52px;
            object-fit: cover;
            border-radius: 0.65rem;
        }
        .menu-card-img {
            height: 210px;
            object-fit: cover;
            transition: transform 0.4s ease;
        }
        .menu-card:hover .menu-card-img {
            transform: scale(1.05);
        }
        .hero-banner {
            background: linear-gradient(120deg, rgba(22, 14, 10, 0.90), rgba(44, 29, 21, 0.72)),
                        url('https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1600&q=85') center/cover no-repeat;
            border-radius: 1.5rem;
            color: #fff;
        }
        .summary-card {
            border-left: 4px solid var(--eb-amber);
        }
        footer.site-footer {
            margin-top: auto;
            border-top: 1px solid rgba(128, 128, 128, 0.15);
        }
    </style>
</head>
<body>
    <div id="app" class="d-flex flex-column min-vh-100">
        <nav class="navbar navbar-expand-lg navbar-dark navbar-cafe sticky-top py-2">
            <div class="container">
                <a class="navbar-brand d-flex align-items-center gap-2" href="{{ url('/') }}">
                    <span class="d-inline-flex align-items-center justify-content-center rounded-circle" style="width:34px;height:34px;background:#c86d3b;">
                        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/><line x1="6" y1="2" x2="6" y2="4"/><line x1="10" y1="2" x2="10" y2="4"/><line x1="14" y1="2" x2="14" y2="4"/>
                        </svg>
                    </span>
                    <span>{{ config('app.name', 'Ember & Brew') }}</span>
                </a>

                <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#mainNavbar" aria-controls="mainNavbar" aria-expanded="false" aria-label="{{ __('Toggle navigation') }}">
                    <span class="navbar-toggler-icon"></span>
                </button>

                <div class="collapse navbar-collapse" id="mainNavbar">
                    <ul class="navbar-nav me-auto mb-2 mb-lg-0 gap-1 ms-lg-3">
                        <li class="nav-item">
                            <a class="nav-link {{ request()->routeIs('welcome') ? 'active' : '' }}" href="{{ route('welcome') }}">
                                Storefront Menu
                            </a>
                        </li>
                        @auth
                            <li class="nav-item">
                                <a class="nav-link {{ request()->routeIs('orders.kitchen') ? 'active' : '' }}" href="{{ route('orders.kitchen') }}">
                                    Cashier &amp; Kitchen
                                </a>
                            </li>
                            <li class="nav-item">
                                <a class="nav-link {{ request()->routeIs('dashboard') ? 'active' : '' }}" href="{{ route('dashboard') }}">
                                    Dashboard
                                </a>
                            </li>
                            <li class="nav-item">
                                <a class="nav-link {{ request()->routeIs('orders.*') && !request()->routeIs('orders.kitchen') ? 'active' : '' }}" href="{{ route('orders.index') }}">
                                    Orders
                                </a>
                            </li>
                            <li class="nav-item">
                                <a class="nav-link {{ request()->routeIs('products.*') ? 'active' : '' }}" href="{{ route('products.index') }}">
                                    Products
                                </a>
                            </li>
                            @can('admin-only')
                                <li class="nav-item">
                                    <a class="nav-link {{ request()->routeIs('categories.*') ? 'active' : '' }}" href="{{ route('categories.index') }}">
                                        Categories
                                    </a>
                                </li>
                                <li class="nav-item">
                                    <a class="nav-link {{ request()->routeIs('customers.*') ? 'active' : '' }}" href="{{ route('customers.index') }}">
                                        Customers
                                    </a>
                                </li>
                            @endcan
                        @endauth
                    </ul>

                    <ul class="navbar-nav ms-auto align-items-lg-center gap-2">
                        @if (request()->routeIs('welcome'))
                            <li class="nav-item">
                                <button type="button"
                                        class="btn btn-primary btn-sm rounded-pill px-3 fw-semibold"
                                        data-bs-toggle="offcanvas"
                                        data-bs-target="#storefrontCartDrawer">
                                    Cart (<span id="navbarCartCount">0</span>)
                                </button>
                            </li>
                        @endif

                        <li class="nav-item">
                            <button type="button" id="themeToggleBtn" class="btn btn-sm btn-outline-light rounded-pill px-3" title="Toggle Dark/Light Mode">
                                <span id="themeToggleLabel">Dark</span>
                            </button>
                        </li>

                        @guest
                            @if (Route::has('login'))
                                <li class="nav-item">
                                    <a class="nav-link {{ request()->routeIs('login') ? 'active' : '' }}" href="{{ route('login') }}">Staff Login</a>
                                </li>
                            @endif

                            @if (Route::has('register'))
                                <li class="nav-item">
                                    <a class="btn btn-outline-light btn-sm rounded-pill px-3" href="{{ route('register') }}">{{ __('Register') }}</a>
                                </li>
                            @endif
                        @else
                            <li class="nav-item d-flex align-items-center gap-2 text-white">
                                <span class="fw-semibold">{{ Auth::user()->name }}</span>
                                <span class="badge {{ Auth::user()->isAdmin() ? 'bg-warning text-dark' : 'bg-info text-dark' }} text-uppercase rounded-pill">
                                    {{ Auth::user()->role }}
                                </span>
                            </li>
                            <li class="nav-item">
                                <form action="{{ route('logout') }}" method="POST" class="d-inline">
                                    @csrf
                                    <button type="submit" class="btn btn-outline-light btn-sm rounded-pill px-3">
                                        {{ __('Logout') }}
                                    </button>
                                </form>
                            </li>
                        @endguest
                    </ul>
                </div>
            </div>
        </nav>

        <main class="py-4 flex-grow-1">
            <div class="container">
                @if (session('success'))
                    <div class="alert alert-success alert-dismissible fade show shadow-sm rounded-4" role="alert">
                        <strong>Success!</strong> {{ session('success') }}
                        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
                    </div>
                @endif

                @if (session('error'))
                    <div class="alert alert-danger alert-dismissible fade show shadow-sm rounded-4" role="alert">
                        <strong>Error!</strong> {{ session('error') }}
                        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
                    </div>
                @endif

                @yield('content')
            </div>
        </main>

        <footer class="site-footer py-4">
            <div class="container d-flex flex-column flex-md-row justify-content-between align-items-center gap-2 small text-muted">
                <div>
                    <strong class="font-serif">{{ config('app.name', 'Ember & Brew') }}</strong> &middot; Specialty Coffee House &amp; Artisanal Bakery
                </div>
                <div>
                    Fullstack Portfolio Showcase by <strong>Abdullahi Osman</strong>
                </div>
            </div>
        </footer>
    </div>

    <!-- Reusable Delete Confirmation Modal -->
    <div class="modal fade" id="deleteConfirmModal" tabindex="-1" aria-labelledby="deleteConfirmModalLabel" aria-hidden="true">
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content rounded-4">
                <div class="modal-header bg-danger text-white">
                    <h5 class="modal-title" id="deleteConfirmModalLabel">Confirm Deletion</h5>
                    <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
                </div>
                <div class="modal-body">
                    <p class="mb-0">Are you sure you want to delete <strong id="deleteTargetName">this record</strong>? This action cannot be undone.</p>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary rounded-pill" data-bs-dismiss="modal">Cancel</button>
                    <form id="deleteConfirmForm" method="POST" action="">
                        @csrf
                        @method('DELETE')
                        <button type="submit" class="btn btn-danger rounded-pill">Yes, Delete</button>
                    </form>
                </div>
            </div>
        </div>
    </div>

    <script>
        globalThis.addEventListener('error', function (event) {
            const target = event.target;
            if (target && target.tagName === 'IMG' && !target.dataset.fallbackApplied) {
                target.dataset.fallbackApplied = '1';
                target.src = 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=800&q=80';
            }
        }, true);

        document.addEventListener('DOMContentLoaded', function () {
            const htmlEl = document.documentElement;
            const toggleBtn = document.getElementById('themeToggleBtn');
            const toggleLabel = document.getElementById('themeToggleLabel');

            const applyTheme = (theme) => {
                htmlEl.setAttribute('data-bs-theme', theme);
                localStorage.setItem('eb_laravel_theme', theme);
                if (toggleLabel) {
                    toggleLabel.textContent = theme === 'dark' ? 'Light' : 'Dark';
                }
            };

            applyTheme(localStorage.getItem('eb_laravel_theme') || 'light');

            if (toggleBtn) {
                toggleBtn.addEventListener('click', () => {
                    const next = htmlEl.getAttribute('data-bs-theme') === 'dark' ? 'light' : 'dark';
                    applyTheme(next);
                });
            }

            const deleteModal = document.getElementById('deleteConfirmModal');
            if (deleteModal) {
                deleteModal.addEventListener('show.bs.modal', function (event) {
                    const button = event.relatedTarget;
                    const deleteUrl = button.getAttribute('data-delete-url');
                    const deleteLabel = button.getAttribute('data-delete-label') || 'this record';

                    document.getElementById('deleteTargetName').textContent = deleteLabel;
                    document.getElementById('deleteConfirmForm').setAttribute('action', deleteUrl);
                });
            }
        });
    </script>
    @stack('scripts')
</body>
</html>
