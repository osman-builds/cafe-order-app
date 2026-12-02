# Ember & Brew — Specialty Coffee Storefront, POS & Full-Stack Platform

[![Live Demo](https://img.shields.io/badge/Live_Demo-GitHub_Pages-c86d3b?style=for-the-badge)](https://osman-builds.github.io/cafe-order-app/)
[![Laravel 13](https://img.shields.io/badge/Backend-Laravel_13-FF2D20?style=for-the-badge&logo=laravel&logoColor=white)](https://laravel.com)
[![MySQL](https://img.shields.io/badge/Database-MySQL_8-4479A1?style=for-the-badge&logo=mysql&logoColor=white)](https://www.mysql.com)

**Ember & Brew** is a modern full-stack café ordering, Point-of-Sale (POS), barista Kanban, and executive analytics platform engineered by **Abdullahi Osman**.

- **Live Interactive Demo (GitHub Pages)**: [https://osman-builds.github.io/cafe-order-app/](https://osman-builds.github.io/cafe-order-app/)
- **Full-Stack Backend**: Laravel 13 + MySQL + Role-Based Authorization (`Admin` & `Cashier`) + Bootstrap 5 / Vite

---

## Highlights & Architecture

### 1. Interactive Live Web App (`/docs` · GitHub Pages)
A zero-backend interactive showcase persisted in `localStorage` so anyone can test all 4 workflows directly in the browser:
- **Customer Storefront**: Editorial hero, live search & category filter pills, drink size/milk/sweetness customizer modal, slide-over shopping bag, promo codes (`EMBER10`, `BREW15`, `SAVE5`), and a live 4-step **Barista Order Tracker**.
- **Cashier POS Terminal**: Split-screen register with touch photo tiles, walk-in/member selector, Dine-In vs. Takeaway toggle, 10% staff discount, 8% sales tax engine (USD), cash change calculator, and printable thermal receipts.
- **Kitchen & Barista Kanban Board**: Real-time ticket progression across `Pending` → `Preparing` → `Ready` → `Completed`.
- **Admin Studio & Analytics**: Gross revenue KPIs, Chart.js category revenue & top-selling product charts, dark/light theme toggle, and full CRUD for Products (with live image URL preview), Categories, Customers, and Orders.

### 2. Laravel 13 Full-Stack Application
- **Authentication & RBAC**: Powered by `laravel/ui`, `ProductPolicy`, and the `admin-only` Gate.
- **Relational Schema**:
  - `Category` (`1:N`) `Product` (with `image_url`, `badge`, `description`, `price`, `stock`)
  - `Customer` (`1:N`) `Order`
  - `Order` (`M:N`) `Product` via `order_product` pivot (`quantity`, timestamps, cascade deletes)
- **Automated Test Suite**: 18 feature tests (`211 assertions`) covering auth, policies, gates, CRUD validation, cascade deletes, pagination, pivot totals, and dashboard reporting.

---

## Local Laravel Setup

```bash
# 1. Install PHP & frontend dependencies
composer install
npm install

# 2. Configure environment
cp .env.example .env
php artisan key:generate
# Set DB_DATABASE=cafe_order_db in .env

# 3. Migrate & seed database (includes curated product photography & demo accounts)
php artisan migrate:fresh --seed

# 4. Build frontend assets & start server
npm run build
php artisan serve
```

### Demo Credentials (Local Laravel App)

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@uniten.edu.my` | `password` |
| **Cashier** | `cashier@uniten.edu.my` | `password` |

### Run Feature Tests

```bash
php artisan test
```

---

## Enabling GitHub Pages (1-Click)

1. Open repository **Settings → Pages** on GitHub.
2. Under **Build and deployment → Source**, choose **GitHub Actions** *(or select **Deploy from a branch** → `main` → `/docs`)*.
3. Your live site will publish automatically at `https://osman-builds.github.io/cafe-order-app/`.
