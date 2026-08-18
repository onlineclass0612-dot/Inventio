# ⚡ INVENTIO — Enterprise SaaS Inventory Management Dashboard

[![React](https://img.shields.io/badge/React-19.0-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8.0-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.0-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Laravel](https://img.shields.io/badge/Laravel-11.x-FF2D20?style=for-the-badge&logo=laravel&logoColor=white)](https://laravel.com/)
[![Sanctum](https://img.shields.io/badge/Laravel_Sanctum-Auth-F05340?style=for-the-badge&logo=laravel&logoColor=white)](https://laravel.com/docs/sanctum)
[![MySQL](https://img.shields.io/badge/MySQL-8.0-4479A1?style=for-the-badge&logo=mysql&logoColor=white)](https://www.mysql.com/)
[![Framer Motion](https://img.shields.io/badge/Framer_Motion-12.x-0055FF?style=for-the-badge&logo=framer&logoColor=white)](https://www.framer.com/motion/)
[![Recharts](https://img.shields.io/badge/Recharts-2.x-22c55e?style=for-the-badge&logo=d3.js&logoColor=white)](https://recharts.org/)

> **A production-grade, full-stack enterprise SaaS Inventory Management & Supply Chain Analytics System built to showcase modern software architecture, robust REST API design, repository patterns, database integrity, and an ultra-premium "Obsidian Neon Glass" UI inspired by Linear, Stripe, and Vercel.**

---

## 🌟 Key Engineering Highlights

* 🛡️ **Clean Architecture & Repository Pattern**: Clean decoupling of controller routing from domain business logic through interface contracts (`app/Repositories/Contracts/`) and Eloquent implementations.
* 🔒 **Role-Based Access Control (RBAC)**: Laravel Sanctum bearer token authentication with role-aware route guards segregating **Admin** (master data CRUD, user management, bulk operations) and **Staff** (stock intake, dispatch, inventory lookup).
* ⚡ **Pessimistic Locking & Overdraw Stock Guard**: Outbound dispatches utilize database transaction locks (`lockForUpdate()`) and real-time validation to prevent race conditions and overdrawing depleted inventory.
* 📊 **Executive Supply Chain Analytics**: Multi-series Recharts time-series analytics (14-day stock movement, 6-month In/Out comparison, and Category distribution donut charts).
* 📑 **Audit Trail & Multi-Format Exports**: Immutable audit ledger recording every delta mutation with automatic stock diffs, exportable directly to **Excel/CSV** and formatted **PDF Reports** (via jsPDF & autoTable).
* 🎨 **Obsidian Neon Glass UI Design System**: Dark mode aesthetic (`#090D16`), frosted glass containers (`backdrop-filter: blur(16px)`), Framer Motion spring physics modals, debounced keyboard navigation (`⌘K`), and pulsing status badges.

---

## 📂 Project Architecture

```
InventoryManagement/
├── backend/                             # Laravel 11 REST API
│   ├── app/
│   │   ├── Http/
│   │   │   ├── Controllers/Api/        # Auth, Dashboard, Product, Category, Supplier, Logistics, Transactions, Users
│   │   │   ├── Middleware/             # EnsureAdmin (RBAC)
│   │   │   ├── Requests/               # 12 Form Request Validations
│   │   │   └── Resources/              # Standardized JSON API Resources
│   │   ├── Models/                     # User, Category, Supplier, Product, IncomingGood, OutgoingGood, Transaction
│   │   ├── Providers/                  # RepositoryServiceProvider (IoC Container)
│   │   ├── Repositories/               # Contracts & Eloquent Implementations
│   │   ├── Services/                   # AuthService, DashboardService, InventoryService
│   │   └── Traits/                     # ApiResponse Trait
│   ├── database/
│   │   ├── factories/                  # Model Factories for automated testing and seeding
│   │   ├── migrations/                 # 7 Relational Schemas + Foreign Keys + Compound Indexes
│   │   └── seeders/                    # Realistic tech catalog seeder
│   ├── routes/api.php                  # 40 Clean REST Endpoints
│   └── tests/Feature/                  # Automated PHPUnit / Pest Test Suite (100% Passing)
│
├── frontend/                            # React 19 + Vite SPA
│   ├── src/
│   │   ├── api/                        # Axios instance & Interceptors (Token Injection & 401 Expiry)
│   │   ├── components/
│   │   │   ├── layout/                 # Sidebar (Collapsible), Navbar (Alerts Popover), DashboardLayout
│   │   │   └── ui/                     # Button, Input, Select, SearchInput, DataTable, Modal, StatCard, Toast, Skeletons
│   │   ├── context/                    # AuthContext (Sanctum Token Persistence), ToastContext
│   │   ├── hooks/                      # useAuth, useToast, useDebounce
│   │   ├── pages/                      # 11 Production Pages (Dashboard, Products, In/Out, Ledger, Users, Settings...)
│   │   └── utils/                      # Currency/Date formatters, jsPDF Exporter
│   └── vercel.json                     # Vercel SPA Rewrite Configuration
│
├── docker-compose.yml                  # Unified Multi-Container Orchestration
└── Inventio_Inventory_API.postman_collection.json # 1-Click Postman Collection
```

---

## 🗄️ Relational Database Schema & ERD

```mermaid
erDiagram
    USERS ||--o{ INCOMING_GOODS : "logs"
    USERS ||--o{ OUTGOING_GOODS : "dispatches"
    USERS ||--o{ TRANSACTIONS : "records"
    
    CATEGORIES ||--o{ PRODUCTS : "categorizes"
    SUPPLIERS ||--o{ PRODUCTS : "supplies"
    SUPPLIERS ||--o{ INCOMING_GOODS : "delivers"
    
    PRODUCTS ||--o{ INCOMING_GOODS : "receives"
    PRODUCTS ||--o{ OUTGOING_GOODS : "issues"
    PRODUCTS ||--o{ TRANSACTIONS : "mutates"
```

---

## 🚀 Quickstart & Local Installation

### Prerequisites
* **PHP >= 8.2** with `pdo_mysql`, `mbstring`, `bcmath`, `curl`
* **Composer >= 2.x**
* **Node.js >= 18.x** & **npm**
* **MySQL >= 8.0** (e.g. via Laragon, XAMPP, or Docker)

---

### Step 1: Backend Setup (Laravel API)

```bash
# Navigate to backend directory
cd backend

# Install PHP dependencies
composer install

# Configure environment
cp .env.example .env

# Set your MySQL credentials in .env
# DB_CONNECTION=mysql
# DB_HOST=127.0.0.1
# DB_PORT=3306
# DB_DATABASE=inventory_management
# DB_USERNAME=root
# DB_PASSWORD=

# Generate Application Key
php artisan key:generate

# Run Migrations and Populate Demo Catalog
php artisan migrate:fresh --seed

# Start Laravel Backend Server
php artisan serve --port=8000
```
> Backend API will be active at: **`http://127.0.0.1:8000/api`**

---

### Step 2: Frontend Setup (React Vite)

```bash
# Open a new terminal and navigate to frontend
cd frontend

# Install dependencies
npm install

# Start Vite Development Server
npm run dev
```
> Web Dashboard will open at: **`http://127.0.0.1:5173`**

---

## 🔑 Demo Account Credentials

Use the one-click demo login buttons on the login screen or enter manually:

| Role | Email | Password | Permissions Scope |
| :--- | :--- | :--- | :--- |
| **Administrator** | `admin@inventio.com` | `password123` | Full Access: Product Catalog, Master Categories/Suppliers, In/Out Operations, User Management, Reports |
| **Warehouse Staff** | `staff@inventio.com` | `password123` | Scoped Access: Dashboard View, Inventory Lookup, Stock In (Receive), Stock Out (Dispatch) |

---

## 📡 REST API Reference

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/login` | Authenticate & issue Sanctum Bearer Token | Public |
| `POST` | `/api/auth/logout` | Revoke current access token | Yes |
| `GET` | `/api/auth/me` | Fetch authenticated user profile | Yes |
| `GET` | `/api/dashboard/stats` | Aggregate KPI statistics | Yes |
| `GET` | `/api/dashboard/charts` | Multi-series Recharts datasets | Yes |
| `GET` | `/api/dashboard/recent-activity` | Live transaction feed | Yes |
| `GET` | `/api/products` | Paginated product listing with filters | Yes |
| `POST` | `/api/products` | Create new SKU | Admin |
| `PUT` | `/api/products/{id}` | Update product details | Admin |
| `DELETE`| `/api/products/{id}` | Delete product | Admin |
| `POST` | `/api/products/bulk-delete` | Bulk delete selected SKUs | Admin |
| `GET` | `/api/incoming-goods` | Inbound shipments ledger | Yes |
| `POST` | `/api/incoming-goods` | Receive stock (atomic increment + audit log) | Yes |
| `GET` | `/api/outgoing-goods` | Outbound dispatches ledger | Yes |
| `POST` | `/api/outgoing-goods` | Dispatch stock (atomic decrement + stock guard) | Yes |
| `GET` | `/api/transactions` | Full audit ledger with date filters | Yes |
| `GET` | `/api/transactions/export/csv` | Export transactions as CSV spreadsheet | Yes |
| `GET` | `/api/categories` | List categories | Yes |
| `POST` | `/api/categories` | Create category | Admin |
| `GET` | `/api/suppliers` | List suppliers | Yes |
| `POST` | `/api/suppliers` | Create supplier | Admin |
| `GET` | `/api/users` | List users | Admin |
| `POST` | `/api/users` | Create staff/admin account | Admin |

> 💡 **Postman Testing**: Import the bundled [`Inventio_Inventory_API.postman_collection.json`](./Inventio_Inventory_API.postman_collection.json) to immediately test all endpoints with automated token persistence!

---

## 🧪 Automated Testing

Execute the automated backend test suite:
```bash
cd backend
php artisan test
```
* **9 Feature Tests & 50 Assertions** covering Authentication, Stock In/Out Atomicity, Pessimistic Overdraw Guards, Filter Queries, and RBAC Protections.

---

## 🚢 Production Deployment

### Frontend (Vercel)
1. Push this repository to GitHub.
2. Import project into Vercel and select root directory as `frontend`.
3. Set Environment Variable: `VITE_API_URL=https://your-backend-domain.com/api`.
4. Deploy! The included `frontend/vercel.json` automatically handles SPA routing.

### Backend (Render / Railway / Docker)
* **Render**: Use the included `backend/render.yaml` Blueprint to automatically provision a MySQL 8 database and Dockerized Laravel API service.
* **Docker Compose**: Run `docker-compose up --build` for unified container deployment.

---

## 👨‍💻 Developer Portfolio

Crafted with passion for clean software design, robust backend engineering, and modern frontend user experiences.
