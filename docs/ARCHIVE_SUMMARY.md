# Ringkasan Arsip Dokumen Proyek (Nokoribite)

Dokumen ini merangkum dan menggabungkan inti referensi dari 6 dokumen arsip terdahulu (`srs.md`, `business-process.md`, `figma-brief.md`, `diagram-prompts.md`, `NOKORIBITE_Revisi_Kelompok_7.md`, dan `UAT-task-matrix.md`) agar struktur dokumentasi tetap ringkas dan bebas duplikasi.

> **Catatan:** Untuk panduan teknis aktif, skema database terkini, desain token, dan skenario pengujian terbaru, lihat [PROJECT_INFO.md](./PROJECT_INFO.md), [design-tokens.md](./design-tokens.md), dan [UAT_TESTING.md](./UAT_TESTING.md).

---

## 1. Peran Aktor & Kebutuhan Fungsional (`srs.md` / SRS-NOKORIBITE-001)

Sistem membagi hak akses ke dalam 4 peran utama plus proses otomatis sistem:

| Aktor / Kode | Fokus Tanggung Jawab Utama (`FR`) |
| :--- | :--- |
| **`SUPER_ADMIN_PLATFORM`** (`FR-PLAT`) | Moderasi dan verifikasi *onboarding* mitra ritel, pemantauan kualitas & kepatuhan platform, serta audit lintas gerai. |
| **`ADMIN_RITEL`** (`FR-ADM`) | Manajemen profil gerai/cabang, pengaturan jam *cut-off* operasional, pemantauan inventaris stok kritis, dan rekonsiliasi keuangan/*settlement*. |
| **`CREW_STORE`** (`FR-CREW`) | Sortir fisik & inspeksi organoleptik produk mendekati kedaluwarsa, input listing *flash sale* + foto bukti, serta verifikasi serah terima (*handover*) QR/PIN di kasir. |
| **`KONSUMEN`** (`FR-CONS`) | Eksplorasi katalog berdasarkan lokasi/kategori, mengunci stok (*locked inventory*) saat *checkout*, pembayaran digital, dan pengambilan mandiri (*self pick-up*). |
| **Sistem Otomatis** (`FR-SYS`) | Manajemen *state machine* siklus hidup produk, pembatalan otomatis stok terkunci yang kedaluwarsa pembayarannya, dan penutupan listing saat melewati batas *cut-off*. |

### Siklus Hidup Produk & Entitas Awal
- **State Machine Produk:** Mengatur transisi status dari proses inspeksi/sortir kru, tayang *flash sale* (`LISTED`), terkunci oleh pesanan konsumen, hingga diambil (`PICKED_UP`) atau ditarik/kedaluwarsa saat *cut-off*.
- **Entitas Inti PostgreSQL (10 entitas awal):** Mencakup tabel pengguna & peran, mitra ritel/gerai, master produk & kategori, item *flash sale* (beserta catatan organoleptik & foto inspeksi), transaksi/pesanan, item pesanan, pembayaran, serta log audit/penarikan stok.

---

## 2. Alur Proses Bisnis (`business-process.md`)

Proses bisnis end-to-end dibagi menjadi 5 fase BPMN:

1. **Fase 0 — Onboarding:** Pendaftaran mitra ritel, verifikasi dokumen & kelayakan oleh `SUPER_ADMIN_PLATFORM`, serta aktivasi akun gerai dan kru.
2. **Fase 1 — Sortir Fisik & Listing:** `CREW_STORE` memeriksa kelayakan fisik/organoleptik produk, menetapkan harga diskon penyelamatan pangan, mengunggah foto kondisi penyimpanan, dan menerbitkan listing.
3. **Fase 2 — Discovery, Locked Inventory & Payment:** `KONSUMEN` memilih produk di katalog, sistem mengunci kuota stok sementara agar tidak terjadi *overselling* (*concurrency control*), lalu konsumen menyelesaikan pembayaran.
4. **Fase 3 — Self Pick-Up & Cryptographic Handover:** Konsumen datang ke gerai sesuai slot waktu dan menunjukkan QR/kode ambil; `CREW_STORE` memvalidasi token serah terima sebelum barang diserahkan.
5. **Fase 4 — Strict Cut-Off & Settlement:** Saat jam *cut-off* tiba, sisa stok yang belum terjual otomatis diturunkan dari etalase agar aman bagi konsumen, dilanjutkan perhitungan *settlement* pendapatan mitra.

---

## 3. Spesifikasi Antarmuka & Komponen Desain (`figma-brief.md`)

- **Sitemap per Peran:** Memisahkan jalur antarmuka publik/konsumen (landing, katalog, detail produk, keranjang/checkout, tiket ambil), dasbor kru toko (input sortir & scanner serah terima), admin ritel (analitik cabang & settlement), serta super admin.
- **Komponen Utama (`COMP-01` s.d. `COMP-11`):** Mencakup kartu produk *flash sale*, lencana status kelayakan/diskon, pemilih lokasi/radius, timer batas waktu ambil, komponen *checkout* & QR *pick-up*, formulir inspeksi kru, serta tabel pemantauan admin.
- **Standar Aksesibilitas:** Mengacu pada **WCAG 2.1 AA** untuk kontras warna, keterbacaan tipografi, dan navigasi responsif (token detail ada di [design-tokens.md](./design-tokens.md)).

---

## 4. Kebutuhan Non-Fungsional & Kepatuhan Hukum (`srs.md` & `NOKORIBITE_Revisi_Kelompok_7.md`)

- **Keamanan & Konkurensi Transaksi:** Proteksi terhadap *race condition* pada stok *flash sale* terbatas dan validasi kriptografis saat *handover*.
- **Kepatuhan Regulasi Indonesia:**
  - **UU No. 8 Tahun 1999 (Perlindungan Konsumen):** Transparansi informasi tanggal kedaluwarsa resmi, kondisi penyimpanan, serta hasil cek organoleptik wajib ditampilkan jelas sebelum pembelian.
  - **UU PDP No. 27 Tahun 2022 (Pelindungan Data Pribadi):** Pembatasan akses data pengguna sesuai peran dan perlindungan data transaksi.
- **Catatan Revisi Kelompok & Prompt Diagram (`NOKORIBITE_Revisi_Kelompok_7.md`, `diagram-prompts.md`):** Berisi riwayat penyelarasan dokumen akademik/kelompok dan daftar *prompt* pembuatan diagram arsitektur/BPMN untuk kebutuhan presentasi.
- **Matriks UAT Lama (`UAT-task-matrix.md`):** Telah digantikan sepenuhnya oleh panduan pengujian interaktif di [UAT_TESTING.md](./UAT_TESTING.md).
