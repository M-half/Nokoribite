"use client";

import React, { useState } from "react";
import { RotateCcw, SlidersHorizontal } from "lucide-react";
import { MarketFilter, MarketFilterValue } from "./MarketFilter";

const INITIAL_FILTER: MarketFilterValue = {
  categories: [],
  remainingTime: 50,
  locations: ["Kab. Tangerang"],
  minPrice: "",
  maxPrice: "",
};

export function MarketFilterShowcase() {
  const [draft, setDraft] = useState<MarketFilterValue>(INITIAL_FILTER);
  const [applied, setApplied] = useState<MarketFilterValue | null>(null);

  const handleReset = () => {
    setDraft(INITIAL_FILTER);
    setApplied(null);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[277px_1fr] gap-6 items-start">
      {/* Exact Filter Component */}
      <div className="border border-neutral-4 bg-white mx-auto lg:mx-0 w-full max-w-[277px]">
        <MarketFilter
          value={draft}
          onChange={setDraft}
          onApply={(val) => setApplied(val)}
        />
      </div>

      {/* Live State Preview Panel */}
      <div className="border border-neutral-4 bg-neutral-2 p-5 space-y-4 font-satoshi">
        <div className="flex items-center justify-between gap-2 border-b border-neutral-4 pb-3">
          <div className="flex items-center gap-2 text-[#00262B]">
            <SlidersHorizontal className="w-4 h-4" />
            <span className="text-sm font-semibold">Preview State Filter</span>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 text-xs text-[#546E71] hover:text-[#00262B] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="bg-white border border-neutral-4 p-3 space-y-1.5">
            <p className="font-semibold text-[#00262B]">State Saat Ini (Draft)</p>
            <p className="text-[#546E71]">
              Kategori:{" "}
              <span className="text-[#00262B] font-medium">
                {draft.categories.length > 0 ? draft.categories.join(", ") : "Semua"}
              </span>
            </p>
            <p className="text-[#546E71]">
              Sisa waktu:{" "}
              <span className="text-[#00262B] font-medium">{draft.remainingTime}%</span>
            </p>
            <p className="text-[#546E71]">
              Lokasi:{" "}
              <span className="text-[#00262B] font-medium">
                {draft.locations.length > 0 ? draft.locations.join(", ") : "Semua"}
              </span>
            </p>
            <p className="text-[#546E71]">
              Rentang Harga:{" "}
              <span className="text-[#00262B] font-medium">
                {draft.minPrice || "0"} – {draft.maxPrice || "∞"}
              </span>
            </p>
          </div>

          <div className="bg-white border border-neutral-4 p-3 space-y-1.5">
            <p className="font-semibold text-[#00262B]">
              Terakhir Diterapkan (onApply)
            </p>
            {applied ? (
              <>
                <p className="text-[#546E71]">
                  Kategori:{" "}
                  <span className="text-[#00262B] font-medium">
                    {applied.categories.length > 0
                      ? applied.categories.join(", ")
                      : "Semua"}
                  </span>
                </p>
                <p className="text-[#546E71]">
                  Sisa waktu:{" "}
                  <span className="text-[#00262B] font-medium">
                    {applied.remainingTime}%
                  </span>
                </p>
                <p className="text-[#546E71]">
                  Lokasi:{" "}
                  <span className="text-[#00262B] font-medium">
                    {applied.locations.length > 0
                      ? applied.locations.join(", ")
                      : "Semua"}
                  </span>
                </p>
                <p className="text-[#546E71]">
                  Rentang Harga:{" "}
                  <span className="text-[#00262B] font-medium">
                    {applied.minPrice || "0"} – {applied.maxPrice || "∞"}
                  </span>
                </p>
              </>
            ) : (
              <p className="text-[#8C8C8C]">
                Belum diterapkan. Klik tombol &ldquo;Terapkan sekarang&rdquo; pada komponen Filter.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
