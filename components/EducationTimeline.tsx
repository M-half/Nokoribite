"use client";

import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Eyebrow } from "./ui/Eyebrow";

export interface TimelineItem {
  id: string;
  title: string;
  description: string;
}

const TIMELINE_ITEMS: TimelineItem[] = [
  {
    id: "kemasan",
    title: "Kemasan",
    description: "Pastikan kemasan utuh, tidak sobek, menggembung, atau bocor",
  },
  {
    id: "label",
    title: "Label",
    description:
      "Pastikan ada nama produk, berat bersih, daftar bahan, nama dan alamat produsen",
  },
  {
    id: "izin-edar",
    title: "Izin edar",
    description:
      "Pastikan ada nomor izin edar (MD, ML, atau P-IRT) dan kode produksi",
  },
  {
    id: "kedaluwarsa",
    title: "Kedaluwarsa",
    description:
      'Pastikan tanggal atau tulisan "Baik digunakan sebelum" dan tanggal yang terbaca',
  },
];

export interface EducationTimelineProps {
  className?: string;
}

export function EducationTimeline({ className = "" }: EducationTimelineProps) {
  const containerRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressLineRef = useRef<HTMLDivElement>(null);
  const movingBoxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    gsap.registerPlugin(ScrollTrigger);

    const container = containerRef.current;
    const track = trackRef.current;
    const progressLine = progressLineRef.current;
    const movingBox = movingBoxRef.current;

    if (!container || !track || !progressLine || !movingBox) return;

    const ctx = gsap.context(() => {
      const getTravelDistance = () => {
        const trackHeight = track.offsetHeight;
        const boxHeight = movingBox.offsetHeight || 10;
        return Math.max(0, trackHeight - boxHeight);
      };

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: track,
          start: "top 65%",
          end: "bottom 65%",
          scrub: 0.35,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (progressLine) {
              progressLine.style.height = `${self.progress * 100}%`;
            }
          },
        },
      });

      tl.fromTo(
        movingBox,
        { y: 0 },
        {
          y: () => getTravelDistance(),
          ease: "none",
          duration: 1,
        }
      );
    }, container);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={containerRef}
      className={`bg-[#FAFAFA] py-20 sm:py-24 rounded-none select-none ${className}`}
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-[128px]">
        {/* Header Section (sesuai Home.svg: Eyebrow + H3 Bold tanpa subjudul tambahan) */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <Eyebrow>Edukasi sebelum membeli</Eyebrow>
          <h2 className="text-4xl sm:text-5xl lg:text-[47px] font-satoshi font-bold text-[#00262B] leading-[1.2] tracking-[-1.5px]">
            Cek sebelum membeli <br />
            dan saat mengambil
          </h2>
        </div>

        {/* Timeline Container (Home.svg: line x=745 y=2698..3509, items staggered left & right) */}
        <div className="max-w-[700px] mx-auto mt-16 sm:mt-20 relative pt-14 sm:pt-[72px] pb-2">
          {/* Vertical Track Line (#D9D9D9) + Dark Green (#00262B) Progress & Moving Square */}
          <div
            ref={trackRef}
            className="absolute top-0 bottom-0 left-4 md:left-1/2 -translate-x-1/2 w-[1.5px] bg-[#D9D9D9] z-0"
          >
            {/* Garis progress hijau tua (#00262B) */}
            <div
              ref={progressLineRef}
              className="absolute top-0 left-0 w-full bg-[#00262B] origin-top"
              style={{ height: "0%" }}
            />

            {/* Kotak penanda solid hijau tua (#00262B), tanpa hijau polar */}
            <div
              ref={movingBoxRef}
              className="absolute top-0 left-1/2 -translate-x-1/2 w-2.5 h-2.5 bg-[#00262B] rounded-none z-20 will-change-transform pointer-events-none"
              aria-label="Penanda scroll timeline"
            />
          </div>

          {/* 4 Poin Standar Pengecekan (tanpa eyebrow per poin, rata kiri sesuai Home.svg) */}
          <div className="space-y-16 sm:space-y-28 relative z-10">
            {TIMELINE_ITEMS.map((item, index) => {
              const isLeftColumn = index % 2 === 0;

              return (
                <div key={item.id} className="relative flex">
                  <div
                    className={`w-full md:w-[240px] pl-12 md:pl-0 text-left space-y-2.5 ${
                      isLeftColumn
                        ? "md:mr-[calc(50%+80px)] md:ml-auto"
                        : "md:ml-[calc(50%+88px)] md:mr-auto"
                    }`}
                  >
                    <h3 className="font-satoshi font-bold text-2xl sm:text-[27.4px] leading-[1.2] tracking-[-1px] text-[#00262B]">
                      {item.title}
                    </h3>
                    <p className="text-sm sm:text-base text-[#546E71] leading-[1.45] tracking-[-0.5px]">
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
export default EducationTimeline;