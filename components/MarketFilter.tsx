"use client";

import React, { useState } from "react";

export type MarketSortOption = "default" | "harga-termurah" | "sisa-waktu";

export interface MarketFilterValue {
  categories: string[];
  remainingTime: number;
  locations: string[];
  minPrice: string;
  maxPrice: string;
  sortBy?: MarketSortOption;
}

export interface MarketFilterProps {
  /** Daftar opsi kategori */
  categories?: string[];
  /** Daftar opsi lokasi */
  locations?: string[];
  /** Nilai awal filter */
  initialValue?: Partial<MarketFilterValue>;
  /** Nilai terkontrol (opsional) */
  value?: MarketFilterValue;
  /** Callback setiap ada perubahan nilai filter */
  onChange?: (value: MarketFilterValue) => void;
  /** Callback saat tombol "Terapkan sekarang" diklik */
  onApply?: (value: MarketFilterValue) => void;
  /** Batas minimum slider sisa waktu */
  minTime?: number;
  /** Batas maksimum slider sisa waktu */
  maxTime?: number;
  /** Satuan label sisa waktu (default "%") */
  timeUnit?: string;
  /** Kelas CSS tambahan */
  className?: string;
}

export const DEFAULT_SORT_OPTIONS: { value: MarketSortOption; label: string }[] = [
  { value: "default", label: "Rekomendasi" },
  { value: "harga-termurah", label: "Harga Termurah" },
  { value: "sisa-waktu", label: "Sisa Waktu Ambil" },
];

export const DEFAULT_CATEGORIES = ["Bakery", "Ready to Eat"];

export const DEFAULT_LOCATIONS = [
  "Kab. Tangerang",
  "Kota Tangerang",
  "Kota Tangerang Selatan",
  "Jakarta Barat",
  "Jakarta Pusat",
  "Jakarta Utara",
  "Jakarta Timur",
  "Jakarta Selatan",
];

/**
 * MarketFilter — Komponen filter sidebar untuk halaman market Nokoribite.
 * Mengikuti desain `components/Filter.svg` (277px, sharp corners, #00262B & #E6E9EA).
 */
