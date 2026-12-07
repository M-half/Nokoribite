"use client";

import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export interface StatsSectionProps {
  className?: string;
}

/**
 * StatsSection Component (1.2 STATS SECTION)
 * Mengikuti spesifikasi:
 * 1. Hanya 2 jenis teks:
 *    - Heading (h5): Angka statistik (Rp107-346 triliun, 23-48 juta ton, 61-125 juta orang)
 *    - Deskripsi (p): Penjelasan ringkas copywriting
 * 2. Animasi angka:
 *    - Tidak berjalan pas launch (page load di posisi atas)
 *    - Berjalan saat pengguna mulai menggulir (scroll) mendekati section sebelum disorot penuh di tengah layar
 * 3. Ukuran heading h5/h6: text-xl sm:text-2xl font-satoshi font-bold text-[#00262B]
 */
export function StatsSection({ className = "" }: StatsSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const stat1Ref = useRef<HTMLHeadingElement>(null);
  const stat2Ref = useRef<HTMLHeadingElement>(null);
  const stat3Ref = useRef<HTMLHeadingElement>(null);
  const card1Ref = useRef<HTMLDivElement>(null);
  const card2Ref = useRef<HTMLDivElement>(null);
  const card3Ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    gsap.registerPlugin(ScrollTrigger);

    const section = sectionRef.current;
    const stat1 = stat1Ref.current;
    const stat2 = stat2Ref.current;
    const stat3 = stat3Ref.current;

    if (!section || !stat1 || !stat2 || !stat3) return;

    const ctx = gsap.context(() => {
      let hasPlayed = false;

      // Function to run the count-up animation from 0 to targets
      const runCounterAnimation = () => {
        if (hasPlayed) return;
        hasPlayed = true;

        const counters = {
          s1A: 0,
          s1B: 0,
          s2A: 0,
          s2B: 0,
          s3A: 0,
          s3B: 0,
        };

        const tl = gsap.timeline();

        // Subtle entrance fade
        tl.fromTo(
          [card1Ref.current, card2Ref.current, card3Ref.current],
          { opacity: 0.5, y: 12 },
          { opacity: 1, y: 0, duration: 0.45, stagger: 0.1, ease: "power2.out" }
        );

        // Smooth number rolling from 0 to target
        tl.to(
          counters,
          {
            s1A: 107,
            s1B: 346,
            s2A: 23,
            s2B: 48,
            s3A: 61,
            s3B: 125,
            duration: 2.0,
            ease: "power2.out",
            onUpdate: () => {
              if (stat1) {
                stat1.textContent = `Rp${Math.round(counters.s1A)}-${Math.round(counters.s1B)} triliun`;
              }
              if (stat2) {
                stat2.textContent = `${Math.round(counters.s2A)}-${Math.round(counters.s2B)} juta ton`;
              }
              if (stat3) {
                stat3.textContent = `${Math.round(counters.s3A)}-${Math.round(counters.s3B)} juta orang`;
              }
            },
          },
          "-=0.25"
        );
      };

      // Set initial state at 0
      stat1.textContent = "Rp0-0 triliun";
      stat2.textContent = "0-0 juta ton";
      stat3.textContent = "0-0 juta orang";

      // Trigger condition:
      // Pastikan BUKAN pas launch (tidak trigger otomatis saat pengguna masih di posisi teratas scrollY === 0)
      // Memicu animasi saat user mulai scroll turun mendekati section (top 65%)
      const st = ScrollTrigger.create({
        trigger: section,
        start: "top 65%",
        onEnter: () => {
          if (window.scrollY < 40) {
            // Jika halaman baru launch di paling atas, tunggu hingga user mulai melakukan scroll
            const handleScroll = () => {
              if (window.scrollY > 40) {
                window.removeEventListener("scroll", handleScroll);
                runCounterAnimation();
              }
            };
            window.addEventListener("scroll", handleScroll, { passive: true });
          } else {
            runCounterAnimation();
          }
        },
      });

      return () => {
        st.kill();
      };
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className={`bg-[#FAFAFA] border-y border-neutral-4 py-12 md:py-14 rounded-none ${className}`}
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-[128px]">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12 lg:gap-16 text-center">
          {/* Stat 1: Nilai Kerugian Ekonomi */}
          <div
            ref={card1Ref}
            className="flex flex-col items-center justify-center text-center space-y-2 group"
          >
            <h5
              ref={stat1Ref}
              className="text-xl sm:text-2xl font-satoshi font-bold text-[#00262B] tracking-tight tabular-nums leading-tight transition-colors duration-200"
            >
              Rp107-346 triliun
            </h5>
            <p className="text-xs sm:text-sm text-[#546E71] font-satoshi leading-normal">
              Perkiraan kerugian food waste
            </p>
          </div>

          {/* Stat 2: Volume Sampah Makanan Nasional */}
          <div
            ref={card2Ref}
            className="flex flex-col items-center justify-center text-center space-y-2 group"
          >
            <h5
              ref={stat2Ref}
              className="text-xl sm:text-2xl font-satoshi font-bold text-[#00262B] tracking-tight tabular-nums leading-tight transition-colors duration-200"
            >
              23-48 juta ton
            </h5>
            <p className="text-xs sm:text-sm text-[#546E71] font-satoshi leading-normal">
              Timbulan makanan terbuang per tahun
            </p>
          </div>

          {/* Stat 3: Dampak Sosial & Kemanusiaan */}
          <div
            ref={card3Ref}
            className="flex flex-col items-center justify-center text-center space-y-2 group"
          >
            <h5
              ref={stat3Ref}
              className="text-xl sm:text-2xl font-satoshi font-bold text-[#00262B] tracking-tight tabular-nums leading-tight transition-colors duration-200"
            >
              61-125 juta orang
            </h5>
            <p className="text-xs sm:text-sm text-[#546E71] font-satoshi leading-normal">
              Bisa diberi makan dari sisa pangan
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
