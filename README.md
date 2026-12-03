<div align="center">

# ☕ Ember & Brew — Specialty Coffee Storefront, POS & Full-Stack Platform

[![Live Demo](https://img.shields.io/badge/Live_Site-cafe.mysubshield.me-c86d3b?style=for-the-badge&logo=cloudflare&logoColor=white)](https://cafe.mysubshield.me)
[![Laravel 13](https://img.shields.io/badge/Backend-Laravel_13-FF2D20?style=for-the-badge&logo=laravel&logoColor=white)](https://laravel.com)
[![MySQL 8](https://img.shields.io/badge/Database-MySQL_8-4479A1?style=for-the-badge&logo=mysql&logoColor=white)](https://www.mysql.com)
[![Tests](https://img.shields.io/badge/PHPUnit-19_Passing_(239_Assertions)-16a34a?style=for-the-badge)](./tests)
[![Quality Gate Status](https://sonarcloud.io/api/project_badges/measure?project=osman-builds_cafe-order-app&metric=alert_status)](https://sonarcloud.io/summary/new_code?id=osman-builds_cafe-order-app)

**A modern full-stack café ordering storefront, Cashier Point-of-Sale (POS) terminal, real-time Kitchen Kanban board, and executive analytics platform.**

👉 **[Launch Live Demo at https://cafe.mysubshield.me](https://cafe.mysubshield.me)**

<br>

[![Ember & Brew Live Preview](./.github/preview.jpg)](https://cafe.mysubshield.me)

</div>

---

## End-to-End Order Pipeline

```mermaid
flowchart LR
    Customer["Public Storefront & Cart"] -->|Checkout| Cashier["1. Cashier Queue (Pending)"]
    POS["Cashier POS Terminal"] -->|Charge Ticket| Kitchen["2. Kitchen Preparing"]
    Cashier -->|Approve & Send| Kitchen
    Kitchen -->|Mark Ready| Pickup["3. Ready for Pickup"]
    Pickup -->|Handover| Done["4. Completed & Analytics"]
```

---

## Key Features

### 1. Live Interactive Web App (`https://cafe.mysubshield.me`)
Deployed automatically via GitHub Actions + Cloudflare custom domain (`docs/`):
- **Customer Storefront**: Editorial hero, complete USD menu with curated photography, live search & category pills, **Drink & Pastry Customizer** (cup size, oat/almond milk, sweetness, barista notes), **Slide-Over Cart**, promo codes (`EMBER10`, `BREW15`, `SAVE5`), and a 4-stage **Live Order Tracker**.
- **Cashier POS Terminal**: Split-screen touch register with product photo tiles, customer selector + quick guest registration, Dine-In / Takeaway toggle, 10% staff discount, 8% sales tax engine, cash change calculator, and **printable thermal receipts**.
- **Cashier & Kitchen Preparation Board**: Real-time Kanban board advancing orders across `Pending` → `Preparing` → `Ready` → `Completed`.
- **Admin Studio & Analytics**: Gross revenue KPIs, low-stock alerts, interactive **Chart.js** Category Revenue & Top-Selling Products charts, Dark/Light mode toggle, and full CRUD (with live image URL preview) for Products, Categories, Customers, and Orders.

### 2. Laravel 13 + MySQL Full-Stack Application
- **Public Storefront & Live Tracking**: Guests browse the full catalog (`/`), add customized items to their cart, submit orders (`POST /storefront/checkout`), and track live preparation status (`/track/{order_no}`) backed by MySQL.
- **Role-Based Access Control (RBAC)**:
  - **Admin (`admin`)**: Full CRUD over Categories, Customers, Products, Orders, Kitchen Board, and Studio Dashboard.
  - **Cashier (`cashier`)**: Views Dashboard & Menu, operates Orders and the **Cashier & Kitchen Board** (`/kitchen`), while blocked (`403 Forbidden`) from Category/Customer admin routes (`admin-only` Gate) and Product mutations (`ProductPolicy`).
- **Relational Database Schema**:
  - `categories` (`1:N`) `products` (with `price`, `stock`, `image_url`, `badge`, `description`)
  - `customers` (`1:N`) `orders` (with `order_no`, `order_date`, `status`, `order_type`, `notes`)
  - `orders` (`M:N`) `products` via `order_product` pivot (`quantity`, timestamps, cascading foreign keys)
- **Engineering & Security Practices**:
  - **19 PHPUnit Feature Tests (`239 assertions`)** covering auth, policies, gates, validation, cascade deletes, pagination, order pivot totals, and the public storefront → cashier → kitchen flow.
  - **SHA-pinned GitHub Actions** deployment pipeline, **Subresource Integrity (SRI)** for CDN libraries, precompiled static Tailwind CSS, and WCAG-accessible forms & tables.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Backend** | PHP 8.3+, Laravel 13, Eloquent ORM, Policies & Gates |
| **Database** | MySQL 8 (Production/Local) · SQLite in-memory (PHPUnit) |
| **Frontend** | Tailwind CSS v4 (Static Build), Bootstrap 5, Vite, Chart.js |
| **CI/CD & Hosting** | GitHub Actions, GitHub Pages, Cloudflare DNS, SonarCloud |

---

## Local Laravel Setup

```bash
# 1. Clone and install dependencies
git clone https://github.com/osman-builds/cafe-order-app.git
cd cafe-order-app
composer install
npm install

# 2. Configure environment
cp .env.example .env
php artisan key:generate
# Set DB_DATABASE=cafe_order_db in .env

# 3. Migrate & seed database
php artisan migrate:fresh --seed

# 4. Build assets & start server
npm run build
php artisan serve
```

### Demo Staff Accounts (Local Laravel App)

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@uniten.edu.my` | `password` |
| **Cashier** | `cashier@uniten.edu.my` | `password` |

### Run Test Suite

```bash
php artisan test
```

---

<div align="center">
  Designed &amp; Engineered by <strong>Abdullahi Osman</strong> · <a href="https://cafe.mysubshield.me">Live Site</a> · <a href="https://github.com/osman-builds">GitHub</a>
</div>
