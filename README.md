# Café Ordering System (`cafe_order_app`)

A Laravel web application for managing café product categories, menu products, customers, and customer orders with role-based access control and a reporting dashboard.

## Features

- **Authentication**: Registration, login, and logout powered by Laravel UI (Bootstrap 5).
- **Role-Based Authorization**:
  - **Admin (`admin`)**: Full access to Dashboard, Orders, Products, Categories, and Customers.
  - **Cashier (`cashier`)**: Can view Dashboard and Products, manage Orders, and add/update/remove products on orders; restricted from creating/editing/deleting Products and blocked (`403 Forbidden`) from Category and Customer routes via the `admin-only` Gate and `ProductPolicy`.
- **Database & Relationships**:
  - `Category` ↔ `Product` (One-to-Many)
  - `Customer` ↔ `Order` (One-to-Many)
  - `Order` ↔ `Product` (Many-to-Many via `order_product` pivot table with `quantity` and timestamps)
- **Order Line Management**: Add products to orders, update quantities inline, remove items, and automatically compute line totals and the order grand total.
- **Responsive Bootstrap 5 UI**: Common layout with responsive navigation bar, flash success alerts, Bootstrap delete confirmation modal, server-side validation with `old()` input retention, and pagination (10 records per page).
- **Dashboard Report**: Summary cards for total categories, customers, products, and orders, plus report tables showing each product's order count and each customer's order count.

## Tech Stack

- PHP 8.3+ / Laravel 13
- MySQL (`cafe_order_db`)
- Laravel UI & Bootstrap 5 (compiled with Vite)

## Setup Instructions

1. **Install dependencies**
   ```bash
   composer install
   npm install
   ```

2. **Configure environment**
   ```bash
   cp .env.example .env
   php artisan key:generate
   ```
   Update `.env` with your MySQL database credentials (`DB_DATABASE=cafe_order_db`).

3. **Run migrations and seeders**
   ```bash
   php artisan migrate:fresh --seed
   ```

4. **Build frontend assets**
   ```bash
   npm run build
   ```

5. **Start the development server**
   ```bash
   php artisan serve
   ```
   Visit `http://127.0.0.1:8000` in your browser.

## Demo Accounts

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@uniten.edu.my` | `password` |
| **Cashier** | `cashier@uniten.edu.my` | `password` |

## Testing

Run the feature test suite:

```bash
php artisan test
```
