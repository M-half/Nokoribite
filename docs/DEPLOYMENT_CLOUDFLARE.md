# Panduan Deployment Nokoribite (Cloudflare Pages / Workers + Cloudflare R2)

Dokumen ini menjelaskan arsitektur, konfigurasi, dan langkah deployment aplikasi **Nokoribite** (Next.js 16 App Router) ke platform **Cloudflare** menggunakan **OpenNext (`@opennextjs/cloudflare`)** serta penyimpanan objek/gambar **Cloudflare R2** (S3-Compatible API + Public URL).

> **Catatan Teknis Next.js 16:** `@cloudflare/next-on-pages` bersifat legacy dan hanya mendukung Edge Runtime. Untuk Next.js 16 (Server Actions, NextAuth v5, Node.js `crypto`, Drizzle ORM), deployment resmi Cloudflare menggunakan **`@opennextjs/cloudflare` + `wrangler`** dengan flag `nodejs_compat`.

---

## 1. File Konfigurasi yang Tersedia

| File | Fungsi |
| :--- | :--- |
| [wrangler.jsonc](file:///root/perkuliahan/semester_5/nokoribite/wrangler.jsonc) | Konfigurasi Cloudflare Wrangler (entry `.open-next/worker.js`, `nodejs_compat`, assets `.open-next/assets`) |
| [open-next.config.ts](file:///root/perkuliahan/semester_5/nokoribite/open-next.config.ts) | Konfigurasi adapter `@opennextjs/cloudflare` |
| [next.config.ts](file:///root/perkuliahan/semester_5/nokoribite/next.config.ts) | `images.unoptimized: true` & `remotePatterns` untuk `*.r2.dev` / `*.r2.cloudflarestorage.com` |
| [lib/r2.ts](file:///root/perkuliahan/semester_5/nokoribite/lib/r2.ts) | S3-compatible client Cloudflare R2 (`uploadToR2`, `deleteFromR2`, `getR2PublicUrl`) |
| [app/api/upload/route.ts](file:///root/perkuliahan/semester_5/nokoribite/app/api/upload/route.ts) | API Route `POST /api/upload` untuk upload gambar QC/produk ke R2 |
| [lib/db/index.ts](file:///root/perkuliahan/semester_5/nokoribite/lib/db/index.ts) | Auto-switch ke `@neondatabase/serverless` (`neon-http`) untuk Neon/Cloudflare dan `postgres` untuk lokal |

---

## 2. Setup Cloudflare R2 (Storage Gambar & 5 Foto QC)

1. Buka **Cloudflare Dashboard → R2 Object Storage → Create bucket** (misal: `nokoribite-assets`).
2. Aktifkan **Public Development URL** (`https://pub-xxxxxxxx.r2.dev`) atau hubungkan Custom Domain di tab **Settings → Public Access**.
3. Buat **R2 API Token** (**Manage R2 API Tokens → Create API Token** dengan izin *Object Read & Write* pada bucket `nokoribite-assets`).
4. Salin nilai berikut ke `.env` (lokal) dan **Cloudflare Environment Variables / Secrets**:
   - `R2_ACCOUNT_ID`
   - `R2_ACCESS_KEY_ID`
   - `R2_SECRET_ACCESS_KEY`
   - `R2_BUCKET_NAME=nokoribite-assets`
   - `NEXT_PUBLIC_R2_PUBLIC_URL=https://pub-xxxxxxxx.r2.dev`

---

## 3. Setup Environment Variables di Cloudflare

Pastikan variabel berikut terdaftar di **Cloudflare Dashboard → Workers & Pages → nokoribite → Settings → Variables and Secrets** (atau via `wrangler secret put`):

- `DATABASE_URL` (Gunakan koneksi **Neon PostgreSQL** `postgresql://...?sslmode=require`)
- `AUTH_SECRET`
- `AUTH_URL` & `NEXTAUTH_URL` (URL produksi Cloudflare Anda)
- `AUTH_GOOGLE_ID` & `AUTH_GOOGLE_SECRET` (opsional jika menggunakan Google OAuth)
- `MIDTRANS_SERVER_KEY`, `MIDTRANS_CLIENT_KEY`, `NEXT_PUBLIC_MIDTRANS_CLIENT_KEY`, `MIDTRANS_IS_PRODUCTION`
- `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`, `NEXT_PUBLIC_R2_PUBLIC_URL`
- `NEXT_PUBLIC_APP_URL`

---

## 4. Perintah Preview & Deploy

1. **Login ke Wrangler (sekali saja):**
   ```bash
   bunx wrangler login
   ```
2. **Preview lokal di runtime Cloudflare Workers:**
   ```bash
   bun run preview
   ```
3. **Deploy ke Cloudflare:**
   ```bash
   bun run deploy
   ```
4. **Deploy otomatis via Git (Cloudflare Dashboard):**
   - Hubungkan repository ke **Cloudflare Dashboard → Workers & Pages → Create Application**.
   - **Build command:** `bunx @opennextjs/cloudflare build`
   - **Deploy command:** `bunx @opennextjs/cloudflare deploy`
