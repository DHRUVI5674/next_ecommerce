# AVORA — Premium E-Commerce Storefront

AVORA is a full-stack, production-style e-commerce application built with the
Next.js App Router, TypeScript, Tailwind CSS, MongoDB and Mongoose. It ships a
premium storefront, customer accounts, a Cash-on-Delivery checkout, order and
returns management, product reviews, and a dedicated admin dashboard with
revenue analytics.

> **Payment model:** Cash on Delivery (COD) only. No external payment gateway is
> integrated by design.

---

## Table of Contents

1. [Overview](#overview)
2. [Features](#features)
3. [Tech Stack](#tech-stack)
4. [Project Structure](#project-structure)
5. [Installation](#installation)
6. [Environment Variables](#environment-variables)
7. [Database Setup](#database-setup)
8. [Seed Instructions](#seed-instructions)
9. [Admin & Test Accounts](#admin--test-accounts)
10. [Order Workflow](#order-workflow)
11. [Revenue Calculation Rules](#revenue-calculation-rules)
12. [API Reference](#api-reference)
13. [Rendering & Caching](#rendering--caching)
14. [Deployment](#deployment)

---

## Overview

AVORA delivers an end-to-end shopping experience:

- A guest can browse the catalog, search, filter and add items to a local cart.
- On login the guest cart is **merged** into the persistent database cart.
- Logged-in customers place COD orders, track order status, cancel eligible
  orders, request returns within 7 days, and review delivered purchases.
- Admins manage products, orders, and monitor revenue through an aggregated
  dashboard.

All product data is served from **MongoDB** through a shared service layer — no
product is hardcoded into the frontend.

---

## Features

### Storefront

- Premium hero, featured categories, featured products, new arrivals, best
  sellers, promotional banners, collections, testimonials, newsletter and footer.
- Product listing with server-side **search**, **sorting** (newest, price,
  rating, best-selling), and **filters** for category, subcategory, brand, price
  range and minimum rating — all applied at the database query level.
- Pagination, active-filter chips, "clear all filters" and loading/empty/error
  states.
- Product detail page with image gallery, description, brand/category, price &
  discount, variants, quantity selector, stock indicator, wishlist, add to cart,
  reviews and related products.
- Product cards show image, name, brand, price, original price, discount %,
  rating + review count, stock status, wishlist toggle and add-to-cart.
- Graceful image fallbacks for broken image URLs.
- Out-of-stock products are clearly marked and cannot be added to the cart.

### Authentication & Roles

- Email + password registration and login (bcrypt hashing, cost 12).
- Two roles: **USER** and **ADMIN**, resolved **only** from the database.
- httpOnly, signed session cookie (JWT via `jose`).
- Protected routes for account, checkout, orders and admin.
- Callback redirects (`?next=`) restore the intended destination after login.
- Role selection is **never** exposed to the client for self-granting admin.

### Cart & Wishlist

- Zustand + `persist` store (`avora-cart`, `avora-wishlist`).
- Add / remove / increase / decrease / update quantity / clear.
- Duplicate line items prevented per product **and** variant.
- Quantity clamped between 1 and available stock.
- Guest cart lives in `localStorage` and survives refresh.
- On login the guest cart merges into the database cart; the database is the
  source of truth for logged-in users.
- On logout the local cart is cleared while the database cart is preserved.

### Checkout & Orders

- Checkout form built with React Hook Form + Zod (full name, phone, address,
  city, state, pincode).
- Server-side recalculation of every price and total — submitted totals are never
  trusted.
- Order is created with `PENDING` status, item snapshots and shipping address.
- Stock is decremented; the database cart and local cart are cleared; the user is
  redirected to the success page.
- Order status workflow with validated transitions and a full status history.
- Users can only access their own orders.

### Reviews

- 1–5 star rating with comment.
- Verified-purchase badge (requires a `DELIVERED` order containing the product).
- One review per user per product.
- Product rating and review count recalculated after every review mutation.

### Admin Panel

- Dashboard KPIs for orders, revenue, catalog and customers.
- Revenue ledger with a 14-day revenue chart and category performance.
- Order statistics chart.
- Product management: list, search, filter, paginate, create, edit, delete,
  images, variants, stock, activate/deactivate.
- Order management: default-pending view, search, status filter, pagination,
  detail view, allowed-transition buttons with confirmation dialogs and required
  reasons for rejection/cancellation/return.
- Review moderation and user management.

---

## Tech Stack

| Layer          | Technology                                          |
| -------------- | --------------------------------------------------- |
| Framework      | Next.js 16 (App Router, Turbopack)                  |
| Language       | TypeScript                                          |
| Styling        | Tailwind CSS v4                                     |
| Database       | MongoDB                                             |
| ODM            | Mongoose 9                                          |
| Auth           | Custom JWT sessions (`jose`) + httpOnly cookies     |
| Password hash  | bcryptjs                                            |
| State          | Zustand 5 with `persist` middleware                 |
| Forms          | React Hook Form 7 + Zod 4 (`@hookform/resolvers`)   |
| Data mutation  | Next.js Server Actions & Route Handlers             |
| Deployment     | Vercel-compatible                                   |

> No Pages Router, Redux Toolkit, TanStack Query, Prisma or external payment
> gateway is used.

---

## Project Structure

```
ecommerce/
├── src/
│   ├── app/
│   │   ├── (store)/          # Public storefront (home, products, categories…)
│   │   ├── (auth)/           # login, register, forgot/reset password
│   │   ├── (account)/        # account, orders, wishlist, checkout
│   │   ├── admin/            # admin dashboard, products, orders, users, reviews
│   │   └── api/              # Route Handlers (products, cart, orders, admin…)
│   ├── components/           # Shared UI (cards, forms, navbar, admin widgets)
│   ├── lib/
│   │   ├── services/         # product / order / cart / review / stats / revenue
│   │   ├── validations/      # Zod schemas
│   │   ├── auth.ts           # session, hashing, guards
│   │   ├── db.ts             # cached Mongoose connection
│   │   └── order-status.ts   # status transition rules
│   ├── models/               # User, Product, Category, Cart, Order, Review, RevenueEntry
│   └── scripts/              # seed.ts, seed-data.ts
├── .env.local                # local environment (not committed)
└── next.config.ts
```

---

## Installation

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables (see below)
#    Create .env.local in the project root

# 3. Seed the database
npm run seed

# 4. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Environment Variables

Create a `.env.local` file in the project root:

```env
# MongoDB connection string
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>/<db>

# Server-only session signing secret (use a long random value in production)
JWT_SECRET=replace_with_a_long_random_secret

# Public storefront name (safe to expose)
NEXT_PUBLIC_APP_NAME=AVORA

# Optional: seed overrides
# SEED_ADMIN_EMAIL=admin@avora.com
# SEED_ADMIN_PASSWORD=Admin@12345
# SEED_CUSTOMER_EMAIL=customer@avora.com
# SEED_CUSTOMER_PASSWORD=Customer@12345
```

> **Never** place secrets in `NEXT_PUBLIC_*` variables — those are inlined into
> the client bundle. Only `NEXT_PUBLIC_APP_NAME` is public here.

---

## Database Setup

1. Create a MongoDB cluster (Atlas or local).
2. Copy the connection string into `MONGODB_URI`.
3. Whitelist your IP (for Atlas) and ensure the database user has read/write
   access.
4. The connection is cached and reused across hot reloads via
   `src/lib/db.ts`.

### Models

| Model          | Purpose                                                       |
| -------------- | ------------------------------------------------------------- |
| `User`         | name, email, password, image, role (`USER`/`ADMIN`)           |
| `Product`      | name, description, price, stock, category, subCategory, brand, images, variants, rating, numReviews, isActive |
| `Category`     | name, slug, subCategories, isActive                           |
| `Cart`         | user, items [{ product, variant, quantity }]                  |
| `Order`        | orderNumber, user, items, shippingAddress, subtotal, shippingFee, total, paymentMethod, status, statusHistory, deliveredAt |
| `Review`       | product, user, rating, comment                                |
| `RevenueEntry` | order, type (`SALE`/`REFUND`), amount, createdAt              |

All models use Mongoose timestamps, indexes, references, unique constraints and
model recompilation guards (`models.X || model(...)`).

---

## Seed Instructions

```bash
npm run seed
```

The seed script (`src/scripts/seed.ts`):

- Loads `.env.local` via `@next/env`.
- Upserts **14 products** across 4 categories (Electronics, Home Appliances,
  Fashion, Books) using an idempotent `bulkWrite` keyed on `slug` — re-running
  **never** creates duplicates.
- Syncs categories from the product dataset.
- Creates (or repairs) the **admin** and **customer** accounts.

---

## Admin & Test Accounts

Created by `npm run seed` (override via the `SEED_*` env vars):

| Role     | Email                  | Password         |
| -------- | ---------------------- | ---------------- |
| ADMIN    | admin@avora.com        | Admin@12345      |
| CUSTOMER | customer@avora.com     | Customer@12345   |

- Admin access is determined **exclusively** by the `role` field stored in the
  database. Logging in with the admin account unlocks `/admin`.
- The seed promotes an existing user to `ADMIN` if their role differs, and
  backfills a password only when one is missing — it never overwrites an
  existing password.

---

## Order Workflow

Statuses:

`PENDING · CONFIRMED · PROCESSING · SHIPPED · DELIVERED · CANCELLED · REJECTED ·
RETURN_REQUESTED · RETURNED · RETURN_REJECTED`

Allowed transitions (enforced server-side):

| From              | To                | Actor        |
| ----------------- | ----------------- | ------------ |
| PENDING           | CONFIRMED         | Admin        |
| PENDING           | REJECTED          | Admin        |
| PENDING           | CANCELLED         | User / Admin |
| CONFIRMED         | SHIPPED           | Admin        |
| CONFIRMED         | REJECTED          | Admin        |
| CONFIRMED         | CANCELLED         | User / Admin |
| SHIPPED           | DELIVERED         | Admin        |
| DELIVERED         | RETURN_REQUESTED  | User (≤ 7 days) |
| RETURN_REQUESTED  | RETURNED          | Admin        |
| RETURN_REQUESTED  | RETURN_REJECTED   | Admin        |

Additional rules:

- Invalid transitions are rejected on the server.
- Every change appends a history entry: status, changed by, actor role, reason
  and timestamp.
- Stock (and `soldCount`) is restored when an order becomes `CANCELLED`,
  `REJECTED` or `RETURNED`.
- `deliveredAt` is stamped on `DELIVERED` (and COD orders become `PAID`).
- Users can only access and mutate their own orders.

---

## Revenue Calculation Rules

Revenue is tracked through a dedicated **`RevenueEntry`** ledger rather than
being derived from live order totals, so historical figures stay stable.

- `DELIVERED` → a `SALE` entry with a **positive** amount (order total).
- `RETURNED` → a `REFUND` entry with a **negative** amount (order total).
- All other statuses do **not** count toward revenue.

Entries are written with an upsert on the unique `(order, type)` index, so
re-saving an order never creates duplicate revenue entries.

Dashboard revenue periods:

- Today, Yesterday, This Week, Last Week, This Month, Total.
- Week boundaries and date ranges are computed consistently and aggregated in
  MongoDB (no full-collection scans in application memory).

---

## API Reference

### Products

| Method | Endpoint                    | Auth  | Description                       |
| ------ | --------------------------- | ----- | --------------------------------- |
| GET    | `/api/products`             | —     | List with search/filter/sort/page |
| POST   | `/api/products`             | Admin | Create product                    |
| GET    | `/api/products/[id]`        | —     | Product detail                    |
| PUT/PATCH/DELETE | `/api/products/[id]` | Admin | Update / delete product      |
| GET    | `/api/products/[id]/reviews`| —     | Product reviews                   |

### Cart & Wishlist

| Method | Endpoint                | Auth | Description              |
| ------ | ----------------------- | ---- | ------------------------ |
| GET/PUT| `/api/cart`             | User | Read / replace cart      |
| POST   | `/api/cart/merge`       | User | Merge guest cart         |
| POST   | `/api/wishlist/merge`   | User | Merge guest wishlist     |

### Orders

| Method | Endpoint            | Auth        | Description                    |
| ------ | ------------------- | ----------- | ------------------------------ |
| GET    | `/api/orders`       | User        | Current user's orders          |
| POST   | `/api/orders`       | User        | Place a COD order              |
| GET    | `/api/orders/[id]`  | Owner/Admin | Order detail                   |
| PATCH  | `/api/orders/[id]`  | Owner/Admin | Status transition (validated)  |

### Admin

| Method | Endpoint                    | Description                          |
| ------ | --------------------------- | ------------------------------------ |
| GET    | `/api/admin/stats`          | Dashboard KPIs + revenue series      |
| GET    | `/api/admin/overview`       | Stats, revenue, low stock, top sellers |
| GET/POST | `/api/admin/products`     | List / create products               |
| GET/PATCH/DELETE | `/api/admin/products/[id]` | Detail / update / soft-delete |
| GET    | `/api/admin/orders`         | List orders                          |
| GET/PATCH | `/api/admin/orders/[id]` | Order detail / status transition     |
| GET    | `/api/admin/users`          | Customer list                        |
| GET    | `/api/admin/reviews`        | Review moderation                    |

Every mutation validates input with Zod, verifies authentication and
authorization on the server, returns structured `{ success, message }` results
with appropriate HTTP status codes, and never leaks internal errors or secrets.

---

## Rendering & Caching

| Area          | Strategy                                  |
| ------------- | ----------------------------------------- |
| Homepage      | Static / ISR                              |
| Products      | ISR (~60s) with server-side filters       |
| Product detail| SSG for known products + ISR              |
| Categories    | ISR                                       |
| About/Contact/Terms | Static                             |
| Cart          | Client-side (Zustand)                     |
| Checkout      | Dynamic                                   |
| Orders        | Dynamic (per-user)                        |
| Admin         | Dynamic, always fresh                     |

Mutations call `revalidatePath` / `revalidateTag` to refresh affected storefront
pages. Loading, error and not-found boundaries provide skeletons, retry and
empty states.

---

## Deployment

### Vercel

1. Push the repository to GitHub/GitLab/Bitbucket.
2. Import the project into Vercel.
3. Add the environment variables (`MONGODB_URI`, `JWT_SECRET`,
   `NEXT_PUBLIC_APP_NAME`) in the Vercel dashboard.
4. Build command: `npm run build` · Output: Next.js default.
5. Run `npm run seed` once locally (or via a one-off job) against the production
   database to create the admin account and catalog.

### Verify before deploying

```bash
npm run build   # must pass with zero TypeScript / build errors
npm run lint
```

---

## Screenshots

_Add storefront, product detail, checkout and admin dashboard screenshots here._

| Page                | Preview |
| ------------------- | ------- |
| Homepage            | _TODO_  |
| Product listing     | _TODO_  |
| Product detail      | _TODO_  |
| Checkout            | _TODO_  |
| Admin dashboard     | _TODO_  |

---

## License

Private project. All rights reserved.
