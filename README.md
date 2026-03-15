# PremiumStore Frontend

Frontend untuk platform penjualan akun premium berbasis **Astro 5 + SolidJS + Tailwind CSS**.

---

## Struktur Folder

```
premiumstore/
├── src/
│   ├── pages/
│   │   ├── index.astro          # Landing page
│   │   ├── checkout.astro       # Halaman checkout
│   │   ├── order-status.astro   # Cek status order
│   │   └── admin/
│   │       ├── index.astro      # Dashboard overview
│   │       ├── login.astro      # Login admin
│   │       ├── products.astro   # Kelola produk
│   │       ├── orders.astro     # Kelola orders
│   │       ├── orders/[id].astro  # Detail order
│   │       ├── accounts.astro   # Kelola akun premium
│   │       ├── payments.astro   # Histori pembayaran
│   │       └── email-logs.astro # Log pengiriman email
│   ├── layouts/
│   │   ├── PublicLayout.astro   # Layout landing page
│   │   └── AdminLayout.astro    # Layout admin
│   ├── islands/                 # SolidJS island components
│   │   ├── Navbar.tsx
│   │   ├── ProductsSection.tsx
│   │   ├── CheckoutForm.tsx
│   │   ├── OrderStatus.tsx
│   │   ├── FAQ.tsx
│   │   ├── Testimonials.tsx
│   │   ├── AdminLogin.tsx
│   │   ├── AdminSidebar.tsx
│   │   ├── AdminDashboard.tsx
│   │   ├── AdminOrders.tsx
│   │   ├── AdminOrderDetail.tsx
│   │   ├── AdminProducts.tsx
│   │   ├── AdminAccounts.tsx
│   │   └── AdminEmailLogs.tsx
│   ├── config/
│   │   └── env.ts               # Env config terpusat
│   ├── services/
│   │   ├── index.ts             # Service exports
│   │   ├── http/
│   │   │   └── api-client.ts    # Reusable API client + error handling
│   │   ├── auth/
│   │   │   ├── auth.service.ts
│   │   │   └── auth.storage.ts
│   │   ├── products/
│   │   │   └── products.service.ts
│   │   ├── orders/
│   │   │   └── orders.service.ts
│   │   ├── payments/
│   │   │   └── payments.service.ts
│   │   ├── api.ts               # Backward compatibility layer (legacy)
│   │   └── mappers.ts
│   ├── stores/
│   │   └── index.ts             # SolidJS reactive stores
│   ├── types/
│   │   └── index.ts             # TypeScript types
│   ├── utils/
│   │   └── index.ts             # Utility functions
│   └── styles/
│       └── global.css           # Global styles + Tailwind
└── public/
    └── favicon.svg
```

---

## Instalasi & Setup

### 1. Copy atau extract project

```bash
cd premiumstore
```

### 2. Install dependencies

```bash
npm install
```

### 3. Buat file .env

```bash
cp .env.example .env
```

Edit `.env`:
```
PUBLIC_API_BASE_URL=http://localhost:3000/api
PUBLIC_APP_NAME=PremiumStore
```

### 4. Jalankan dev server

```bash
npm run dev
```

Buka http://localhost:4321

### 5. Build untuk production

```bash
npm run build
npm run preview
```

---

## Demo Credentials

**Admin Login:** admin@example.com / admin123

---

## Halaman Utama

| Halaman | URL |
|---|---|
| Landing Page | / |
| Checkout | /checkout |
| Cek Status Order | /order-status |
| Admin Login | /admin/login |
| Admin Dashboard | /admin |
| Admin Produk | /admin/products |
| Admin Orders | /admin/orders |
| Admin Akun Premium | /admin/accounts |
| Admin Pembayaran | /admin/payments |
| Admin Log Email | /admin/email-logs |

---

## Stack

- **Astro 5** - Framework + routing + SSG
- **SolidJS** - Reactive islands untuk UI interaktif
- **Tailwind CSS** - Utility-first styling
- **lucide-solid** - Icon library untuk SolidJS
- **TypeScript** - Type safety

---

## Fitur

- **Landing page** SEO-friendly dengan hero, produk, testimonial, FAQ, CTA
- **Navbar** floating capsule style, responsive, dengan dark mode toggle
- **Checkout** form dengan product selector, validasi, dan Midtrans integration
- **Order status** checker
- **Admin auth** dengan login + validasi `/admin/me` + route guard
- **Admin sidebar** collapsible, responsive mobile
- **Dashboard** overview dengan stats, charts, recent orders
- **CRUD Produk** dengan modal form
- **Manajemen Akun Premium** dengan add/delete
- **Orders table** dengan filter, search, pagination
- **Email logs** dengan status badges
- **Light/dark mode** dengan system preference detection
- **Service layer modular** untuk auth/products/orders/payments
- **Reusable API client** dengan central error handling
- **Animasi** scroll reveal, hover effects, transitions

---

## Endpoint Backend yang Dipakai

- Admin:
    - POST `/api/admin/login`
    - GET `/api/admin/me`
    - POST `/api/admin/products`
- Public:
    - GET `/api/public/products`
    - POST `/api/public/orders`
    - POST `/api/public/payments/create`

## Catatan

Set `PUBLIC_API_BASE_URL` di `.env` (contoh: `http://app-prem.test/api`). Komponen public dan admin utama sudah langsung memakai service layer baru.
