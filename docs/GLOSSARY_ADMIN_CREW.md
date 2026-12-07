# Glosarium & Penjelasan Diksi — Dashboard Admin & Petugas Layanan

Dokumen ini menjelaskan arti dari setiap istilah teknis, bisnis, dan operasional yang muncul di **Portal Admin Mitra Ritel (`/admin/overview`)** serta **Portal Petugas Layanan / Crew Store (`/crew/*`)** agar mudah dipahami oleh pengelola toko, staf kasir, maupun penguji UAT.

---

## 1. Diksi di Dashboard Admin (Portal Mitra Ritel)

### A. Menu *Overview & Loss Recovery*
| Istilah di Layar | Arti & Penjelasan Sederhana |
| :--- | :--- |
| **Loss Recovery Terpulihkan** | Total uang/omzet yang berhasil diselamatkan dari makanan yang hampir kedaluwarsa (yang sebelumnya berisiko terbuang dan menjadi kerugian toko). |
| **Porsi Makanan Terselamatkan** | Jumlah total unit/porsi makanan layak santap yang berhasil terjual melalui Flash Sale Nokoribite. |
| **Tingkat Penyelamatan (*Rescue Rate*)** | Persentase makanan yang berhasil terjual dibandingkan total makanan yang dimasukkan ke program Flash Sale. Target minimal SOP adalah **70%**. |
| **Reduksi Emisi Karbon (`CO2e`)** | Estimasi pengurangan gas rumah kaca (khususnya metana dari limbah makanan di tempat pembuangan sampah) berkat makanan yang berhasil diselamatkan. |
| **ESG Ritel** | *Environmental, Social, and Governance* — laporan dampak lingkungan & sosial toko sebagai bukti kontribusi pengurangan limbah pangan (*food waste*). |
| **Batch Surplus** | Sekelompok stok produk layak santap yang sedang dijual dengan harga diskon pada hari tersebut. |
| **Omzet Recovery** | Pendapatan kotor dari penjualan produk surplus per gerai cabang. |

### B. Menu *Konfigurasi Cabang & Cut-Off*
| Istilah di Layar | Arti & Penjelasan Sederhana |
| :--- | :--- |
| **Jam Cut-Off (`21:00 WIB`)** | Batas waktu terakhir setiap hari bagi konsumen untuk mengambil pesanan di kasir gerai, sekaligus batas penjualan Flash Sale hari itu. |
| **Gerai Aktif / Nonaktif** | Saklar status operasional cabang. Jika **Nonaktif**, produk dari cabang tersebut tidak akan tampil di Marketplace konsumen. |

### C. Menu *Rekonsiliasi Finansial*
| Istilah di Layar | Arti & Penjelasan Sederhana |
| :--- | :--- |
| **Rekonsiliasi Finansial** | Proses mencocokkan catatan transaksi penjualan (QRIS dan Tunai) antara sistem Nokoribite dan kasir gerai. |
| **Non-Tunai (QRIS)** | Pembayaran digital konsumen melalui QRIS/e-wallet yang masuk terlebih dahulu ke rekening penampung platform. |
| **Tunai di Kasir** | Pembayaran langsung secara tunai oleh konsumen di meja kasir saat mengambil paket. |
| **Komisi Platform (15%)** | Biaya layanan platform Nokoribite sebesar 15% dari total nilai transaksi kotor. |
| **Bagi Hasil Bersih Toko (85%)** | Hak pendapatan bersih milik gerai mitra (85% dari total penjualan) setelah dikurangi komisi platform. |
| **Settlement** | Proses pencairan / transfer dana hak bersih gerai mitra ke rekening bank resmi toko. |
| **Ekspor CSV** | Mengunduh tabel laporan rekonsiliasi dalam format file `.csv` (bisa dibuka di Microsoft Excel / Google Sheets). |