export function MarketFilter({
  categories = DEFAULT_CATEGORIES,
  locations = DEFAULT_LOCATIONS,
  initialValue,
  value,
  onChange,
  onApply,
  minTime = 0,
  maxTime = 100,
  timeUnit = "%",
  className = "",
}: MarketFilterProps) {
  const [internalValue, setInternalValue] = useState<MarketFilterValue>({
    categories: initialValue?.categories ?? [],
    remainingTime: initialValue?.remainingTime ?? 50,
    locations: initialValue?.locations ?? ["Kab. Tangerang"],
    minPrice: initialValue?.minPrice ?? "",
    maxPrice: initialValue?.maxPrice ?? "",
    sortBy: initialValue?.sortBy ?? "default",
  });

  const current = value ?? internalValue;

  const updateFilter = (patch: Partial<MarketFilterValue>) => {
    const next: MarketFilterValue = { ...current, ...patch };
    if (!value) {
      setInternalValue(next);
    }
    onChange?.(next);
  };

  const toggleItem = (list: string[], item: string): string[] =>
    list.includes(item) ? list.filter((i) => i !== item) : [...list, item];

  const clampedTime = Math.min(maxTime, Math.max(minTime, current.remainingTime));
  const timePercent =
    maxTime > minTime ? ((clampedTime - minTime) / (maxTime - minTime)) * 100 : 0;

  return (
    <aside
      aria-label="Filter Produk Market"
      className={`w-full max-w-[277px] bg-white p-4 font-satoshi rounded-none ${className}`.trim()}
    >
      {/* Header */}
      <h2 className="text-[26px] leading-8 font-medium text-[#00262B] tracking-tight">
        Filter
      </h2>

      {/* Kategori */}
      <div className="mt-7">
        <h3 className="text-[15px] leading-5 font-medium text-[#00262B]">
          Kategori
        </h3>
        <div className="mt-4 flex flex-wrap gap-2">
          {categories.map((cat) => {
            const active = current.categories.includes(cat);
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  updateFilter({
                    categories: toggleItem(current.categories, cat),
                  })
                }
                className={`h-[26px] px-2.5 text-[12px] leading-none font-medium rounded-none transition-colors cursor-pointer ${
                  active
                    ? "bg-[#00262B] text-white"
                    : "bg-[#E6E9EA] text-[#00262B] hover:bg-[#D5DADD]"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      <hr className="my-6 border-0 border-t border-neutral-4" />

      {/* Sisa Waktu */}
      <div>
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-[15px] leading-5 font-medium text-[#00262B]">
            Sisa waktu
          </h3>
          <span className="text-[11px] text-[#546E71] tabular-nums">
            {clampedTime}{timeUnit}
          </span>
        </div>

        <div className="mt-4 flex items-center gap-3">
          <span className="text-[13px] leading-none text-[#121217] tabular-nums shrink-0">
            {minTime}
          </span>

          <div className="relative flex-1 h-5 flex items-center">
            {/* Track Background */}
            <div className="w-full h-2 bg-[#EBEBEF] relative">
              {/* Filled Track */}
              <div
                className="h-full bg-[#00262B]"
                style={{ width: `${timePercent}%` }}
              />
            </div>

            {/* Visual Thumb */}
            <div
              className="pointer-events-none absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-[19px] h-[19px] rounded-full bg-white border border-[#D1D1DB] shadow-[0_1px_2px_rgba(18,18,23,0.06),0_1px_3px_rgba(18,18,23,0.1)]"
              style={{ left: `${timePercent}%` }}
            />

            {/* Accessible Native Range Input */}
            <input
              type="range"
              min={minTime}
              max={maxTime}
              value={clampedTime}
              aria-label="Sisa waktu"
              onChange={(e) =>
                updateFilter({ remainingTime: Number(e.target.value) })
              }
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
          </div>

          <span className="text-[13px] leading-none text-[#121217] tabular-nums shrink-0">
            {maxTime}
          </span>
        </div>
      </div>

      <hr className="my-6 border-0 border-t border-neutral-4" />

      {/* Lokasi */}
      <div>
        <h3 className="text-[15px] leading-5 font-medium text-[#00262B]">
          Lokasi
        </h3>
        <div className="mt-4 flex flex-wrap gap-2">
          {locations.map((loc) => {
            const active = current.locations.includes(loc);
            return (
              <button
                key={loc}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  updateFilter({
                    locations: toggleItem(current.locations, loc),
                  })
                }
                className={`h-[26px] px-2.5 text-[12px] leading-none font-medium rounded-none transition-colors cursor-pointer ${
                  active
                    ? "bg-[#00262B] text-white"
                    : "bg-[#E6E9EA] text-[#00262B] hover:bg-[#D5DADD]"
                }`}
              >
                {loc}
              </button>
            );
          })}
        </div>
      </div>

      <hr className="my-6 border-0 border-t border-neutral-4" />

      {/* Harga */}
      <div>
        <h3 className="text-[15px] leading-5 font-medium text-[#00262B]">
          Harga
        </h3>
        <div className="mt-3.5 grid grid-cols-2 gap-4">
          <label className="block">
            <span className="block text-[12px] leading-4 text-[#546E71] mb-1.5">
              Harga Minimal
            </span>
            <input
              type="number"
              min={0}
              inputMode="numeric"
              placeholder="0"
              value={current.minPrice}
              onChange={(e) => updateFilter({ minPrice: e.target.value })}
              className="w-full h-[26px] px-2 bg-[#FAFAFA] border border-neutral-4 rounded-none text-[12px] text-[#00262B] placeholder:text-[#BFBFBF] focus:outline-none focus:border-[#00262B]"
            />
          </label>

          <label className="block">
            <span className="block text-[12px] leading-4 text-[#546E71] mb-1.5">
              Harga Maksimal
            </span>
            <input
              type="number"
              min={0}
              inputMode="numeric"
              placeholder="100000"
              value={current.maxPrice}
              onChange={(e) => updateFilter({ maxPrice: e.target.value })}
              className="w-full h-[26px] px-2 bg-[#FAFAFA] border border-neutral-4 rounded-none text-[12px] text-[#00262B] placeholder:text-[#BFBFBF] focus:outline-none focus:border-[#00262B]"
            />
          </label>
        </div>
      </div>

      <hr className="my-6 border-0 border-t border-neutral-4" />

      {/* Urutkan */}
      <div>
        <h3 className="text-[15px] leading-5 font-medium text-[#00262B]">
          Urutkan
        </h3>
        <div className="mt-4 flex flex-wrap gap-2">
          {DEFAULT_SORT_OPTIONS.map((opt) => {
            const active = (current.sortBy ?? "default") === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                aria-pressed={active}
                onClick={() => updateFilter({ sortBy: opt.value })}
                className={`h-[26px] px-2.5 text-[12px] leading-none font-medium rounded-none transition-colors cursor-pointer ${
                  active
                    ? "bg-[#00262B] text-white"
                    : "bg-[#E6E9EA] text-[#00262B] hover:bg-[#D5DADD]"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Submit Button */}
      <button
        type="button"
        onClick={() => onApply?.(current)}
        className="mt-6 w-full h-[38px] bg-[#00262B] text-white text-[12px] font-medium rounded-none hover:bg-[#335155] active:bg-[#193B3F] transition-colors flex items-center justify-center cursor-pointer"
      >
        Terapkan sekarang
      </button>
    </aside>
  );
}
