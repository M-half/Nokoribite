import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Sparkles, Layers, Palette, Type, Box, Plus } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { PatternMap } from "@/components/PatternMap";
import { StepCardsSwitcher } from "@/components/StepCardsSwitcher";
import { StepCard1 } from "@/components/cards/StepCard1";
import { StepCard2 } from "@/components/cards/StepCard2";
import { StepCard3 } from "@/components/cards/StepCard3";
import { ProductCardShowcase } from "@/components/cards/ProductCardShowcase";
import { MarketFilterShowcase } from "@/components/MarketFilterShowcase";
import { Navbar } from "@/components/Navbar";
import { NavbarShowcase } from "@/components/NavbarShowcase";
import { Logo } from "@/components/Logo";
import { StatsSection } from "@/components/StatsSection";
import { EducationTimeline } from "@/components/EducationTimeline";
import { PickupGuideSection } from "@/components/PickupGuideSection";

export default function ShowcasePage() {
  const primaryShades = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  const neutralShades = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];
  const darkGreenShades = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  const polarGreenShades = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  const dustRedShades = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  const volcanoShades = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

  return (
    <div className="max-w-6xl mx-auto px-4 py-10 space-y-12">
      {/* Header */}
      <div className="border-b border-neutral-5 pb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-1 text-primary-7 text-xs font-semibold mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            Design System & Component Showcase
          </div>
          <h1 className="text-headline-h4-semi-bold text-neutral-12">
            Showcase Komponen Nokoribite
          </h1>
          <p className="text-body-m-reguler text-neutral-8 mt-1">
            Halaman preview interaktif untuk menguji token desain, tipografi, dan komponen UI yang Anda buat.
          </p>
        </div>
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-body-button px-4 py-2 rounded-radius-8 bg-neutral-2 border border-neutral-5 text-neutral-9 hover:bg-neutral-3 transition self-start"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Beranda
        </Link>
      </div>

      {/* Section 1: Custom Components Area (Placeholder for user components) */}
      <section className="p-6 rounded-radius-16 border-2 border-dashed border-primary-4 bg-primary-1/30 space-y-4">
        <div className="flex items-center gap-2 text-primary-8">
          <Layers className="w-5 h-5" />
          <h2 className="text-headline-h5-semi-bold">Area Komponen Baru Anda</h2>
        </div>
        <p className="text-body-m-reguler text-neutral-9">
          Simpan komponen buatan Anda di folder <code className="px-2 py-0.5 rounded bg-white border border-neutral-4 text-primary-7 font-mono text-sm">components/</code> lalu import dan tampilkan di section ini.
        </p>

        {/* Pickup Guide Section Preview */}
        <div className="p-6 rounded-radius-12 bg-white border border-neutral-4 space-y-4">
          <div>
            <p className="text-body-m-semi-bold text-neutral-12">PickupGuideSection (components/Pickup guide.svg)</p>
            <p className="text-body-s-reguler text-neutral-7 mt-0.5">
              Section panduan pick-up multi-gerai (#ABFFAE, sharp).
            </p>
          </div>
          <PickupGuideSection />
        </div>
        {/* Logo Showcase Card */}
        <div className="p-6 rounded-radius-12 bg-white border border-neutral-4 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded text-xs font-semibold bg-primary-1 text-primary-7 border border-primary-3">
                  Brand Asset
                </span>
                <p className="text-body-m-semi-bold text-neutral-12">Official Nokoribite Logo</p>
              </div>
              <p className="text-body-s-reguler text-neutral-7 mt-0.5">
                Format: WebP / PNG (310x66px 2x Retina Asset dari <code className="text-primary-7">Logo png.webp</code>).
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Light Background */}
            <div className="p-6 rounded-radius-8 border border-neutral-4 bg-white flex flex-col items-center justify-center gap-3">
              <span className="text-xs font-mono text-neutral-6">Light Surface (bg-white)</span>
              <div className="p-4 bg-white rounded-radius-8 border border-neutral-3 shadow-xs flex items-center justify-center min-w-[200px]">
                <Logo width={180} height={38} className="h-9 w-auto" />
              </div>
            </div>

            {/* Subtle Surface */}
            <div className="p-6 rounded-radius-8 border border-neutral-4 bg-neutral-2 flex flex-col items-center justify-center gap-3">
              <span className="text-xs font-mono text-neutral-6">Subtle Surface (bg-neutral-2)</span>
              <div className="p-4 bg-neutral-1 rounded-radius-8 border border-neutral-3 shadow-xs flex items-center justify-center min-w-[200px]">
                <Logo width={180} height={38} className="h-9 w-auto" />
              </div>
            </div>
          </div>
        </div>

        {/* Product Card Showcase (From components/Card Produk.svg) */}
        <div className="p-6 bg-white border border-neutral-4 space-y-6 rounded-none">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-neutral-3 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 text-xs font-semibold bg-[#00262B] text-[#ABFFAE]">
                  components/cards/ProductCard.tsx
                </span>
                <p className="font-satoshi font-bold text-base text-[#00262B]">
                  Komponen Card Produk Market
                </p>
              </div>
              <p className="text-xs text-[#546E71] mt-1 font-satoshi">
                Spesifikasi dari <code className="text-[#00262B] font-mono">components/Card Produk.svg</code> (W: 278px, H: 434px, sharp corners, border <code className="text-[#00262B] font-mono">#F0F0F0</code>). Menampilkan foto produk, mitra &amp; detail lokasi, harga, info kesegaran/stok/kalori, serta aksi Beli sekarang &amp; Masuk keranjang.
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs font-mono text-neutral-600 bg-neutral-100 px-3 py-1.5 border border-neutral-3 self-start sm:self-auto">
              <span>278 × 434px</span>
              <span>•</span>
              <span>Sharp / 0px Radius</span>
            </div>
          </div>

          <ProductCardShowcase />
        </div>

        {/* Market Filter Showcase (From components/Filter.svg) */}
        <div className="p-6 bg-white border border-neutral-4 space-y-6 rounded-none">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-neutral-3 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 text-xs font-semibold bg-[#00262B] text-[#ABFFAE]">
                  components/MarketFilter.tsx
                </span>
                <p className="font-satoshi font-bold text-base text-[#00262B]">
                  Komponen Filter Market
                </p>
              </div>
              <p className="text-xs text-[#546E71] mt-1 font-satoshi">
                Spesifikasi dari <code className="text-[#00262B] font-mono">components/Filter.svg</code> (W: 277px, sharp corners). Mendukung filter Kategori, slider Sisa waktu (0–100), multi-pilih Lokasi, input Harga Minimal/Maksimal, dan tombol Terapkan sekarang.
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs font-mono text-neutral-600 bg-neutral-100 px-3 py-1.5 border border-neutral-3 self-start sm:self-auto">
              <span>W: 277px</span>
              <span>•</span>
              <span>Sharp / 0px Radius</span>
            </div>
          </div>

          <MarketFilterShowcase />
        </div>

        {/* Navbar Component Showcase (Dual State: Sebelum vs Sesudah Login) */}
        <div className="p-6 bg-white border border-neutral-4 space-y-6 rounded-none">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-neutral-3 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 text-xs font-semibold bg-[#00262B] text-[#ABFFAE]">
                  components/Navbar.tsx
                </span>
                <p className="font-satoshi font-bold text-base text-[#00262B]">
                  Komponen Navbar (Sebelum &amp; Sesudah Login)
                </p>
              </div>
              <p className="text-xs text-[#546E71] mt-1 font-satoshi">
                Spesifikasi dari <code className="text-[#00262B] font-mono">Frame 63.svg</code> (W: 1440px, H: 80px). Mendukung dua state navigasi utama: <strong>Sebelum Login (Guest / Public)</strong> dan <strong>Sesudah Login (Authenticated / Konsumen)</strong> lengkap dengan dropdown profile dan indikator badges.
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs font-mono text-neutral-600 bg-neutral-100 px-3 py-1.5 border border-neutral-300 self-start sm:self-auto">
              <span>Tinggi: 80px</span>
              <span>•</span>
              <span>Font: Satoshi Medium/Bold</span>
            </div>
          </div>

          {/* Interactive Dual Navbar Component */}
          <NavbarShowcase />
        </div>

        {/* Button Component Showcase (From Kigen SVG Exports) */}
        <div className="p-6 bg-white border border-neutral-4 space-y-6 rounded-none">
          <div className="flex items-center justify-between border-b border-neutral-3 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 text-xs font-semibold bg-[#ABFFAE] text-[#00262B]">
                  components/ui/Button.tsx
                </span>
                <p className="font-satoshi font-bold text-base text-[#00262B]">
                  Komponen Button (Kigen Design Tokens - Sharp / Rounded-none)
                </p>
              </div>
              <p className="text-xs text-[#546E71] mt-1 font-satoshi">
                Spesifikasi visual presisi dari export Kigen: Height 40px (md), Font Satoshi Medium 14px, Padding X 20px, Sharp corners.
              </p>
            </div>
          </div>

          {/* Primary Variant States */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#00262B]">
              1. Type: Primary (Polar Green #ABFFAE + Dark Green #00262B)
            </h4>
            <div className="flex flex-wrap gap-4 items-center">
              <div className="space-y-1">
                <span className="text-[11px] font-mono text-neutral-500 block">Normal</span>
                <Button variant="primary" leftIcon={<Plus className="w-4 h-4" />} rightIcon={<Plus className="w-4 h-4" />}>
                  Button
                </Button>
              </div>

              <div className="space-y-1">
                <span className="text-[11px] font-mono text-neutral-500 block">Hover (#89CC8B)</span>
                <Button variant="primary" className="bg-[#89CC8B]">
                  Hover State
                </Button>
              </div>

              <div className="space-y-1">
                <span className="text-[11px] font-mono text-neutral-500 block">Focused (Ring 4px)</span>
                <Button variant="primary" className="ring-4 ring-[#ABFFAE]/70">
                  Focused State
                </Button>
              </div>

              <div className="space-y-1">
                <span className="text-[11px] font-mono text-neutral-500 block">Disabled (#E5FFE6)</span>
                <Button variant="primary" disabled>
                  Disabled
                </Button>
              </div>

              <div className="space-y-1">
                <span className="text-[11px] font-mono text-neutral-500 block">Loading State</span>
                <Button variant="primary" isLoading>
                  Loading
                </Button>
              </div>
            </div>
          </div>

          {/* Secondary / Dark Variant States */}
          <div className="space-y-3 pt-2 border-t border-neutral-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#00262B]">
              2. Type: Secondary Dark (#00262B + White Text)
            </h4>
            <div className="flex flex-wrap gap-4 items-center">
              <div className="space-y-1">
                <span className="text-[11px] font-mono text-neutral-500 block">Normal</span>
                <Button variant="secondary" leftIcon={<Plus className="w-4 h-4" />} rightIcon={<Plus className="w-4 h-4" />}>
                  Button
                </Button>
              </div>

              <div className="space-y-1">
                <span className="text-[11px] font-mono text-neutral-500 block">Hover (#546E71)</span>
                <Button variant="secondary" className="bg-[#546E71]">
                  Hover State
                </Button>
              </div>

              <div className="space-y-1">
                <span className="text-[11px] font-mono text-neutral-500 block">Focused (Ring 4px)</span>
                <Button variant="secondary" className="ring-4 ring-[#00262B]/30">
                  Focused State
                </Button>
              </div>

              <div className="space-y-1">
                <span className="text-[11px] font-mono text-neutral-500 block">Disabled (#B0BCBD)</span>
                <Button variant="secondary" disabled>
                  Disabled
                </Button>
              </div>
            </div>
          </div>

          {/* Tertiary Variant States (White Background, Tanpa Line, Tanpa Shadow) */}
          <div className="space-y-3 pt-2 border-t border-neutral-2">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#00262B]">
                3. Type: Tertiary / Tiertiary (Background Putih #FFFFFF, Tanpa Line &amp; Tanpa Shadow / Flat)
              </h4>
              <span className="text-[11px] font-mono text-neutral-500">
                Type=Tiertiary Outline SVG Assets &amp; components/ui/Button.tsx (variant=&quot;tertiary&quot;)
              </span>
            </div>
            <p className="text-xs text-neutral-600">
              Spesifikasi: Background putih bersih (#FFFFFF), tanpa line/border (border-none), tanpa shadow (shadow-none / flat), teks #00262B, rounded-none (sharp edges).
            </p>
            <div className="p-4 bg-neutral-100 border border-neutral-200">
              <span className="text-xs font-medium text-neutral-500 block mb-3">
                Preview di atas background kontras abu-abu terang (terlihat jelas putih flat tanpa line &amp; tanpa shadow):
              </span>
              <div className="flex flex-wrap gap-4 items-center">
                <div className="space-y-1">
                  <span className="text-[11px] font-mono text-neutral-500 block">Normal State</span>
                  <Button variant="tertiary" leftIcon={<Plus className="w-4 h-4" />} rightIcon={<Plus className="w-4 h-4" />}>
                    Button
                  </Button>
                </div>

                <div className="space-y-1">
                  <span className="text-[11px] font-mono text-neutral-500 block">Hover State</span>
                  <Button variant="tertiary" className="bg-[#F8FAF9] shadow-none">
                    Hover State
                  </Button>
                </div>

                <div className="space-y-1">
                  <span className="text-[11px] font-mono text-neutral-500 block">Focused State (Ring 4px)</span>
                  <Button variant="tertiary" className="ring-4 ring-[#00262B]/15">
                    Focused State
                  </Button>
                </div>

                <div className="space-y-1">
                  <span className="text-[11px] font-mono text-neutral-500 block">Disabled State</span>
                  <Button variant="tertiary" disabled>
                    Disabled
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* Outline & Ghost & Sizes */}
          <div className="space-y-3 pt-2 border-t border-neutral-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#00262B]">
              4. Type: Outline, Ghost &amp; Sizes
            </h4>
            <div className="flex flex-wrap gap-4 items-center">
              <div className="space-y-1">
                <span className="text-[11px] font-mono text-neutral-500 block">Outline</span>
                <Button variant="outline">
                  Outline
                </Button>
              </div>

              <div className="space-y-1">
                <span className="text-[11px] font-mono text-neutral-500 block">Ghost</span>
                <Button variant="ghost">
                  Ghost Action
                </Button>
              </div>

              <div className="space-y-1">
                <span className="text-[11px] font-mono text-neutral-500 block">Size SM (32px)</span>
                <Button variant="primary" size="sm">
                  Small (sm)
                </Button>
              </div>

              <div className="space-y-1">
                <span className="text-[11px] font-mono text-neutral-500 block">Size LG (48px)</span>
                <Button variant="secondary" size="lg">
                  Large (lg)
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Eyebrow Component Showcase (From components/Eyebrow.svg) */}
        <div className="p-6 bg-white border border-neutral-4 space-y-6 rounded-none">
          <div className="flex items-center justify-between border-b border-neutral-3 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 text-xs font-semibold bg-[#00262B] text-[#ABFFAE]">
                  components/ui/Eyebrow.tsx
                </span>
                <p className="font-satoshi font-bold text-base text-[#00262B]">
                  Komponen Eyebrow (Topic & Section Indicator)
                </p>
              </div>
              <p className="text-xs text-[#546E71] mt-1 font-satoshi">
                Spesifikasi 100% dari <code className="text-[#00262B] font-mono">components/Eyebrow.svg</code>. Pengganti Badge standar: kotak logo 8x8px dan teks <strong>selalu 100% seragam warnanya</strong> (menggunakan <code className="font-mono text-[#00262B]">bg-current</code>), secara default keduanya berwarna dark-hijau (<code className="font-mono text-[#00262B]">#00262B</code>) dengan tipografi Satoshi <code className="font-mono text-[#00262B]">.text-body-eyebrow</code>.
              </p>
            </div>
          </div>

          {/* Section 1: Standard Eyebrows for various sections */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#00262B]">
              1. Contoh Topik / Kategori Section (Bukan Tagline)
            </h4>
            <div className="flex flex-wrap gap-8 items-center p-4 bg-neutral-2 border border-neutral-3">
              <div className="space-y-1">
                <span className="text-[10px] font-mono text-neutral-500 block">Topik 1 (Eyebrow.svg)</span>
                <Eyebrow>Kenapa pilih kami</Eyebrow>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] font-mono text-neutral-500 block">Topik 2 (Alur Proses)</span>
                <Eyebrow>Langkah-langkah</Eyebrow>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] font-mono text-neutral-500 block">Topik 3 (Panduan Konsumen)</span>
                <Eyebrow>Edukasi sebelum membeli</Eyebrow>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] font-mono text-neutral-500 block">Topik 4 (Standar Produk)</span>
                <Eyebrow>Standar keamanan pangan</Eyebrow>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] font-mono text-neutral-500 block">Topik 5 (Informasi Mitra)</span>
                <Eyebrow>Mitra toko terdekat</Eyebrow>
              </div>
            </div>
          </div>

          {/* Section 2: Dark Background Variant (Warna Logo/Icon & Teks Selalu Seragam 100%) */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#00262B]">
              2. Inverse / Dark Surface Variant (Warna Logo dan Teks Seragam 100% via bg-current)
            </h4>
            <div className="flex flex-wrap gap-8 items-center p-4 bg-[#00262B] text-white">
              <div className="space-y-1">
                <span className="text-[10px] font-mono text-white/50 block">Polar Green Accent (Logo & Teks Sama)</span>
                <Eyebrow color="text-[#ABFFAE]">
                  Kenapa pilih kami
                </Eyebrow>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] font-mono text-white/50 block">White Accent (Logo & Teks Sama)</span>
                <Eyebrow color="text-white">
                  Edukasi sebelum membeli
                </Eyebrow>
              </div>
            </div>
          </div>

          {/* Section 3: Visual Comparison with original Eyebrow.svg */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#00262B]">
              3. Verifikasi Visual vs components/Eyebrow.svg
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 bg-white border border-neutral-3">
                <span className="text-[11px] font-mono text-neutral-500 block mb-2">Original SVG (components/Eyebrow.svg)</span>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/assets/Eyebrow.svg" alt="Original Eyebrow SVG" className="h-[18px] w-auto" />
              </div>
              <div className="p-4 bg-white border border-neutral-3">
                <span className="text-[11px] font-mono text-neutral-500 block mb-2">React Component (&lt;Eyebrow&gt;)</span>
                <Eyebrow>Kenapa pilih kami</Eyebrow>
              </div>
            </div>
          </div>
        </div>

        {/* Pattern Map Component Showcase */}
        <div className="p-6 bg-white border border-neutral-4 space-y-6 rounded-none">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-neutral-3 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 text-xs font-semibold bg-[#00262B] text-white">
                  components/PatternMap.tsx
                </span>
                <p className="font-satoshi font-bold text-base text-[#00262B]">
                  Komponen Pattern Map (Peta Sebaran Mitra & Wilayah)
                </p>
              </div>
              <p className="text-xs text-[#546E71] mt-1 font-satoshi">
                Spesifikasi presisi dari <code className="text-[#00262B] font-mono">page/Home.svg</code> (Hero Frame 10006: W 1036px, H 395px). Murni tanpa border pattern (borderless) dan tanpa border circle pada area dot.
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs font-mono text-neutral-600 bg-neutral-100 px-3 py-1.5 border border-neutral-300 self-start sm:self-auto">
              <span>Dimensi: 1036 x 395 px</span>
              <span>•</span>
              <span>Rasio: 2.62 : 1</span>
            </div>
          </div>

          {/* 1. Default Pattern Map with 4 Dot Areas Hover Effect */}
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#00262B]">
                1. Demo Interaktif: 4 Dot Area Mitra (Hover Per Area)
              </h4>
              <span className="text-[11px] font-mono text-[#00262B] bg-[#ABFFAE] px-2 py-0.5 self-start sm:self-auto">
                Mode: 4 Dot Area Terarah (#00262B)
              </span>
            </div>
            <p className="text-xs text-[#546E71]">
              Arahkan kursor ke masing-masing dari <strong>4 titik area mitra</strong>: hanya dot pada area/cluster yang dihover yang akan berubah menjadi warna dark-hijau (<code className="font-mono text-[#00262B]">#00262B</code>), sementara dot di luar cluster tetap dalam status samar.
            </p>
            <div className="p-4 sm:p-6 bg-neutral-50 border border-neutral-200">
              <PatternMap interactionMode="hover-individual" areaRadius={85} />
            </div>
          </div>

          {/* 2. Daftar 4 Dot Area yang Terdaftar */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#00262B]">
              2. Rincian 4 Dot Area Mitra Nokoribite
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="p-3 bg-neutral-50 border border-neutral-300 space-y-1 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#00262B]">Area 1 (Dago)</span>
                  <span className="text-[10px] font-mono text-neutral-500">X: 25% | Y: 38%</span>
                </div>
                <p className="font-medium text-neutral-800">Superindo Dago</p>
                <span className="text-[11px] text-[#546E71] block">Roti & Bakery Segar (800 m)</span>
              </div>

              <div className="p-3 bg-neutral-50 border border-neutral-300 space-y-1 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#00262B]">Area 2 (Pusat)</span>
                  <span className="text-[10px] font-mono text-neutral-500">X: 46% | Y: 52%</span>
                </div>
                <p className="font-medium text-neutral-800">Bakery Artisanal</p>
                <span className="text-[11px] text-[#546E71] block">Donat & Pastry (1.2 km)</span>
              </div>

              <div className="p-3 bg-neutral-50 border border-neutral-300 space-y-1 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#00262B]">Area 3 (Gatsu)</span>
                  <span className="text-[10px] font-mono text-neutral-500">X: 68% | Y: 40%</span>
                </div>
                <p className="font-medium text-neutral-800">Alfamidi Gatsu</p>
                <span className="text-[11px] text-[#546E71] block">Siap Santap (1.5 km)</span>
              </div>

              <div className="p-3 bg-neutral-50 border border-neutral-300 space-y-1 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#00262B]">Area 4 (Buah Batu)</span>
                  <span className="text-[10px] font-mono text-neutral-500">X: 80% | Y: 64%</span>
                </div>
                <p className="font-medium text-neutral-800">Buah Batu Mart</p>
                <span className="text-[11px] text-[#546E71] block">Katering & Roti (2.1 km)</span>
              </div>
            </div>
          </div>

          {/* 3. Varian Kedua: 4 Area Aktif Bersamaan Saat Peta Dihover */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#00262B]">
              3. Varian: 4 Dot Area Menyala Bersamaan Saat Peta Dihover
            </h4>
            <p className="text-xs text-[#546E71]">
              Arahkan kursor ke bagian mana saja pada peta: keempat (4) dot area mitra akan serempak bertransisi ke warna dark-hijau (<code className="font-mono text-[#00262B]">#00262B</code>).
            </p>
            <div className="p-4 sm:p-6 bg-neutral-50 border border-neutral-200">
              <PatternMap interactionMode="hover-any" areaRadius={80} />
            </div>
          </div>

          {/* 3. Spesifikasi Teknis */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="p-3 bg-neutral-50 border border-neutral-200 text-xs space-y-1">
              <span className="font-bold text-[#00262B] block">Sharp Border</span>
              <p className="text-neutral-600">Container dengan <code className="font-mono">border-[#E5E5E5] rounded-none</code> tanpa radius melengkung.</p>
            </div>
            <div className="p-3 bg-neutral-50 border border-neutral-200 text-xs space-y-1">
              <span className="font-bold text-[#00262B] block">Responsive Scaling</span>
              <p className="text-neutral-600">Skalabilitas penuh dari mobile hingga desktop 1440px tanpa distorsi dot matrix.</p>
            </div>
            <div className="p-3 bg-neutral-50 border border-neutral-200 text-xs space-y-1">
              <span className="font-bold text-[#00262B] block">Asset Sumber</span>
              <p className="text-neutral-600">Vector SVG murni <code className="font-mono">/assets/map-base.svg</code> & high-res raster <code className="font-mono">/assets/map-base.png</code>.</p>
            </div>
          </div>
        </div>

        {/* Stats Section Showcase Card (GSAP Counter 0 to target) */}
        <div className="p-6 bg-white border border-neutral-4 space-y-6 rounded-none">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-neutral-3 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 text-xs font-semibold bg-[#00262B] text-white">
                  components/StatsSection.tsx
                </span>
                <p className="font-satoshi font-bold text-base text-[#00262B]">
                  Komponen Stats (Animasi Counter Angka 0 ke Target)
                </p>
              </div>
              <p className="text-xs text-[#546E71] mt-1 font-satoshi">
                Data resmi dari <strong>Kajian Komprehensif Food Loss and Waste Bappenas RI</strong> dengan heading ukuran <strong>h5/h6 (text-xl sm:text-2xl)</strong> dan animasi counter angka mulai dari 0 hingga nilai akhir saat discroll ke layar menggunakan <strong>GSAP ScrollTrigger</strong>.
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs font-mono text-neutral-600 bg-neutral-100 px-3 py-1.5 border border-neutral-300 self-start sm:self-auto">
              <span>Sumber: Bappenas FLW Study</span>
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#00262B]">
              Preview Interaktif Komponen Stats Section
            </h4>
            <div className="border border-neutral-200 overflow-hidden">
              <StatsSection />
            </div>
          </div>
        </div>

        {/* Step Cards Switcher Showcase Card */}
        <div className="p-6 bg-white border border-neutral-4 space-y-6 rounded-none">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-neutral-3 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 text-xs font-semibold bg-[#00262B] text-[#ABFFAE]">
                  GSAP ScrollTrigger
                </span>
                <p className="font-satoshi font-bold text-base text-[#00262B]">
                  Komponen Switch Card Animasi Scroll (Card 1 - 3)
                </p>
              </div>
              <p className="text-xs text-[#546E71] mt-1 font-satoshi">
                Sesuai instruksi dan screenshot 2026: Menggunakan <strong>SVG Inline</strong> murni (<code className="font-mono text-[#00262B]">Step 1.svg</code>, <code className="font-mono text-[#00262B]">Step 2.svg</code>, <code className="font-mono text-[#00262B]">Step 3.svg</code>) dengan <strong>GSAP ScrollTrigger</strong> untuk animasi switch kartu saat halaman digulir.
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs font-mono text-neutral-600 bg-neutral-100 px-3 py-1.5 border border-neutral-300 self-start sm:self-auto">
              <span>Teknologi: SVG Inline + GSAP 3.15 + ScrollTrigger</span>
            </div>
          </div>

          {/* 1. Preview Ketiga Card Individual (Inline SVG) */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#00262B]">
              1. Komponen Kartu Individual (SVG Inline 100% Vector)
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Card 1 */}
              <div className="p-4 bg-neutral-50 border border-neutral-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#00262B]">Card 1: Step 1</span>
                  <span className="text-[10px] font-mono text-neutral-500">431 x 85 px</span>
                </div>
                <div className="bg-white border border-neutral-200 shadow-sm p-2 flex items-center justify-center">
                  <StepCard1 />
                </div>
                <p className="text-[11px] text-[#546E71]">Tahap 1: Cari Makanan di katalog dekatmu.</p>
              </div>

              {/* Card 2 */}
              <div className="p-4 bg-neutral-50 border border-neutral-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#00262B]">Card 2: Step 2</span>
                  <span className="text-[10px] font-mono text-neutral-500">431 x 85 px</span>
                </div>
                <div className="bg-white border border-neutral-200 shadow-sm p-2 flex items-center justify-center">
                  <StepCard2 />
                </div>
                <p className="text-[11px] text-[#546E71]">Tahap 2: Pesan Makanan dengan checkout instan.</p>
              </div>

              {/* Card 3 */}
              <div className="p-4 bg-neutral-50 border border-neutral-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#00262B]">Card 3: Step 3</span>
                  <span className="text-[10px] font-mono text-neutral-500">404 x 89 px</span>
                </div>
                <div className="bg-white border border-neutral-200 shadow-sm p-2 flex items-center justify-center">
                  <StepCard3 />
                </div>
                <p className="text-[11px] text-[#546E71]">Tahap 3: Ambil makanan di toko sebelum batas waktu.</p>
              </div>
            </div>
          </div>

          {/* 2. Fitur Switcher Live */}
          <div className="p-4 bg-neutral-50 border border-neutral-200 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#00262B]">
                2. Live Implementasi pada Halaman Beranda Utama
              </h4>
              <Link
                href="/#langkah-langkah"
                className="text-xs font-satoshi font-bold text-[#00262B] underline hover:text-[#546E71]"
              >
                Buka Bagian Langkah di Beranda →
              </Link>
            </div>
            <p className="text-xs text-[#546E71]">
              Komponen <code className="font-mono text-[#00262B]">&lt;StepCardsSwitcher /&gt;</code> telah dipasang di Beranda. Ketika pengguna melakukan scroll di section tersebut, layar akan ter-pin secara otomatis dan kartu akan berganti secara halus (smooth scrub transition) dari Card 1 → Card 2 → Card 3.
            </p>
          </div>
        </div>

        {/* Education Timeline Showcase Card */}
        <div className="p-6 bg-white border border-neutral-4 space-y-6 rounded-none">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-neutral-3 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 text-xs font-semibold bg-[#00262B] text-[#ABFFAE]">
                  components/EducationTimeline.tsx
                </span>
                <p className="font-satoshi font-bold text-base text-[#00262B]">
                  Timeline Edukasi dengan Garis Tengah &amp; Penanda Kotak Scroll
                </p>
              </div>
              <p className="text-xs text-[#546E71] mt-1 font-satoshi">
                Section &quot;Cek sebelum membeli dan saat mengambil&quot; dengan garis timeline vertikal di tengah, penanda kotak tajam bergaya Eyebrow yang bergerak turun mengikuti scroll (GSAP ScrollTrigger scrub), serta 4 langkah standar KLIK.
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs font-mono text-neutral-600 bg-neutral-100 px-3 py-1.5 border border-neutral-300 self-start sm:self-auto">
              <span>Scroll-Driven Scrub Animation</span>
            </div>
          </div>

          <div className="border border-neutral-200 overflow-hidden">
            <EducationTimeline />
          </div>
        </div>

        {/* Brand Assets, Icons & Photography Showcase Card */}
        <div className="p-6 bg-white border border-neutral-4 space-y-6 rounded-none">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-neutral-3 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 text-xs font-semibold bg-[#00262B] text-[#ABFFAE]">
                  Asset Inventory
                </span>
                <p className="font-satoshi font-bold text-base text-[#00262B]">
                  Galeri Aset: Gambar, Icon, Foto, dan Logo Resmi
                </p>
              </div>
              <p className="text-xs text-[#546E71] mt-1 font-satoshi">
                Seluruh aset visual berkualitas tinggi yang baru ditambahkan ke folder <code className="font-mono text-[#00262B]">components/</code> dan <code className="font-mono text-[#00262B]">public/assets/</code>.
              </p>
            </div>
          </div>

          {/* 1. Transparent Icons */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#00262B]">
              1. Official Transparent Icons (Format PNG & AVIF)
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
              {/* Donut */}
              <div className="p-4 bg-neutral-50 border border-neutral-200 flex flex-col items-center text-center space-y-2">
                <div className="w-14 h-14 flex items-center justify-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/assets/icons/donut-bakery.png" alt="Donut Bakery" className="w-12 h-12 object-contain" />
                </div>
                <div>
                  <span className="text-xs font-bold text-[#00262B] block">Donut Bakery</span>
                  <span className="text-[10px] font-mono text-neutral-500">donut-bakery.png</span>
                </div>
              </div>

              {/* Store */}
              <div className="p-4 bg-neutral-50 border border-neutral-200 flex flex-col items-center text-center space-y-2">
                <div className="w-14 h-14 flex items-center justify-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/assets/icons/store.png" alt="Store No Fill" className="w-12 h-12 object-contain" />
                </div>
                <div>
                  <span className="text-xs font-bold text-[#00262B] block">Store No-Fill</span>
                  <span className="text-[10px] font-mono text-neutral-500">store.png</span>
                </div>
              </div>

              {/* Piggy Bank */}
              <div className="p-4 bg-neutral-50 border border-neutral-200 flex flex-col items-center text-center space-y-2">
                <div className="w-14 h-14 flex items-center justify-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/assets/icons/piggy-bank.png" alt="Piggy Bank" className="w-12 h-12 object-contain" />
                </div>
                <div>
                  <span className="text-xs font-bold text-[#00262B] block">Piggy Bank</span>
                  <span className="text-[10px] font-mono text-neutral-500">piggy-bank.png</span>
                </div>
              </div>

              {/* Lightbulb */}
              <div className="p-4 bg-neutral-50 border border-neutral-200 flex flex-col items-center text-center space-y-2">
                <div className="w-14 h-14 flex items-center justify-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/assets/icons/lightbulb.png" alt="Lightbulb" className="w-12 h-12 object-contain" />
                </div>
                <div>
                  <span className="text-xs font-bold text-[#00262B] block">Lightbulb</span>
                  <span className="text-[10px] font-mono text-neutral-500">lightbulb.png</span>
                </div>
              </div>

              {/* Santap */}
              <div className="p-4 bg-neutral-50 border border-neutral-200 flex flex-col items-center text-center space-y-2">
                <div className="w-14 h-14 flex items-center justify-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/assets/icons/santap.png" alt="Santap Makanan" className="w-12 h-12 object-contain" />
                </div>
                <div>
                  <span className="text-xs font-bold text-[#00262B] block">Santap Hijau Tua</span>
                  <span className="text-[10px] font-mono text-neutral-500">santap.png</span>
                </div>
              </div>
            </div>
          </div>

          {/* 2. Photography & CTA Graphic */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#00262B]">
              2. Foto Resolusi Tinggi (CTA Section)
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 bg-neutral-50 border border-neutral-200 flex flex-col sm:flex-row items-center gap-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/assets/sandwich-girl.avif"
                  alt="Joyful Bite of a Loaded Sandwich"
                  className="w-36 h-36 object-cover border border-neutral-300 shrink-0"
                />
                <div className="space-y-1 text-xs">
                  <span className="font-bold text-[#00262B] text-sm block">Joyful Bite of a Loaded Sandwich</span>
                  <p className="text-neutral-600">Foto resmi perempuan menyantap roti/sandwich untuk CTA banner section.</p>
                  <span className="font-mono text-[10px] text-neutral-500 block">Path: /assets/sandwich-girl.avif (236 KB AVIF)</span>
                </div>
              </div>

              <div className="p-4 bg-neutral-50 border border-neutral-200 flex flex-col sm:flex-row items-center gap-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/assets/map-base.svg"
                  alt="Vector Pattern Map"
                  className="w-48 h-auto object-contain border border-neutral-300 bg-white p-2 shrink-0"
                />
                <div className="space-y-1 text-xs">
                  <span className="font-bold text-[#00262B] text-sm block">Vector Map Base (SVG)</span>
                  <p className="text-neutral-600">Peta dot-matrix sebaran toko 100% vector SVG presisi tanpa pecah.</p>
                  <span className="font-mono text-[10px] text-neutral-500 block">Path: /assets/map-base.svg (1036 x 395 px)</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Typography Showcase (Kigen 2026-11-30 Tokens) */}
      <section className="space-y-6">
        <div className="flex items-center gap-2 text-neutral-12">
          <Type className="w-5 h-5 text-primary-6" />
          <h2 className="text-headline-h5-bold">Tipografi Kigen (Satoshi Variable)</h2>
        </div>
        <div className="p-6 bg-white border border-neutral-4 space-y-6 rounded-none">
          {/* H1 */}
          <div className="space-y-1 border-b border-neutral-3 pb-4">
            <span className="text-xs font-mono text-neutral-7">.text-headline-h1-bold (80.5px, -4px)</span>
            <div className="text-headline-h1-bold text-[#00262B]">Heading H1 Bold</div>
          </div>
          {/* H2 */}
          <div className="space-y-1 border-b border-neutral-3 pb-4">
            <span className="text-xs font-mono text-neutral-7">.text-headline-h2-bold (61.5px, -2px)</span>
            <div className="text-headline-h2-bold text-[#00262B]">Heading H2 Bold</div>
          </div>
          {/* H3 */}
          <div className="space-y-1 border-b border-neutral-3 pb-4">
            <span className="text-xs font-mono text-neutral-7">.text-headline-h3-bold (47.0px, -1.5px)</span>
            <div className="text-headline-h3-bold text-[#00262B]">Heading H3 Bold</div>
          </div>
          {/* H4 */}
          <div className="space-y-1 border-b border-neutral-3 pb-4">
            <span className="text-xs font-mono text-neutral-7">.text-headline-h4-bold (35.9px, -1px)</span>
            <div className="text-headline-h4-bold text-[#00262B]">Heading H4 Bold</div>
          </div>
          {/* H5 */}
          <div className="space-y-1 border-b border-neutral-3 pb-4">
            <span className="text-xs font-mono text-neutral-7">.text-headline-h5-bold (27.4px, -1px)</span>
            <div className="text-headline-h5-bold text-[#00262B]">Heading H5 Bold</div>
          </div>
          {/* Body L */}
          <div className="space-y-1 border-b border-neutral-3 pb-4">
            <span className="text-xs font-mono text-neutral-7">.text-body-l-bold | .text-body-l-medium | .text-body-l-reguler (20.9px)</span>
            <div className="text-body-l-bold text-[#00262B]">Body Large Bold: Dompet hemat, bumi selamat.</div>
            <div className="text-body-l-medium text-neutral-9">Body Large Medium: Surplus makanan berkualitas layak santap dari ritel modern.</div>
            <div className="text-body-l-reguler text-neutral-8">Body Large Reguler: Roti dan makanan siap santap dari toko dekatmu.</div>
          </div>
          {/* Body M */}
          <div className="space-y-1 border-b border-neutral-3 pb-4">
            <span className="text-xs font-mono text-neutral-7">.text-body-m-bold | .text-body-m-medium | .text-body-m-reguler (16px)</span>
            <div className="text-body-m-bold text-[#00262B]">Body Medium Bold: Platform marketplace flash sale food rescue.</div>
            <div className="text-body-m-medium text-neutral-9">Body Medium Medium: Satu keranjang bisa berisi produk dari beberapa toko.</div>
            <div className="text-body-m-reguler text-neutral-8">Body Medium Reguler: Hanya produk yang melewati sortir resmi toko yang bisa tayang.</div>
          </div>
          {/* Body S */}
          <div className="space-y-1 border-b border-neutral-3 pb-4">
            <span className="text-xs font-mono text-neutral-7">.text-body-s-bold | .text-body-s-medium | .text-body-s-reguler (12.2px)</span>
            <div className="text-body-s-bold text-[#00262B]">Body Small Bold: *Waktu cut-off penjemputan otomatis pukul 20:00 WIB.</div>
            <div className="text-body-s-medium text-neutral-8">Body Small Medium: Pesananmu diambil sendiri langsung di toko, sesuai jam yang tertera.</div>
            <div className="text-body-s-reguler text-neutral-7">Body Small Reguler: Pastikan kemasan utuh, tidak sobek, menggembung, atau bocor.</div>
          </div>
          {/* Eyebrow & Button */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="space-y-1">
              <span className="text-xs font-mono text-neutral-7">.text-body-eyebrow (12.2px, wght 600, uppercase)</span>
              <div className="text-body-eyebrow text-[#00262B] uppercase tracking-wider">
                EYEBROW: KENAPA PILIH KAMI
              </div>
            </div>
            <div className="space-y-1">
              <span className="text-xs font-mono text-neutral-7">.text-body-button (14px, wght 500)</span>
              <div>
                <button className="text-body-button px-5 py-2.5 rounded-none bg-[#00262B] text-white hover:bg-[#00383F] transition">
                  Tombol (.text-body-button)
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Color Palette Showcase */}
      <section className="space-y-6">
        <div className="flex items-center gap-2 text-neutral-12">
          <Palette className="w-5 h-5 text-primary-6" />
          <h2 className="text-headline-h5-semi-bold">Color Palette Swatches</h2>
        </div>

        {/* Primary */}
        <div className="space-y-2">
          <h3 className="text-body-m-semi-bold text-neutral-10">Primary Palette (Brand Blue)</h3>
          <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
            {primaryShades.map((s) => (
              <div key={s} className="space-y-1 text-center">
                <div
                  className="h-12 rounded-radius-8 border border-neutral-4"
                  style={{ backgroundColor: `var(--primary-${s})` }}
                />
                <span className="text-xs font-mono text-neutral-7">{s}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Dark Green (Sustainability) */}
        <div className="space-y-2">
          <h3 className="text-body-m-semi-bold text-neutral-10">Dark Green (Food Rescue Theme)</h3>
          <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
            {darkGreenShades.map((s) => (
              <div key={s} className="space-y-1 text-center">
                <div
                  className="h-12 rounded-radius-8 border border-neutral-4"
                  style={{ backgroundColor: `var(--dark-green-${s})` }}
                />
                <span className="text-xs font-mono text-neutral-7">{s}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Polar Green (Success) & Dust Red (Danger/H-0) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="space-y-2">
            <h3 className="text-body-m-semi-bold text-neutral-10">Polar Green (Status / QC Pass)</h3>
            <div className="grid grid-cols-5 gap-2">
              {polarGreenShades.slice(0, 5).map((s) => (
                <div key={s} className="space-y-1 text-center">
                  <div
                    className="h-10 rounded-radius-6 border border-neutral-4"
                    style={{ backgroundColor: `var(--polar-green-${s})` }}
                  />
                  <span className="text-xs font-mono text-neutral-7">{s}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <h3 className="text-body-m-semi-bold text-neutral-10">Dust Red (Critical / Warning H-0)</h3>
            <div className="grid grid-cols-5 gap-2">
              {dustRedShades.slice(0, 5).map((s) => (
                <div key={s} className="space-y-1 text-center">
                  <div
                    className="h-10 rounded-radius-6 border border-neutral-4"
                    style={{ backgroundColor: `var(--dust-red-${s})` }}
                  />
                  <span className="text-xs font-mono text-neutral-7">{s}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Volcano (Discount urgency) */}
        <div className="space-y-2">
          <h3 className="text-body-m-semi-bold text-neutral-10">Volcano (Flash Sale Discount Urgency)</h3>
          <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
            {volcanoShades.map((s) => (
              <div key={s} className="space-y-1 text-center">
                <div
                  className="h-12 rounded-radius-8 border border-neutral-4"
                  style={{ backgroundColor: `var(--volcano-${s})` }}
                />
                <span className="text-xs font-mono text-neutral-7">{s}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Neutral */}
        <div className="space-y-2">
          <h3 className="text-body-m-semi-bold text-neutral-10">Neutral Palette</h3>
          <div className="grid grid-cols-7 sm:grid-cols-13 gap-1.5">
            {neutralShades.map((s) => (
              <div key={s} className="space-y-1 text-center">
                <div
                  className="h-10 rounded-radius-6 border border-neutral-4"
                  style={{ backgroundColor: `var(--neutral-${s})` }}
                />
                <span className="text-xs font-mono text-neutral-7">{s}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
