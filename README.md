# next_ecommerce — AVORA E-Commerce Platform

A full-stack e-commerce application (**AVORA**) built with **Next.js App Router**, **TypeScript**, **Tailwind CSS**, **MongoDB / Mongoose**, **Zustand**, **Zod**, **React Hook Form**, **bcryptjs**, and **jose** (HTTP-only JWT sessions).

The Next.js application is located in [`ecommerce/`](./ecommerce).

---

## Tech Stack

- **Framework:** Next.js `16.4.6` (App Router, Turbopack, Cache Components)
- **UI:** React `19.3.0`, Tailwind CSS `4.3.3`
- **Database:** MongoDB with Mongoose `^9.13.2`
- **Validation & Forms:** Zod `^4.6.7`, React Hook Form `^7.92.0`
- **State Management:** Zustand `^5.1.0` (persisted cart, wishlist, and auth state)
- **Authentication:** `bcryptjs` password hashing + `jose` (`HS256`) signed HTTP-only cookies

---

## Getting Started

### 1. Navigate to the app & install dependencies

```bash
cd ecommerce
npm install
```

### 2. Configure environment variables

Copy `ecommerce/.env.example` to `ecommerce/.env.local` and configure:

```env
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_signing_secret
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_APP_NAME=AVORA

# Optional admin provisioning (`npm run seed:admin`)
ADMIN_NAME=AVORA Admin
ADMIN_EMAIL=
ADMIN_PASSWORD=

# Optional SMTP settings for password reset emails
# SMTP_HOST=
# SMTP_PORT=587
# SMTP_USER=
# SMTP_PASS=
# EMAIL_FROM=
```

### 3. Seed the database

Seed sample AVORA products, categories, and development test accounts:

```bash
npm run seed
```

To provision or update an admin account using `ADMIN_EMAIL` and `ADMIN_PASSWORD` from your environment:

```bash
npm run seed:admin
```

### 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Scripts (run inside `ecommerce/`)

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Build the production application |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint |
| `npm run seed` | Seed products, categories, and sample accounts |
| `npm run seed:admin` | Provision an admin account from env variables |
| `npx tsc --noEmit` | Run TypeScript type checking |
| `npx tsx src/lib/__tests__/core.test.ts` | Run core unit tests |

---

## Key Routes

### Storefront
- `/` — Editorial homepage (Hero, Categories, Featured Products, New Arrivals, Best Sellers)
- `/products` — Filterable & sortable product catalog with search and pagination
- `/products/[id]` — Product details, image gallery, variants, specifications, reviews, and related products
- `/categories`, `/categories/[slug]`, `/categories/[slug]/[subCategory]` — Category & subcategory browsing
- `/cart`, `/wishlist`, `/checkout` — Shopping bag, saved wishlist, and Cash on Delivery (COD) checkout
- `/about`, `/contact`, `/privacy`, `/shipping`, `/terms` — Store information and legal pages

### Authentication & Account
- `/login` — Role-aware login interface (Customer Login / Admin Login, verified server-side)
- `/register` — Customer registration (always assigns `USER` role)
- `/forgot-password`, `/reset-password` — Password recovery flow
- `/account`, `/account/profile`, `/account/orders`, `/account/wishlist`, `/orders`, `/orders/[id]` — Protected customer account, address book, and order tracking

### Admin Dashboard (`ADMIN` role required)
- `/admin` — Live store statistics, revenue, low-stock alerts, and recent orders
- `/admin/products`, `/admin/products/new`, `/admin/products/[id]/edit` — Product & category management
- `/admin/orders`, `/admin/orders/[id]` — Order fulfillment and validated status transitions
- `/admin/users` — Customer management and block/unblock controls
- `/admin/reviews` — Product review moderation
