import type { Metadata } from "next";
import Link from "next/link";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { PatternMap } from "@/components/PatternMap";
import { StepCardsSwitcher } from "@/components/StepCardsSwitcher";
import { StatsSection } from "@/components/StatsSection";
import { EducationTimeline } from "@/components/EducationTimeline";

export const metadata: Metadata = {
  title: "Nokoribite | Makanan Hemat, Bumi Selamat",
  description:
    "Roti dan makanan siap santap yang kedaluwarsa besok dari minimarket dan supermarket, diskon 50-70%. Pesan, ambil sendiri, tanpa ongkir. #SaveOurFoods",
};

export default function HomePage() {
  return (
    <div className="space-y-0 overflow-hidden bg-white font-satoshi text-[#00262B]">
      {/* ======================================================== */}
      {/* 1.1 HERO SECTION (y=0 - 777)                             */}
      {/* ======================================================== */}
      <section className="pt-14 pb-16 max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-[128px]">
        <div className="text-center max-w-3xl mx-auto space-y-6">
          {/* Eyebrow & Headline */}
          <div className="space-y-4 flex flex-col items-center">
            <Eyebrow>Nokoribite</Eyebrow>
            <h1 className="text-5xl sm:text-6xl lg:text-[72px] font-satoshi font-bold leading-[1.05] text-[#00262B] tracking-tight">
              Dompet selamat. <br />
              Bumi selamat
            </h1>
          </div>

          {/* Sub-headline */}
          <p className="text-sm sm:text-base text-[#546E71] max-w-xl mx-auto font-normal leading-relaxed">
            Roti dan makanan siap santap dari toko dekatmu, harga lebih rendah. <br className="hidden sm:inline" />
            Diskon, bukan drama. Ambil, bukan antar. Sortir resmi, siap santap.
          </p>

          {/* Buttons: Sharp rounded-none */}
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <Link
              href="/consumer/home"
              className="w-[157px] h-10 bg-[#00262B] text-white text-xs font-bold rounded-none flex items-center justify-center hover:bg-[#335155] active:bg-[#193B3F] transition-all duration-150"
            >
              Selamatkan sekarang
            </Link>
            <Link
              href="#langkah-langkah"
              className="w-[120px] h-10 bg-white text-[#00262B] text-xs font-bold rounded-none flex items-center justify-center hover:bg-[#E6E9EA] active:bg-[#D5DADD] shadow-none transition-all duration-150"
            >
              Lihat cara kerja
            </Link>
          </div>
        </div>

        {/* Map Base Graphic: Matching SVG frame 10006 w=1036 h=395 */}
        <PatternMap className="mt-12" />
      </section>

      {/* ======================================================== */}
      {/* 1.2 STATS SECTION (Animated GSAP Counter from 0 to targets) */}
      {/* ======================================================== */}
      <StatsSection />

      {/* ======================================================== */}
      {/* 1.3 LANGKAH-LANGKAH (GSAP ScrollTrigger Card Switcher)   */}
      {/* ======================================================== */}
      <StepCardsSwitcher id="langkah-langkah" />

      {/* ======================================================== */}
      {/* 1.4 KENAPA PILIH KAMI (y=1626 - 2445, 2x2 Grid, sharp)   */}
      {/* ======================================================== */}
      <section className="py-24 max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-[128px]">
        <div className="space-y-12">
          {/* Eyebrow & Headline */}
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <Eyebrow>Kenapa pilih kami</Eyebrow>
            <h2 className="text-4xl sm:text-5xl font-satoshi font-bold text-[#00262B] leading-tight">
              Kantong hemat, <br />
              bumi lega. Tanpa ribet.
            </h2>
          </div>

          {/* 2x2 Grid Container with Divider Lines: Exact rect x=128.5 y=1920.5 w=1183 h=443 */}
          <div className="max-w-[1183px] mx-auto bg-[#FAFAFA] border border-neutral-4 rounded-none">
            {/* Top Row: Aman & Praktis */}
            <div className="grid grid-cols-1 md:grid-cols-2 border-b border-neutral-4">
              {/* Box 1: Aman */}
              <div className="p-8 sm:p-12 space-y-4 border-b md:border-b-0 md:border-r border-neutral-4 flex flex-col justify-between">
                <div className="flex items-start justify-between">
                  <h3 className="font-satoshi font-bold text-2xl text-[#00262B]">
                    Aman
                  </h3>
                  <img
                    src="/assets/icons/donut-bakery.png"
                    alt="Aman"
                    className="w-14 h-14 object-contain shrink-0"
                  />
                </div>
                <p className="text-sm text-[#546E71] leading-relaxed max-w-sm">
                  Hanya produk belum kedaluwarsa (kedaluwarsa besok) yang melewati sortir resmi toko yang bisa tayang di Nokoribite.
                </p>
              </div>

              {/* Box 2: Praktis */}
              <div className="p-8 sm:p-12 space-y-4 flex flex-col justify-between">
                <div className="flex items-start justify-between">
                  <h3 className="font-satoshi font-bold text-2xl text-[#00262B]">
                    Praktis
                  </h3>
                  <img
                    src="/assets/icons/lightbulb.png"
                    alt="Praktis"
                    className="w-14 h-14 object-contain shrink-0"
                  />
                </div>
                <p className="text-sm text-[#546E71] leading-relaxed max-w-sm">
                  Satu keranjang bisa berisi produk dari beberapa toko, dan semuanya selesai dalam satu kali checkout
                </p>
              </div>
            </div>

            {/* Bottom Row: Mandiri & Hemat */}
            <div className="grid grid-cols-1 md:grid-cols-2">
              {/* Box 3: Mandiri */}
              <div className="p-8 sm:p-12 space-y-4 border-b md:border-b-0 md:border-r border-neutral-4 flex flex-col justify-between">
                <div className="flex items-start justify-between">
                  <h3 className="font-satoshi font-bold text-2xl text-[#00262B]">
                    Mandiri
                  </h3>
                  <img
                    src="/assets/icons/store.png"
                    alt="Mandiri"
                    className="w-14 h-14 object-contain shrink-0"
                  />
                </div>
                <p className="text-sm text-[#546E71] leading-relaxed max-w-sm">
                  Pesananmu diambil sendiri langsung di toko, sesuai jam yang tertera.
                </p>
              </div>

              {/* Box 4: Hemat */}
              <div className="p-8 sm:p-12 space-y-4 flex flex-col justify-between">
                <div className="flex items-start justify-between">
                  <h3 className="font-satoshi font-bold text-2xl text-[#00262B]">
                    Hemat
                  </h3>
                  <img
                    src="/assets/icons/piggy-bank.png"
                    alt="Hemat"
                    className="w-14 h-14 object-contain shrink-0"
                  />
                </div>
                <p className="text-sm text-[#546E71] leading-relaxed max-w-sm">
                  Roti dan makanan siap santap berkualitas dengan diskon 50-70% dari harga normal.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ======================================================== */}
      {/* 1.5 EDUKASI SEBELUM MEMBELI (Timeline dengan garis tengah & kotak scroll) */}
      {/* ======================================================== */}
      <EducationTimeline />

      {/* ======================================================== */}
      {/* 1.6 FINAL CTA (1184x471, bg=#ABFFAE, full-bleed image)   */}
      {/* ======================================================== */}
      <section className="py-20 max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-[128px]">
        {/* Card: rect w=1184 h=471 fill=#ABFFAE sharp rounded-none overflow-hidden */}
        <div className="relative w-full max-w-[1184px] lg:h-[471px] mx-auto bg-[#ABFFAE] rounded-none overflow-hidden flex flex-col lg:block">
          {/* Left Content (x=80, vertically centered per CTA section.svg) */}
          <div className="relative z-10 px-8 pt-10 pb-4 sm:px-14 sm:pt-14 lg:p-0 lg:pl-[80px] lg:h-full lg:flex lg:flex-col lg:justify-center lg:max-w-[520px]">
            <Eyebrow>Selalu pilih nokoribite</Eyebrow>

            <h2 className="mt-4 text-4xl sm:text-5xl lg:text-[47px] font-satoshi font-bold text-[#00262B] leading-[1.15] tracking-[-1.5px]">
              Sekali gigit. <br />
              Sekali selamat.
            </h2>

            <p className="mt-5 text-sm sm:text-base text-[#00262B]/80 max-w-[360px] leading-[1.45]">
              Produk 1 hari sebelum tanggal kedaluwarsa sudah menunggu di toko dekatmu. Ambil sebelum diambil orang lain, konsumsi hari ini.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-[23px]">
              <Link
                href="/consumer/home"
                className="w-[157px] h-10 bg-[#00262B] text-white text-xs font-bold rounded-none flex items-center justify-center hover:bg-[#335155] active:bg-[#193B3F] transition-all duration-150"
              >
                Selamatkan sekarang
              </Link>
              <Link
                href="#langkah-langkah"
                className="w-[120px] h-10 bg-white text-[#00262B] text-xs font-bold rounded-none flex items-center justify-center hover:bg-[#E6E9EA] active:bg-[#D5DADD] shadow-none transition-all duration-150"
              >
                Lihat cara kerja
              </Link>
            </div>
          </div>

          {/* Right Graphic: Full-bleed per CTA section.svg (rect x=409 y=-25 w=775 h=517 clipped to 1184x471) */}
          <img
            src="/assets/cta-sandwich-girl.avif"
            alt="Sekali gigit. Sekali selamat."
            className="w-full sm:w-[85%] ml-auto -mb-1 lg:mb-0 lg:absolute lg:right-0 lg:-top-[25px] lg:w-[65.46%] lg:h-[517px] object-cover object-left-top rounded-none block select-none pointer-events-none"
          />
        </div>
      </section>
    </div>
  );
}
