"use client";

import React, { useState } from "react";

export interface MapDotArea {
  id: number;
  name: string;
  category: string;
  distance: string;
  /** Posisi X dalam persentase (0 - 100) */
  x: number;
  /** Posisi Y dalam persentase (0 - 100) */
  y: number;
}

export const DEFAULT_MAP_AREAS: MapDotArea[] = [
  {
    id: 1,
    name: "Mitra Superindo Dago",
    category: "Roti & Bakery • Kedaluwarsa besok",
    distance: "800 m",
    x: 25,
    y: 38,
  },
  {
    id: 2,
    name: "Mitra Bakery Artisanal",
    category: "Donat & Pastry",
    distance: "1.2 km",
    x: 46,
    y: 52,
  },
  {
    id: 3,
    name: "Mitra Alfamidi Gatsu",
    category: "Makanan Siap Santap",
    distance: "1.5 km",
    x: 68,
    y: 40,
  },
  {
    id: 4,
    name: "Mitra Buah Batu Mart",
    category: "Katering & Roti Tawar",
    distance: "2.1 km",
    x: 80,
    y: 64,
  },
];

export interface PatternMapProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string;
  /** Kontrol border pattern (default: false / tanpa border) */
  showBorder?: boolean;
  alt?: string;
  overlayPins?: boolean;
  format?: "svg" | "png";
  /** Daftar 4 dot area yang berubah warna saat dihover */
  areas?: MapDotArea[];
  /** Radius lingkaran dot area dalam piksel (default: 80px) */
  areaRadius?: number;
  /** Mode aktivasi: "hover-any" atau "hover-individual" */
  interactionMode?: "hover-any" | "hover-individual";
}

/**
 * PatternMap Component
 * Spesifikasi visual murni dari components/map-base 1.svg:
 * - Bersih tanpa border pattern (borderless) dan tanpa border circle pada dot area.
 * - 4 Dot Area bertransisi murni pada warna dot-matrixnya ke dark-hijau (#00262B) saat dihover.
 * - Elemen pin tajam (sharp rounded-none), bebas dari border lingkaran.
 */
export function PatternMap({
  className = "",
  showBorder = false,
  alt = "Peta Sebaran Mitra Toko Nokoribite",
  overlayPins = true,
  format = "svg",
  areas = DEFAULT_MAP_AREAS,
  areaRadius = 80,
  interactionMode = "hover-individual",
  ...props
}: PatternMapProps) {
  const [activeAreaId, setActiveAreaId] = useState<number | null>(null);
  const [isMapHovered, setIsMapHovered] = useState(false);

  const baseSrc = format === "svg" ? "/assets/map-base.svg" : "/assets/map-base.png";
  const hoverSrc = format === "svg" ? "/assets/map-base-hover.svg" : "/assets/map-base-hover.png";

  return (
    <div
      onMouseEnter={() => setIsMapHovered(true)}
      onMouseLeave={() => {
        setIsMapHovered(false);
        setActiveAreaId(null);
      }}
      className={`group/map relative w-full max-w-[1036px] mx-auto bg-transparent overflow-hidden rounded-none select-none ${
        showBorder ? "border border-neutral-4" : ""
      } ${className}`}
      {...props}
    >
      {/* 1. Base Map Layer (Dot-matrix samar default) */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={baseSrc}
        alt={alt}
        className="w-full h-auto object-cover rounded-none block pointer-events-none"
        loading="lazy"
        width={1036}
        height={395}
      />

      {/* 2. Empat (4) Dot Area Dark-Hijau Layer (#00262B) Tanpa Border Circle */}
      {areas.map((area) => {
        const isThisAreaActive =
          interactionMode === "hover-individual"
            ? activeAreaId === area.id
            : isMapHovered || activeAreaId === area.id;

        const radius = activeAreaId === area.id ? areaRadius * 1.3 : areaRadius;

        return (
          <div
            key={`dot-layer-${area.id}`}
            className="absolute inset-0 pointer-events-none transition-opacity duration-300 ease-out"
            style={{
              opacity: isThisAreaActive ? 1 : 0,
              maskImage: `radial-gradient(circle ${radius}px at ${area.x}% ${area.y}%, black 40%, transparent 100%)`,
              WebkitMaskImage: `radial-gradient(circle ${radius}px at ${area.x}% ${area.y}%, black 40%, transparent 100%)`,
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={hoverSrc}
              alt=""
              className="w-full h-auto object-cover rounded-none block pointer-events-none"
              width={1036}
              height={395}
            />
          </div>
        );
      })}

      {/* 3. Interactive Triggers & Pins untuk 4 Dot Area (Murni Tanpa Border Circle) */}
      {areas.map((area) => {
        const isHovered = activeAreaId === area.id;

        return (
          <div
            key={`trigger-${area.id}`}
            onMouseEnter={() => setActiveAreaId(area.id)}
            onMouseLeave={() => setActiveAreaId(null)}
            className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer z-10 flex items-center justify-center"
            style={{
              left: `${area.x}%`,
              top: `${area.y}%`,
              width: `${areaRadius * 1.8}px`,
              height: `${areaRadius * 1.8}px`,
            }}
          >
            {/* Pin Badge Indicator (Sharp rounded-none, tanpa border lingkaran) */}
            {overlayPins && (
              <div
                className={`relative transition-all duration-200 pointer-events-none ${
                  isHovered ? "scale-105 -translate-y-1" : "scale-100"
                }`}
              >
                <div
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-none transition-colors duration-200 ${
                    isHovered
                      ? "bg-[#00262B] text-white"
                      : "bg-[#00262B]/90 text-white"
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-none shrink-0 ${
                      isHovered ? "bg-[#ABFFAE] animate-pulse" : "bg-[#ABFFAE]"
                    }`}
                  />
                  <div className="flex flex-col text-left">
                    <span className="text-[11px] font-satoshi font-bold leading-tight whitespace-nowrap">
                      {area.name}
                    </span>
                    {isHovered && (
                      <span className="text-[9px] text-[#ABFFAE] font-medium leading-tight whitespace-nowrap">
                        {area.category} • {area.distance}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default PatternMap;
