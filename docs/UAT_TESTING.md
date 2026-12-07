# Dokumentasi Testing User Acceptance Testing (UAT) — Nokoribite

Dokumen ini adalah panduan eksekusi **User Acceptance Testing (UAT)** terpadu untuk memvalidasi alur bisnis, integritas data, keamanan akses (RBAC), dan kesesuaian desain UI platform **Nokoribite** (*#SaveOurFoods*).

> **Acuan Terkait:** [docs/PROJECT_INFO.md](file:///root/perkuliahan/semester_5/nokoribite/docs/PROJECT_INFO.md) | [docs/DEPLOYMENT_CLOUDFLARE.md](file:///root/perkuliahan/semester_5/nokoribite/docs/DEPLOYMENT_CLOUDFLARE.md)

---

## 1. Persiapan Environment Pengujian

Sebelum memulai sesi UAT, pastikan environment lokal berjalan dengan baik:

1. **Jalankan Database & Seed Data** (pastikan PostgreSQL aktif dan `.env` terisi):
   ```bash
   bun run db:seed
   ```
2. **Jalankan Server Pengembangan**:
   ```bash
   bun run dev
   ```
   Akses aplikasi di `http://localhost:3000`.
3. **Verifikasi Build Produksi** (opsional sebelum rilis):
   ```bash
   bun run build
   ```

---

## 2. Pengujian Kesesuaian Desain & Showcase (UI Gate)

Sebelum menguji alur bisnis, pastikan komponen UI sesuai dengan desain yang dikirim:

| ID Uji | Halaman / Target | Langkah Pengujian | Kriteria Lulus (Acceptance Criteria) | Hasil |
| :--- | :--- | :--- | :--- | :---: |
| **UAT-UI-01** | `/showcase` | Buka `http://localhost:3000/showcase` di desktop (1280px) & mobile (375px). | Semua token warna, tipografi, Badge, Button, StepCard, ProductCard, MarketFilter, dan Navbar tampil tanpa overflow/clipping. | `[ ] PASS` / `[ ] FAIL` |
| **UAT-UI-02** | `/` (Landing Page) | Buka `http://localhost:3000/` dan gulir dari Hero hingga Footer. | Section Hero, Stats, 4W1H, Safety, CTA, dan Footer tampil rapi dan konsisten dengan `/showcase`. | `[ ] PASS` / `[ ] FAIL` |
| **UAT-UI-03** | Aksesibilitas (WCAG 2.1 AA) | Cek kontras teks, navigasi keyboard (`Tab`), dan ukuran tombol sentuh. | Kontras teks ≥ 4.5:1, seluruh elemen interaktif dapat diakses dengan keyboard, target sentuh minimal 44px. | `[ ] PASS` / `[ ] FAIL` |

---

## 3. Skenario Pengujian Fungsional per Role

### A. Role Publik & Konsumen (`KONSUMEN`)

| ID Uji | Fitur & Route | Langkah Pengujian | Kriteria Lulus (Acceptance Criteria) | Hasil |
| :--- | :--- | :--- | :--- | :---: |
| **UAT-K-01** | **Jelajah Tanpa Login** (`/`, `/market`, `/consumer/market`) | 1. Akses `/market` tanpa login.<br>2. Uji filter kategori/toko. | Katalog flash sale H-1 dapat dijelajahi tanpa dipaksa login. | `[ ] PASS` / `[ ] FAIL` |
| **UAT-K-02** | **Detail Produk & 5 Foto QC** (`/consumer/product/[id]`) | 1. Klik salah satu produk.<br>2. Periksa galeri 5 foto QC, tanggal expired H-1, jam pick-up, dan link Maps. | 5 foto QC tampil lengkap, countdown cut-off berjalan, lokasi gerai akurat. | `[ ] PASS` / `[ ] FAIL` |
| **UAT-K-03** | **Keranjang & Collision Alert** (`/consumer/cart`) | 1. Tambah produk dari 2 gerai berbeda yang berjauhan.<br>2. Buka `/consumer/cart`. | Produk dikelompokkan per gerai; banner peringatan bentrok jadwal penjemputan muncul otomatis. | `[ ] PASS` / `[ ] FAIL` |
| **UAT-K-04** | **Auth & Checkout** (`/auth/login`, `/consumer/checkout`) | 1. Lanjutkan ke checkout.<br>2. Login/Daftar jika belum masuk.<br>3. Pilih metode bayar (Midtrans Non-Tunai / Tunai saat ambil). | Rincian subtotal, total hemat, dan ongkir Rp0 tampil benar; order berhasil dibuat. | `[ ] PASS` / `[ ] FAIL` |
| **UAT-K-05** | **Tiket Digital & Dynamic QR** (`/consumer/orders/[id]`) | 1. Buka detail pesanan aktif.<br>2. Periksa QR code, kode 6-digit, dan timer. | Dynamic QR Code dan kode 6-digit (misal `NK-XXXX`) tampil jelas beserta countdown pick-up. | `[ ] PASS` / `[ ] FAIL` |
| **UAT-K-06** | **Riwayat & Ulasan** (`/consumer/orders`) | 1. Cek 4 tab status pesanan.<br>2. Pada status `PICKED_UP`, klik **Beri Ulasan** (1–5 bintang + komentar). | Ulasan terkirim dan tersimpan ke sistem. | `[ ] PASS` / `[ ] FAIL` |
| **UAT-K-07** | **Edukasi & Profil** (`/consumer/education`, `/consumer/profile`) | 1. Geser slider kalkulator dampak di `/consumer/education`.<br>2. Ubah preferensi alergi di `/consumer/profile` lalu simpan. | Kalkulasi CO₂e/Rp/air berubah real-time; profil & preferensi alergi tersimpan. | `[ ] PASS` / `[ ] FAIL` |

---

### B. Role Crew Store (`CREW_STORE`)

| ID Uji | Fitur & Route | Langkah Pengujian | Kriteria Lulus (Acceptance Criteria) | Hasil |
| :--- | :--- | :--- | :--- | :---: |
| **UAT-C-01** | **Dashboard Shift & Input Batch H-1** (`/crew/dashboard`) | 1. Login sebagai `CREW_STORE`.<br>2. Isi form batch baru: pilih SKU, stok, diskon 50–70%, upload 5 foto QC (ke Cloudflare R2 via `/api/upload`), centang 4 pilar QC, lalu terbitkan. | Countdown cut-off 21.00 WIB aktif; validasi diskon 50–70% berjalan; foto tersimpan di R2 & batch langsung tampil di market konsumen. | `[ ] PASS` / `[ ] FAIL` |
| **UAT-C-02** | **Scanner QR & Manual 6-Digit** (`/crew/scanner`) | 1. Uji scan QR tiket atau masukkan kode 6-digit di input manual.<br>2. Klik verifikasi serah terima. | Sistem memvalidasi token QR/kode 6-digit dan mengubah status pesanan menjadi `PICKED_UP`. | `[ ] PASS` / `[ ] FAIL` |
| **UAT-C-03** | **Log Write-Off Waste H-0** (`/crew/waste-log`) | 1. Buka `/crew/waste-log`.<br>2. Catat item yang hangus melewati cut-off 21.00 WIB dan simpan berita acara. | Berita acara disposisi tersimpan dengan status `DISPOSED_VERIFIED`. | `[ ] PASS` / `[ ] FAIL` |
| **UAT-C-04** | **Scan Barcode Produk (Auto-Fill SKU)** (`/crew/dashboard`, `/api/crew/products/scan`) | 1. Klik **Scan Kamera**, ketik kode SKU, atau klik tombol simulasi barcode (`8991234567890` / `8991234567892`).<br>2. Periksa hasil pada form listing di bawahnya. | Produk ditemukan dari `master_products`; form otomatis terisi nama produk, harga normal, dan rekomendasi kondisi penyimpanan. | `[ ] PASS` / `[ ] FAIL` |

---

### C. Role Admin Ritel (`ADMIN_RITEL`) & Super Admin Platform (`SUPER_ADMIN_PLATFORM`)

| ID Uji | Fitur & Route | Langkah Pengujian | Kriteria Lulus (Acceptance Criteria) | Hasil |
| :--- | :--- | :--- | :--- | :---: |
| **UAT-A-01** | **Executive & ESG Dashboard** (`/admin/overview`) | 1. Login sebagai `ADMIN_RITEL`.<br>2. Tinjau metrik Loss Recovery, ESG waste saved, cabang, dan rekonsiliasi finansial. | Metrik omzet, reduksi CO₂e, status cut-off cabang, dan potongan komisi tampil akurat. | `[ ] PASS` / `[ ] FAIL` |
| **UAT-S-01** | **Platform Monitor & Anti-Fraud** (`/platform/overview`) | 1. Login sebagai `SUPER_ADMIN_PLATFORM`.<br>2. Tinjau GMV nasional, take-rate, audit log QR, serta panel sengketa/moderasi ulasan. | Data GMV, audit log keamanan, dan aksi moderasi berfungsi tanpa error. | `[ ] PASS` / `[ ] FAIL` |
| **UAT-S-02** | **CRUD Akun Mitra (Ritel & Crew)** (`/platform/overview#partner-management`) | 1. Tambah akun baru (`ADMIN_RITEL` / `CREW_STORE`).<br>2. Filter daftar, klik **Edit** untuk ubah nama/role/password, lalu coba **Hapus** akun uji.<br>3. Coba login di `/auth/login` dengan akun baru. | Create, Read, Update, dan Delete tersimpan ke PostgreSQL; akun mitra baru dapat login sesuai role-nya. | `[ ] PASS` / `[ ] FAIL` |

---

## 4. Pengujian Keamanan & Hak Akses (RBAC)

Mengacu pada `auth.config.ts`, pastikan proteksi route berikut berjalan:

| ID Uji | Skenario Akses | Hasil yang Diharapkan | Hasil |
| :--- | :--- | :--- | :---: |
| **UAT-SEC-01** | Akses `/crew/dashboard`, `/admin/overview`, atau `/platform/overview` tanpa login. | Diarahkan otomatis ke `/auth/login`. | `[ ] PASS` / `[ ] FAIL` |
| **UAT-SEC-02** | User `KONSUMEN` mencoba mengakses `/crew/dashboard` atau `/admin/overview`. | Diarahkan ke `/auth/unauthorized`. | `[ ] PASS` / `[ ] FAIL` |
| **UAT-SEC-03** | User `CREW_STORE` atau `ADMIN_RITEL` mencoba mengakses `/platform/overview`. | Diarahkan ke `/auth/unauthorized`. | `[ ] PASS` / `[ ] FAIL` |
| **UAT-SEC-04** | **Separation of Duties:** User operasional (`SUPER_ADMIN_PLATFORM`, `ADMIN_RITEL`, `CREW_STORE`) membuka `/` atau mencoba akses `/consumer/cart`, `/consumer/checkout`, `/consumer/orders`, `/consumer/profile`. | Navbar hanya menampilkan menu **Dashboard** & **Market** (tanpa `Pesanan`/`Keranjang`); akses langsung ke route transaksi konsumen diarahkan ke `/auth/unauthorized`. | `[ ] PASS` / `[ ] FAIL` |
| **UAT-SEC-05** | Non-Super Admin mengakses `/api/platform/partners`, atau `KONSUMEN`/Guest mengakses `/api/crew/products/scan`. | API menolak request dengan status `401` (belum login) atau `403` (akses ditolak). | `[ ] PASS` / `[ ] FAIL` |

---

## 5. Template Log Eksekusi & Pelaporan Bug

Gunakan tabel ini saat menjalankan UAT untuk mencatat temuan:

### A. Catatan Defect / Bug
| ID Bug | ID Uji Terkait | Deskripsi Masalah | Tingkat Keparahan (`Blocker` / `Major` / `Minor`) | Status Perbaikan |
| :--- | :--- | :--- | :--- | :--- |
| `BUG-01` | *Contoh: UAT-K-03* | *Contoh: Banner collision tidak muncul saat toko sama* | `Minor` | `Open / Fixed` |

### B. Kriteria Kelulusan (Acceptance Sign-Off Criteria)
Suatu rilis dinyatakan **Lulus UAT (Ready to Deploy)** jika:
1. **100% Skenario Kritis `PASS`** (PDP 5 Foto QC, Collision Alert, Tiket QR Dinamis, & Handover Kasir).
2. **Zero Blocker / High Defects** (tidak ada error 500, crash halaman, atau kebuntuan checkout/pick-up).
3. **WCAG 2.1 AA Compliance** (kontras ≥ 4.5:1, target sentuh ≥ 44px, navigasi keyboard berjalan).

### C. Lembar Sign-Off UAT
| Tanggal Uji | Nama Penguji | Total Skenario | Pass | Fail | Keputusan Akhir |
| :--- | :--- | :---: | :---: | :---: | :--- |
| `____-__-__` | `__________________` | 22 | `__` | `__` | `[ ] SIAP RILIS` / `[ ] PERLU REVISI` |
