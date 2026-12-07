# Design Tokens & UI System — Nokoribite

Dokumentasi implementasi Design Tokens yang diekspor dari Kigen Design System untuk proyek **Nokoribite** dan pembuatan UI di **Figcraft**.

---

## 1. Lokasi Implementasi dalam Proyek
- [app/tokens.css](file:///root/perkuliahan/semester_5/nokoribite/app/tokens.css): Berisi seluruh CSS Variables `:root`, font imports (Satoshi & Inter), kelas tipografi, dan grid 12 kolom.
- [app/globals.css](file:///root/perkuliahan/semester_5/nokoribite/app/globals.css): Integrasi Tailwind CSS v4 `@theme` mapping sehingga seluruh token warna dapat dipakai sebagai class utility (misal `bg-primary-6`, `text-dust-red-5`, dll).

---

## 2. Palet Warna (Color Palettes)

Semua warna tersedia dalam 2 format:
1. **CSS Variable:** `var(--<nama>-<level>)` (contoh: `var(--primary-6)`)
2. **Tailwind Utility:** `bg-<nama>-<level>`, `text-<nama>-<level>`, `border-<nama>-<level>` (contoh: `bg-primary-6`, `text-neutral-10`, `border-dark-green-4`)

| Palet | Rentang Token | Fungsi Utama |
|---|---|---|
| **primary** | `--primary-1` s.d. `--primary-10` | Brand color utama (Blue #1890ff di level 6) |
| **neutral** | `--neutral-1` (#fff) s.d. `--neutral-13` (#000) | Background, surface, border, dan teks abu-abu hingga hitam |
| **dark-green** | `--dark-green-1` s.d. `--dark-green-10` | Aksen tema Food Rescue & Sustainability |
| **polar-green** | `--polar-green-1` s.d. `--polar-green-10` | Status sukses, badge kualitas H-1, verifikasi QC |
| **dust-red** | `--dust-red-1` s.d. `--dust-red-10` | Status bahaya, peringatan kedaluwarsa H-0, write-off waste |
| **sunset-orange** / **volcano** | Level 1 - 10 | Badge diskon mendesak, flash sale timer, highlight potongan harga |
| **calendula-gold** / **sunrise-yellow** | Level 1 - 10 | Status pending, warning, info penting |
| **geek-blue** / **daybreak-blue** | Level 1 - 10 | Navigasi, tautan, badge informatif |
| **cyan** / **golden-purple** / **magenta** | Level 1 - 10 | Tagging kategori khusus (Bakery, RTE, Dairy) |
| **white-alpha** & **black-alpha** | Level 0 - 10 | Overlay transparan untuk modal, popover, dan glassmorphism |

---

## 3. Spacing, Radius, dan Sizing

### Radius
- `--radius-0`: 0
- `--radius-2`: 2px
- `--radius-4`: 4px
- `--radius-6`: 6px
- `--radius-8`: 8px
- `--radius-12`: 12px
- `--radius-16`: 16px
- `--radius-24`: 24px
- `--radius-32`: 32px
- `--radius-48`: 48px
- `--radius-full`: 999px

### Spacing & Sizing
Tersedia mulai dari `--space-0` (0px), `--space-px` (1px), `--space-1` (4px), `--space-2` (8px), `--space-3` (12px), `--space-4` (16px), `--space-6` (24px), `--space-8` (32px), hingga `--space-24` (96px).

---

## 4. Tipografi (Typography)

Menggunakan kombinasi font **Satoshi Variable** (untuk Headlines & Button) dan **Inter** (untuk Body text).

### Kelas Utility Tipografi Tersedia:
- **Headlines (Satoshi Variable):**
  - `.text-headline-h1-reguler`, `.text-headline-h1-medium`, `.text-headline-h1-semi-bold` (80.5px)
  - `.text-headline-h2-reguler`, `.text-headline-h2-medium`, `.text-headline-h2-semi-bold` (61.5px)
  - `.text-headline-h3-reguler`, `.text-headline-h3-medium`, `.text-headline-h3-semi-bold` (47.0px)
  - `.text-headline-h4-reguler`, `.text-headline-h4-medium`, `.text-headline-h4-semi-bold` (35.9px)
  - `.text-headline-h5-reguler`, `.text-headline-h5-medium`, `.text-headline-h5-semi-bold` (27.4px)
- **Buttons (Satoshi Variable):**
  - `.text-body-button` (14px, weight 500)
- **Body Large (Satoshi Variable):**
  - `.text-body-l-reguler`, `.text-body-l-medium`, `.text-body-l-semi-bold` (20.9px)
- **Body Medium (Inter):**
  - `.text-body-m-reguler`, `.text-body-m-medium`, `.text-body-m-semi-bold` (16px)
- **Body Small (Inter):**
  - `.text-body-s-reguler`, `.text-body-s-medium`, `.text-body-s-semi-bold` (12.2px)

---

## 5. Grid Layout System

- `.grid-12-columns`: CSS Grid 12-kolom dengan gap standar 24px (`--space-6`) yang fleksibel untuk responsive design desktop hingga mobile:
```html
<div class="grid-12-columns">
  <div class="col-span-12 md:col-span-8">Konten Utama</div>
  <div class="col-span-12 md:col-span-4">Sidebar / Filter</div>
</div>
```

---

## 6. Sinkronisasi dengan Figcraft

Untuk mendesain UI di Figcraft:
1. File Figma / Figcraft eksisting tersedia di [nokoribite-landing-page.figcraft](file:///root/perkuliahan/semester_5/nokoribite/nokoribite-landing-page.figcraft).
2. Anda dapat membuka atau memodifikasi file `.figcraft` dengan palet warna dan hierarki tipografi di atas.
3. Desain komponen baru (Konsumen Feed, Scanner QR Pick-up, QC Sortir Batch, ESG Hub Admin) dapat langsung menggunakan class token CSS ini saat dikonversi ke kode React/Next.js.
