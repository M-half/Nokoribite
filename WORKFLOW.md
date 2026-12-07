# Nokoribite Development Workflow & Engineering Standards

Dokumen ini merupakan panduan baku (**Standard Operating Procedure / SOP**) pengembangan proyek **Nokoribite** — *Marketplace Flash Sale Food Rescue H-1*.

---

## 1. Alur Kerja Iteratif (Design-to-Production Loop)

Setiap pengerjaan komponen, section, atau halaman baru wajib mengikuti alur **5 langkah** berikut secara berurutan:

```mermaid
flowchart LR
    D["1. Kirim Design\n(Figma / SVG / Screenshot / Brief)"] --> DEV["2. Didevelop\n(Komponen / Section / Page)"]
    DEV --> SC["3. Showcase\n(Verifikasi di /showcase)"]
    SC --> CHECK{"4. Sesuai?\n(Visual, Responsif & A11y)"}
    CHECK -- "Belum / Revisi" --> DEV
    CHECK -- "Ya, Sesuai" --> APPLY["5. Terapkan\n(Pasang ke Route Produksi & Build)"]
```

### Penjelasan Tiap Tahap
1. **Kirim Design**: User mengirimkan referensi desain (file `.svg`, `.figcraft`, screenshot UI, link Figma, atau deskripsi brief).
2. **Didevelop**: Developer / AI mengimplementasikan desain menjadi komponen React/Next.js di `components/` atau `components/ui/` menggunakan token desain dari `app/tokens.css` dan `app/globals.css`.
3. **Showcase**: Komponen didaftarkan ke halaman `app/(public)/showcase/page.tsx` dan diverifikasi secara visual pada `http://localhost:3000/showcase` (termasuk state normal, hover, disabled, responsif mobile/desktop, serta kontras **WCAG 2.1 Level AA ≥ 4.5:1**).
4. **Sesuai?**: User meninjau hasil di `/showcase`. Jika belum sesuai, ulangi tahap **Didevelop → Showcase** hingga disetujui.
5. **Terapkan**: Setelah disetujui, komponen diterapkan ke section dan halaman App Router target (`app/(public)/`, `app/(konsumen)/`, `app/(dashboard-crew)/`, `app/(dashboard-admin)/`, `app/(dashboard-platform)/`), dihubungkan ke backend/Server Actions bila diperlukan, lalu diverifikasi dengan `bun run build`.

---

## 2. Arsitektur 4-Fase Pengembangan

Di dalam tahap **Didevelop → Terapkan**, struktur kode mengikuti urutan arsitektur berikut:

```mermaid
flowchart LR
    P1["Fase 1: Komponen Frontend\n(1 per 1 & Showcase)"] --> P2["Fase 2: Susun Section\n(Blok Semantik)"]
    P2 --> P3["Fase 3: Susun Page\n(App Router Next.js)"]
    P3 --> P4["Fase 4: Integrasi Backend\n(Database & Auth)"]
```

### Fase 1: Komponen Frontend 1 per 1 (Atomic & Showcase)
* Buat komponen terisolasi di `components/` atau `components/ui/` (misal: `Badge.tsx`, `Button.tsx`, `ProductCard.tsx`).
* **Aturan Wajib Sharp & Flat (`rounded-none`, outline `border-neutral-4`, tanpa shadow):** Seluruh komponen (card, button, input, badge, modal, container) wajib bersudut tajam (`rounded-none`) dan menggunakan outline `border-neutral-4` tanpa `shadow-*`.
* Gunakan token CSS dari `app/tokens.css` dan `@theme` di `app/globals.css`.
* Daftarkan ke `app/(public)/showcase/page.tsx` dan uji di `http://localhost:3000/showcase`.

### Fase 2: Susun Menjadi Section (Blok Komposisi)
Gabungkan komponen atomik menjadi seksi modular:
* **HeroSection**: Hero heading, deskripsi, pill badge H-1, CTA buttons, dan preview card.
* **StatsSection**: Counter metrik dampak (porsi terselamatkan, penghematan rupiah, reduksi emisi CO₂e).
* **Framework4W1HSection / StepCardsSwitcher**: Transparansi alur food rescue 3-langkah (Pilih, Bayar Digital, Ambil di Toko).
* **SafetyComplianceSection**: 4 pilar QC organoleptik, kepatuhan UU No. 8/1999, WCAG 2.1 AA, dan Pick-Up SOP.
* **FinalCTASection & FooterSection**: Banner ajakan aksi dan navigasi footer.

### Fase 3: Susun Menjadi Halaman (Page Assembly)
Pasang section dan komponen ke route group Next.js App Router:
* `app/(public)/...` → Landing page, market publik, showcase, auth, notifikasi.
* `app/(konsumen)/consumer/...` → Home, market, detail produk, keranjang, checkout, pesanan, tiket QR, edukasi, profil.
* `app/(dashboard-crew)/crew/...` → Dashboard shift, scanner QR handover, log write-off waste.
* `app/(dashboard-admin)/admin/...` → Executive overview, manajemen cabang, rekonsiliasi.
* `app/(dashboard-platform)/platform/...` → Monitoring GMV nasional, anti-fraud, sengketa.

### Fase 4: Integrasi Backend (PostgreSQL, Drizzle ORM & NextAuth)
* **Database & ORM**: Kelola schema PostgreSQL via Drizzle ORM (`lib/db/schema.ts`, `drizzle/`).
* **Autentikasi & Otorisasi**: Role-based route protection menggunakan NextAuth.js v5 (`auth.ts`, `auth.config.ts`, `middleware.ts`) untuk role `KONSUMEN`, `CREW_STORE`, `ADMIN_RITEL`, dan `SUPER_ADMIN_PLATFORM`.
* **Logika Bisnis & Server Actions**: Server Actions di `lib/actions/` dan API routes di `app/api/` (Midtrans payment, auth register, validasi QR pick-up, cut-off 21.00 WIB).

---

## 3. Perintah Kerja Penting (Cheat Sheet)

| Perintah | Deskripsi |
| :--- | :--- |
| `bun run dev` | Menjalankan development server (`http://localhost:3000`) |
| `bun run build` | Menjalankan pengecekan TypeScript & build produksi Next.js |
| `bun run lint` | Menjalankan ESLint |
| `bun run db:generate` | Generate migrasi Drizzle ORM dari `lib/db/schema.ts` |
| `bun run db:seed` | Menjalankan seed data awal (`lib/db/seed.ts`) |
| `http://localhost:3000/showcase` | Halaman pratinjau komponen dan design tokens |
