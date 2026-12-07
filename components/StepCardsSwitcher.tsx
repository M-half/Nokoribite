"use client";

import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { StepCard1 } from "./cards/StepCard1";
import { StepCard2 } from "./cards/StepCard2";
import { StepCard3 } from "./cards/StepCard3";
import { Eyebrow } from "./ui/Eyebrow";

export interface StepCardsSwitcherProps {
  className?: string;
  id?: string;
}

/**
 * StepCardsSwitcher Component
 * Mengikuti spesifikasi visual "How to section" (Frame 59) & screenshot di folder components:
 * - Background: Solid Polar Green (#ABFFAE), bersih tanpa border line di bawah
 * - Headline & Eyebrow: Kiri atas (x=128 pada kanvas 1440px)
 *   "Empat langkah dari scroll sampai suapan pertama"
 * - Card Stage: Terpusat di tengah kanvas (Group 2, x=495)
 * - Tampilan 1 per 1: Kartu ditampilkan satu per satu secara bergantian saat scroll:
 *   1. Awal: Card 1 "Cari Makanan" tampil sendiri
 *   2. Scroll 1: Card 1 switch out ke atas -> Card 2 "Pesan Makanan" masuk dan tampil sendiri
 *   3. Scroll 2: Card 2 switch out ke atas -> Card 3 "Ambil makanan" masuk dan tampil sendiri
 * - Animasi: GSAP ScrollTrigger ultra-smooth (pinning + smooth scrub damping 1.2)
 */
export function StepCardsSwitcher({
  className = "",
  id = "langkah-langkah",
}: StepCardsSwitcherProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const card1Ref = useRef<HTMLDivElement>(null);
  const card2Ref = useRef<HTMLDivElement>(null);
  const card3Ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    gsap.registerPlugin(ScrollTrigger);

    const container = containerRef.current;
    const card1 = card1Ref.current;
    const card2 = card2Ref.current;
    const card3 = card3Ref.current;

    if (!container || !card1 || !card2 || !card3) return;

    const ctx = gsap.context(() => {
      // Posisi awal: Hanya Card 1 yang tampil (1 per 1), Card 2 & 3 menunggu off-stage
      gsap.set(card1, { y: 0, opacity: 1, scale: 1, zIndex: 10, display: "block" });
      gsap.set(card2, { y: 40, opacity: 0, scale: 0.96, zIndex: 9, display: "block" });
      gsap.set(card3, { y: 40, opacity: 0, scale: 0.96, zIndex: 8, display: "block" });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: container,
          start: "top top",
          end: "+=2200",
          pin: true,
          scrub: 1.2, // Scrub damping halus untuk pergantian kartu yang mulus dan stabil
          anticipatePin: 1,
        },
      });

      // --- Fase 1: Card 1 ("Cari Makanan") tampil sendiri di posisi awal ---
      tl.to({}, { duration: 0.8 });

      // --- Fase 2: Switch Card 1 -> Card 2 ---
      tl.to(
        card1,
        {
          y: -60,
          opacity: 0,
          scale: 0.96,
          ease: "power2.inOut",
          duration: 1.2,
        },
        "card1To2"
      ).to(
        card2,
        {
          y: 0,
          opacity: 1,
          scale: 1,
          zIndex: 10,
          ease: "power2.out",
          duration: 1.2,
        },
        "card1To2"
      );

      // --- Fase 3: Card 2 ("Pesan Makanan") tampil sendiri dengan stabil ---
      tl.to({}, { duration: 0.8 });

      // --- Fase 4: Switch Card 2 -> Card 3 ---
      tl.to(
        card2,
        {
          y: -60,
          opacity: 0,
          scale: 0.96,
          ease: "power2.inOut",
          duration: 1.2,
        },
        "card2To3"
      ).to(
        card3,
        {
          y: 0,
          opacity: 1,
          scale: 1,
          zIndex: 10,
          ease: "power2.out",
          duration: 1.2,
        },
        "card2To3"
      );

      // --- Fase 5: Card 3 ("Ambil makanan") tampil sendiri sebelum unpinning selesai ---
      tl.to({}, { duration: 0.8 });
    }, container);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id={id}
      ref={containerRef}
      className={`w-full bg-[#ABFFAE] text-[#00262B] relative overflow-hidden select-none ${className}`}
    >
      <div className="max-w-[1440px] min-h-[640px] lg:min-h-screen mx-auto px-4 sm:px-8 lg:px-[128px] pt-12 lg:pt-16 pb-12 flex flex-col justify-between">
        {/* Frame 42: Eyebrow + Headline (Aligned to x=128 in FigCraft) */}
        <div className="space-y-3 max-w-[627px]">
          <Eyebrow color="text-[#00262B]">Langkah-langkah</Eyebrow>

          <h2 className="text-3xl sm:text-4xl lg:text-[47px] font-satoshi font-medium text-[#00262B] leading-[1.2] tracking-[-1.5px]">
            Empat langkah dari scroll <br className="hidden sm:inline" />
            sampai suapan pertama
          </h2>
        </div>

        {/* Center Stage: Card Switcher (Group 2, x=495, centered in FigCraft) */}
        <div className="w-full max-w-[431px] mx-auto my-auto py-6 flex flex-col items-center">
          {/* Card Stage: pas dengan ukuran 1 card (431x85) untuk pergantian 1 per 1 */}
          <div className="relative w-full max-w-[431px] h-[85px] sm:h-[90px] flex items-center justify-center">
            {/* Card 1: Cari Makanan (Step 1.svg) */}
            <div
              ref={card1Ref}
              className="absolute inset-0 w-full flex items-center justify-center will-change-transform drop-shadow-[0_4px_12px_rgba(0,38,43,0.06)]"
            >
              <StepCard1 className="w-full h-auto max-w-[431px]" />
            </div>

            {/* Card 2: Pesan Makanan (Step 2.svg) */}
            <div
              ref={card2Ref}
              className="absolute inset-0 w-full flex items-center justify-center will-change-transform drop-shadow-[0_4px_12px_rgba(0,38,43,0.06)]"
            >
              <StepCard2 className="w-full h-auto max-w-[431px]" />
            </div>

            {/* Card 3: Ambil makanan (Step 3.svg) */}
            <div
              ref={card3Ref}
              className="absolute inset-0 w-full flex items-center justify-center will-change-transform drop-shadow-[0_4px_12px_rgba(0,38,43,0.06)]"
            >
              <StepCard3 className="w-full h-auto max-w-[431px]" />
            </div>
          </div>
        </div>

        {/* Spacer bawah untuk menjaga vertikal balance yang pas tanpa garis/footer */}
        <div className="w-full h-4" />
      </div>
    </section>
  );
}

export default StepCardsSwitcher;
