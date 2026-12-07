# Informasi Lengkap Proyek Nokoribite

**Nokoribite** (*#SaveOurFoods*) adalah platform *Marketplace Flash Sale Food Rescue H-1* berbasis **Self Pick-Up** yang menghubungkan gerai ritel/bakery/minimarket dengan konsumen untuk menyelamatkan makanan layak konsumsi mendekati tanggal kedaluwarsa (H-1) dengan diskon 50–70%.

---

## 1. Tech Stack & Dependensi Utama

Seluruh stack berikut terverifikasi pada `package.json`, `auth.config.ts`, `lib/db/index.ts`, dan konfigurasi proyek:

| Kategori | Teknologi | Versi / Detail |
| :--- | :--- | :--- |
| **Runtime & Package Manager** | Bun | `bun@1.3.14` |
| **Framework Frontend & Fullstack** | Next.js (App Router) | `16.3.6` |
| **UI Library** | React & React DOM | `19.2.8` |
| **Bahasa Pemrograman** | TypeScript | `^5` |
| **Styling & Design System** | Tailwind CSS + CSS Tokens | `^4` (`@tailwindcss/postcss`), `app/tokens.css`, `app/globals.css` |
| **Utilitas Styling & Ikon** | `class-variance-authority`, `clsx`, `tailwind-merge`, `lucide-react` | `lucide-react ^1.48.0` |
| **Animasi** | GSAP | `^3.15.1` |
| **Database** | PostgreSQL (`postgres` / `@neondatabase/serverless`) | `postgres ^3.4.9`, `@neondatabase/serverless ^1.1.0` |
| **ORM & Migrasi** | Drizzle ORM & Drizzle Kit | `drizzle-orm ^0.45.3`, `drizzle-kit ^0.31.11` |
| **Autentikasi & RBAC** | NextAuth.js v5 (`next-auth`) + `bcryptjs` | `^5.0.0-beta.32`, `bcryptjs ^3.0.3` |
| **Validasi Skema** | Zod | `^4.6.5` |
| **Payment Gateway** | Midtrans (Snap Token, Verify, Webhook) | `lib/midtrans.ts` & `app/api/payments/midtrans/*` |
| **Deployment & Object Storage** | Cloudflare Workers/Pages (`@opennextjs/cloudflare`) + Cloudflare R2 (`@aws-sdk/client-s3`) | `wrangler.jsonc`, `open-next.config.ts`, `lib/r2.ts` |
| **Linting** | ESLint | `^9` (`eslint-config-next 16.3.6`) |

---

## 2. Arsitektur Direktori Proyek

```text
nokoribite/
├── app/
│   ├── (public)/               # Halaman publik: Landing, Market, Showcase, Auth, Notifikasi
│   ├── (konsumen)/             # Portal Konsumen (/consumer/*)
│   ├── (dashboard-crew)/       # Portal Crew Store (/crew/*)
│   ├── (dashboard-admin)/      # Portal Admin Ritel (/admin/*)
│   ├── (dashboard-platform)/   # Portal Super Admin Platform (/platform/*)
│   ├── api/                    # Route Handlers (NextAuth & Midtrans Payment)
│   ├── fonts/                  # Satoshi-Variable & Inter-Variable
│   ├── tokens.css              # Design tokens (warna, tipografi, radius)
│   ├── globals.css             # Konfigurasi Tailwind v4 & @theme
│   └── layout.tsx              # Root layout
├── components/
│   ├── ui/                     # Komponen atomik (Badge, Button, Eyebrow)
│   ├── cards/                  # Komponen kartu (ProductCard, StepCard1-3, Showcase)
│   ├── auth/                   # AuthShell, GoogleIcon
│   └── ...                     # Navbar, MarketFilter, StatsSection, PatternMap, dll.
├── lib/
│   ├── actions/                # Server Actions (products, orders, crew, reviews, notifications)
│   ├── db/                     # Drizzle client, schema.ts (12 tabel), seed.ts
│   ├── validations/            # Skema validasi Zod
│   ├── cart-context.tsx        # State keranjang belanja multi-toko
│   ├── midtrans.ts             # Integrasi Midtrans
│   └── utils.ts                # Helper utilitas
├── drizzle/                    # File migrasi SQL Drizzle
├── docs/                       # Dokumentasi SRS, UAT, Business Process, Design Tokens, Info Proyek
├── public/assets/              # Aset gambar, ikon, peta, dan foto produk
├── auth.ts & auth.config.ts    # Konfigurasi NextAuth & Role-Based Route Guards
├── middleware.ts               # Proteksi route Next.js
├── WORKFLOW.md                 # SOP alur kerja Kirim Design -> Didevelop -> Showcase -> Sesuai? -> Terapkan
└── PROMPT.md                   # Aturan ringkas untuk developer & AI assistant
```

---

## 3. Sitemap Lengkap Aplikasi

### A. Route Publik (`app/(public)/`)
| Path URL | File | Deskripsi |
| :--- | :--- | :--- |
| `/` | `app/(public)/page.tsx` | Landing page utama (Hero, Stats, 4W1H, Safety, CTA, Footer) |
| `/market` | `app/(public)/market/page.tsx` | Katalog flash sale H-1 publik |
| `/showcase` | `app/(public)/showcase/page.tsx` | Component Showcase & Design System preview |
| `/auth/login` | `app/(public)/auth/login/page.tsx` | Halaman masuk (Login) |
| `/auth/register` | `app/(public)/auth/register/page.tsx` | Halaman daftar akun baru (Register) |
| `/auth/unauthorized` | `app/(public)/auth/unauthorized/page.tsx` | Halaman akses ditolak (Unauthorized role) |

### B. Portal Konsumen (`app/(konsumen)/`)
*Prinsip akses pada `auth.config.ts`: "Lihat dulu, login nanti. Jelajah dan isi keranjang tanpa daftar."*

| Path URL | File | Deskripsi |
| :--- | :--- | :--- |
| `/consumer/home` | `app/(konsumen)/consumer/home/page.tsx` | Beranda personal konsumen |
| `/consumer/market` | `app/(konsumen)/consumer/market/page.tsx` | Marketplace flash sale dengan filter |
| `/consumer/product/[id]` | `app/(konsumen)/consumer/product/[id]/page.tsx` | Product Detail Page (PDP) H-1, 5 foto QC, lokasi toko |
| `/consumer/cart` | `app/(konsumen)/consumer/cart/page.tsx` | Keranjang belanja multi-toko & collision alert jadwal |
| `/consumer/checkout` | `app/(konsumen)/consumer/checkout/page.tsx` | Checkout & pemilihan metode bayar (Non-tunai / Tunai saat ambil) |
| `/consumer/orders` | `app/(konsumen)/consumer/orders/page.tsx` | Riwayat pesanan (4 tab status) |
| `/consumer/orders/[id]` | `app/(konsumen)/consumer/orders/[id]/page.tsx` | Tiket Digital Self Pick-Up (Dynamic QR & kode 6-digit) |
| `/consumer/education` | `app/(konsumen)/consumer/education/page.tsx` | Hub edukasi & kalkulator dampak lingkungan |
| `/consumer/profile` | `app/(konsumen)/consumer/profile/page.tsx` | Profil konsumen & preferensi alergi/diet |

### C. Portal Crew Store (`app/(dashboard-crew)/`)
*Akses: `CREW_STORE`, `ADMIN_RITEL`, `SUPER_ADMIN_PLATFORM`*

| Path URL | File | Deskripsi |
| :--- | :--- | :--- |
| `/crew/dashboard` | `app/(dashboard-crew)/crew/dashboard/page.tsx` | Dashboard shift, countdown cut-off 21.00 WIB, form input batch H-1 & 5 foto QC |
| `/crew/scanner` | `app/(dashboard-crew)/crew/scanner/page.tsx` | Scanner QR handover & input manual kode 6-digit di kasir |
| `/crew/waste-log` | `app/(dashboard-crew)/crew/waste-log/page.tsx` | Log berita acara write-off waste H-0 pasca cut-off |

### D. Portal Admin Ritel (`app/(dashboard-admin)/`)
*Akses: `ADMIN_RITEL`, `SUPER_ADMIN_PLATFORM`*

| Path URL | File | Deskripsi |
| :--- | :--- | :--- |
| `/admin/overview` | `app/(dashboard-admin)/admin/overview/page.tsx` | Executive dashboard, loss recovery, ESG impact, manajemen cabang & rekonsiliasi |

### E. Portal Super Admin Platform (`app/(dashboard-platform)/`)
*Akses: `SUPER_ADMIN_PLATFORM`*

| Path URL | File | Deskripsi |
| :--- | :--- | :--- |
| `/platform/overview` | `app/(dashboard-platform)/platform/overview/page.tsx` | Global GMV, platform take-rate, audit keamanan QR & resolusi sengketa |

### F. API Routes (`app/api/`)
| Endpoint | File | Deskripsi |
| :--- | :--- | :--- |
| `/api/auth/[...nextauth]` | `app/api/auth/[...nextauth]/route.ts` | Handler autentikasi NextAuth.js |
| `/api/auth/register` | `app/api/auth/register/route.ts` | Endpoint registrasi akun konsumen |
| `/api/payments/midtrans/token` | `app/api/payments/midtrans/token/route.ts` | Pembuatan Snap Token pembayaran Midtrans |
| `/api/payments/midtrans/verify` | `app/api/payments/midtrans/verify/route.ts` | Verifikasi status pembayaran Midtrans |
| `/api/payments/midtrans/webhook` | `app/api/payments/midtrans/webhook/route.ts` | Webhook notifikasi transaksi Midtrans |
| `/api/upload` | `app/api/upload/route.ts` | Upload gambar QC/produk ke Cloudflare R2 |

---

## 4. User Flow per Role

### A. User Flow Konsumen (Food Rescuer)
```mermaid
flowchart TD
    A["Buka / atau /market"] --> B["Filter Produk H-1 per Kategori/Toko"]
    B --> C["Buka PDP /consumer/product/[id]\n(Cek 5 Foto QC, Expire H-1, Jam Pick-Up)"]
    C --> D["Tambah ke Keranjang (/consumer/cart)"]
    D --> E{"Cek Jadwal Multi-Toko"}
    E -- "Jarak Berjauhan" --> F["Tampil Collision Alert\n(Peringatan Waktu Tempuh)"]
    E -- "Aman" --> G["Lanjut Checkout (/consumer/checkout)"]
    F --> G
    G --> H{"Belum Login?"}
    H -- "Ya" --> I["Login / Register (/auth/login)"]
    H -- "Sudah" --> J["Pilih Metode Bayar\n(Non-Tunai Midtrans / Tunai di Kasir)"]
    I --> J
    J --> K["Terbit Tiket Digital (/consumer/orders/[id])\n(Dynamic QR + Kode 6-Digit)"]
    K --> L["Ambil Pesanan di Gerai sebelum Cut-Off"]
    L --> M["Status PICKED_UP -> Beri Ulasan 1-5 Bintang"]
```

### B. User Flow Crew Store (Staf Kasir & Sortir)
```mermaid
flowchart LR
    C1["Login Portal Crew\n(/crew/dashboard)"] --> C2["Sortir Produk H-1\n& Upload 5 Foto QC"]
    C2 --> C3["Terbitkan Batch Flash Sale\n(Diskon 50-70%)"]
    C3 --> C4["Konsumen Datang\nMembawa Tiket QR"]
    C4 --> C5["Scan QR / Input Kode 6-Digit\n(/crew/scanner)"]
    C5 --> C6["Serah Terima Sukses\n(Status PICKED_UP)"]
    C3 --> C7["Jika Lewat Cut-Off 21.00 WIB\n& Tidak Terambil"]
    C7 --> C8["Catat Berita Acara Write-Off\n(/crew/waste-log)"]
```

### C. User Flow Admin Ritel & Super Admin Platform
```mermaid
flowchart LR
    A1["Admin Ritel (/admin/overview)"] --> A2["Pantau Loss Recovery & ESG Impact"]
    A2 --> A3["Cek Cabang & Jam Cut-Off 21.00 WIB"]
    A3 --> A4["Rekonsiliasi Finansial & Settlement"]

    S1["Super Admin (/platform/overview)"] --> S2["Pantau GMV Nasional & Take-Rate"]
    S2 --> S3["Audit Log Keamanan QR & Fraud Alert"]
    S3 --> S4["Moderasi Ulasan & Resolusi Sengketa"]
```

---

## 5. Skema Database (PostgreSQL + Drizzle ORM)

Berdasarkan `lib/db/schema.ts`, terdapat **12 tabel** utama:
1. `users` — Data akun pengguna (`KONSUMEN`, `CREW_STORE`, `ADMIN_RITEL`, `SUPER_ADMIN_PLATFORM`), preferensi alergi, dan nomor telepon.
2. `stores` — Data gerai mitra ritel, koordinat GPS, dan jam operasional/cut-off.
3. `categories` — Kategori produk makanan H-1.
4. `master_products` — Katalog master SKU produk gerai.
5. `flash_sale_items` — Batch listing flash sale H-1 aktif (harga normal, harga diskon, stok, 5 foto QC, waktu cut-off).
6. `orders` — Header pesanan konsumen dan status transaksi/pengambilan.
7. `order_items` — Rincian item per pesanan.
8. `payments` — Rekaman pembayaran Midtrans / Tunai kasir.
9. `pickup_tokens` — Token QR dinamis dan kode alfanumerik 6-digit untuk validasi serah terima.
10. `audit_logs` — Log audit keamanan transaksi, validasi QR, dan aktivitas kritis.
11. `reviews` — Ulasan dan rating bintang (1–5) pasca pengambilan pesanan.
12. `notifications` — Notifikasi status pesanan, pengingat cut-off, dan info sistem.

---

## 6. Workflow Pengembangan Aktif

Setiap perubahan UI/fitur mengikuti loop pada [WORKFLOW.md](file:///root/perkuliahan/semester_5/nokoribite/WORKFLOW.md):
**`Kirim Design -> Didevelop -> Showcase -> Sesuai? -> Terapkan`**

---

## 7. Daftar Perintah Penting (Cheat Sheet)

### A. Pengembangan & Build
| Perintah | Deskripsi |
| :--- | :--- |
| `bun run dev` | Menjalankan server pengembangan Next.js (`http://localhost:3000`) |
| `bun run build` | Build produksi Next.js & pengecekan TypeScript |
| `bun run start` | Menjalankan server produksi lokal (lebih cepat untuk testing) |
| `bun run lint` | Menjalankan ESLint untuk pengecekan kualitas kode |

### B. Database PostgreSQL & Drizzle ORM (Ubuntu / WSL)
| Perintah | Deskripsi |
| :--- | :--- |
| `sudo service postgresql start` | Menyalakan layanan PostgreSQL lokal di Ubuntu/WSL |
| `pg_isready` | Mengecek apakah PostgreSQL siap menerima koneksi (`5432`) |
| `bun run db:generate` | Generate file migrasi SQL Drizzle dari `lib/db/schema.ts` |
| `bunx drizzle-kit push --force` | Menerapkan skema tabel Drizzle langsung ke database |
| `bun run db:seed` | Mengisi data awal (users, stores, categories, products, flash sale) |

### C. Testing di HP (Cloudflare Tunnel)
| Perintah | Deskripsi |
| :--- | :--- |
| `cloudflared tunnel --url http://localhost:3000` | Membuka URL HTTPS sementara (`trycloudflare.com`) agar aplikasi lokal bisa diuji langsung di browser HP (mendukung GPS & kamera) |

### D. Preview & Deployment Cloudflare (OpenNext + Wrangler)
| Perintah | Deskripsi |
| :--- | :--- |
| `bunx wrangler login` | Login ke akun Cloudflare via CLI Wrangler |
| `bun run preview` | Build & uji aplikasi secara lokal di emulator runtime Cloudflare Workers |
| `bun run deploy` | Build & deploy aplikasi ke Cloudflare Workers/Pages |
| `bun run cf-typegen` | Generate tipe TypeScript `CloudflareEnv` dari `wrangler.jsonc` |
