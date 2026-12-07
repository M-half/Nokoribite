# Nokoribite — Marketplace Flash Sale Food Rescue H-1

**Nokoribite** (*#SaveOurFoods*) adalah platform *Marketplace Flash Sale Food Rescue H-1* berbasis **Self Pick-Up** yang menghubungkan gerai ritel/bakery/minimarket dengan konsumen untuk menyelamatkan makanan layak konsumsi mendekati tanggal kedaluwarsa (H-1) dengan diskon 50–70%.

---

## Peta Dokumentasi Proyek

| Dokumen | Lokasi | Isi Ringkas |
| :--- | :--- | :--- |
| **Workflow Pengembangan** | [WORKFLOW.md](file:///root/perkuliahan/semester_5/nokoribite/WORKFLOW.md) | Alur `Kirim Design -> Didevelop -> Showcase -> Sesuai? -> Terapkan` & arsitektur 4 fase |
| **Informasi Lengkap Proyek** | [docs/PROJECT_INFO.md](file:///root/perkuliahan/semester_5/nokoribite/docs/PROJECT_INFO.md) | Tech stack, struktur direktori, sitemap, user flow per role, & skema 12 tabel DB |
| **Dokumentasi Testing UAT** | [docs/UAT_TESTING.md](file:///root/perkuliahan/semester_5/nokoribite/docs/UAT_TESTING.md) | Panduan uji UI/UX, skenario UAT semua role, RBAC security, & lembar sign-off |
| **Panduan Deployment** | [docs/DEPLOYMENT_CLOUDFLARE.md](file:///root/perkuliahan/semester_5/nokoribite/docs/DEPLOYMENT_CLOUDFLARE.md) | Setup & deploy ke Cloudflare Workers/Pages (OpenNext) + Cloudflare R2 |
| **Glosarium Admin & Petugas** | [docs/GLOSSARY_ADMIN_CREW.md](file:///root/perkuliahan/semester_5/nokoribite/docs/GLOSSARY_ADMIN_CREW.md) | Penjelasan seluruh diksi & istilah di Dashboard Admin dan Crew Store |
| **Design Tokens** | [docs/design-tokens.md](file:///root/perkuliahan/semester_5/nokoribite/docs/design-tokens.md) | Referensi warna, tipografi, & token desain |

> *Ringkasan dokumen referensi/tugas terdahulu (SRS, Business Process, Figma Brief, dll.) digabungkan di [docs/ARCHIVE_SUMMARY.md](file:///root/perkuliahan/semester_5/nokoribite/docs/ARCHIVE_SUMMARY.md).*

---

## Quick Start Lokal

```bash
# 1. Generate migrasi & seed database (jika diperlukan)
bun run db:generate
bun run db:seed

# 2. Jalankan development server
bun run dev
```

Akses `http://localhost:3000` dan preview komponen di `http://localhost:3000/showcase`.

## Perintah Penting

| Perintah | Deskripsi |
| :--- | :--- |
| `bun run dev` | Menjalankan server pengembangan Next.js |
| `bun run lint` | Menjalankan ESLint |
| `bun run build` | Build produksi & pengecekan TypeScript |
| `bun run preview` | Preview lokal di runtime Cloudflare Workers (OpenNext) |
| `bun run deploy` | Deploy ke Cloudflare menggunakan OpenNext & Wrangler |