### D. Menu *Audit Kepatuhan Sortir*
| Istilah di Layar | Arti & Penjelasan Sederhana |
| :--- | :--- |
| **Audit Kepatuhan Sortir** | Pemeriksaan kepatuhan staf gerai dalam menyortir makanan dan mengunggah foto bukti sebelum batas waktu toko. |
| **Standar 5-Foto QC** | Syarat wajib **5 foto *Quality Control*** oleh staf gerai untuk memastikan makanan aman: (1) Produk Utuh, (2) Label Tanggal Kedaluwarsa, (3) Segel Kemasan, (4) Kondisi Fisik Jarak Dekat, (5) Posisi di Rak/Chiller. |
| **Balasan Gerai** | Tanggapan resmi dari pihak gerai mitra terhadap ulasan/komentar konsumen. |

---

## 2. Diksi di Dashboard Petugas Layanan (Portal Crew Store)

### A. Halaman *Sortir & Listing* (`/crew/dashboard`)
| Istilah di Layar | Arti & Penjelasan Sederhana |
| :--- | :--- |
| **Shift Sortir Surplus** | Jadwal kerja staf toko untuk memeriksa rak dan memilih produk layak santap yang mendekati kedaluwarsa. |
| **Produk SKU Master** | *Stock Keeping Unit* — daftar nama dan harga normal produk resmi yang sudah terdaftar di sistem gerai (misal: *Artisan Butter Croissant*). |
| **Diskon Hemat Hari Ini (50%–70%)** | Potongan harga resmi program penyelamatan makanan (setengah harga hingga diskon 70% dari harga normal). |
| **Sortir Organoleptik** | Pemeriksaan kelayakan makanan menggunakan panca indra manusia: melihat warna/bentuk, mencium aroma, memastikan tekstur normal, dan mengecek segel kemasan tidak rusak/bocor. |
| **Chiller `0-4°C`** | Lemari pendingin bersuhu 0–4 derajat Celsius (untuk makanan siap santap seperti bento, sandwich, atau produk susu). |
| **Ambient Rak Khusus Bakery** | Rak penyimpanan suhu ruang (bukan kulkas) khusus untuk roti dan kue kering. |
| **Publikasikan Batch ke Flash Sale** | Mengirim dan menayangkan daftar stok produk hasil sortir ke etalase Marketplace agar bisa langsung dibeli konsumen. |

### B. Halaman *Scan QR Kasir / Handover* (`/crew/scanner`)
| Istilah di Layar | Arti & Penjelasan Sederhana |
| :--- | :--- |
| **Handover Kasir** | Proses serah terima fisik paket makanan dari petugas kasir kepada konsumen di toko. |
| **Token QR** | Kode QR unik terenkripsi pada tiket digital konsumen yang dipindai kasir untuk memastikan tiket asli dan belum pernah dipakai. |
| **Kode Klaim 6-Digit** | Kode alfanumerik singkat (contoh: `NB-8821`) yang diketik manual oleh kasir jika kamera scanner sulit membaca QR. |
| **Validasi** | Pengecekan sistem untuk memastikan kode klaim benar, pembayaran sudah sah, dan status pesanan berubah menjadi *Sudah Diambil*. |

### C. Halaman *Log Write-Off / Pemusnahan* (`/crew/waste-log`)
| Istilah di Layar | Arti & Penjelasan Sederhana |
| :--- | :--- |
| **Log Penanganan Makanan Tak Diambil (`H-0`)** | Catatan khusus untuk produk yang sudah masuk hari kedaluwarsa (`H-0`) atau tidak diambil konsumen melewati jam cut-off toko (`21:00 WIB`). |
| **Berita Acara Write-Off / Disposisi** | Dokumen pencatatan resmi penghapusan stok barang dari rak penjualan (dimusnahkan atau disalurkan sesuai SOP kebersihan pangan) agar tidak terjual kembali. |
| **`Disposed & Verified`** | Status resmi yang menandakan produk kedaluwarsa/tak terambil telah selesai ditangani dan diverifikasi oleh petugas QC/kasir. |
