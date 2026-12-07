"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Box, ChevronRight, Clock, Croissant } from "lucide-react";

export interface ProductCardProps {
  /** Nama produk makanan */
  title: string;
  /** Harga produk (angka dalam Rupiah atau string terformat) */
  price: number | string;
  /** URL foto produk */
  imageUrl: string;
  /** Alt text foto produk */
  imageAlt?: string;
  /** Nama mitra / toko */
  storeName: string;
  /** URL logo toko (opsional) */
  storeLogoUrl?: string;
  /** Label kesegaran / batas konsumsi */
  expiryLabel?: string;
  /** Jumlah stok tersedia */
  stockCount?: number;
  /** Label stok kustom (opsional, menimpa format default `${stockCount} Tersedia`) */
  stockLabel?: string;
  /** Informasi kalori (angka atau string, mis. 240 -> "240 Kalori") */
  calories?: number | string;
  /** URL halaman detail lokasi mitra */
  detailHref?: string;
  /** Callback saat "Detail Lokasi" diklik */
  onDetailClick?: () => void;
  /** URL halaman beli sekarang */
  buyHref?: string;
  /** Callback saat tombol "Beli sekarang" diklik */
  onBuyNow?: () => void;
  /** Callback saat tombol "Masuk keranjang" diklik */
  onAddToCart?: () => void;
  /** Status habis stok */
  isOutOfStock?: boolean;
  /** Kelas CSS tambahan */
  className?: string;
}

function formatRupiah(value: number | string): string {
  if (typeof value === "string") return value;
  return `Rp${value.toLocaleString("id-ID")}`;
}

function formatCalories(value: number | string): string {
  if (typeof value === "string") return value;
  return `${value} Kalori`;
}

/**
 * ProductCard — Kartu produk makanan market Nokoribite.
 * Mengikuti desain `components/Card Produk.svg` (278x434px, sharp corners, border #F0F0F0).
 */
export function ProductCard({
  title,
  price,
  imageUrl,
  imageAlt,
  storeName,
  storeLogoUrl,
  expiryLabel = "Segera dikonsumsi",
  stockCount = 0,
  stockLabel,
  calories,
  detailHref,
  onDetailClick,
  buyHref,
  onBuyNow,
  onAddToCart,
  isOutOfStock,
  className = "",
}: ProductCardProps) {
  const unavailable = isOutOfStock ?? stockCount <= 0;
  const resolvedStockLabel =
    stockLabel ?? (unavailable ? "Stok habis" : `${stockCount} Tersedia`);

  const detailContent = (
    <>
      <span>Detail Lokasi</span>
      <ChevronRight className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
    </>
  );

  return (
    <article
      className={`w-full max-w-[278px] bg-white border border-neutral-4 rounded-none flex flex-col overflow-hidden font-satoshi ${className}`.trim()}
    >
      {/* Top Product Image (144px height) */}
      <div className="relative w-full h-[144px] bg-neutral-3 overflow-hidden shrink-0">
        <Image
          src={imageUrl}
          alt={imageAlt ?? title}
          fill
          sizes="278px"
          className="object-cover"
        />
      </div>

      {/* Card Body */}
      <div className="p-4 border-t border-neutral-4 bg-white flex-1 flex flex-col">
        {/* Store Row */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="relative w-4 h-4 rounded-full overflow-hidden bg-neutral-3 shrink-0">
              {storeLogoUrl ? (
                <Image
                  src={storeLogoUrl}
                  alt={storeName}
                  fill
                  sizes="16px"
                  className="object-cover"
                />
              ) : (
                <span className="w-full h-full flex items-center justify-center text-[9px] font-bold text-[#00262B] bg-[#ABFFAE]">
                  {storeName.charAt(0).toUpperCase()}
                </span>
              )}
            </div>
            <span className="text-[12px] leading-4 text-[#546E71] truncate">
              {storeName}
            </span>
          </div>

          {detailHref ? (
            <Link
              href={detailHref}
              className="inline-flex items-center gap-0.5 text-[12px] leading-4 font-medium text-[#00262B] hover:opacity-75 transition-opacity shrink-0"
            >
              {detailContent}
            </Link>
          ) : (
            <button
              type="button"
              onClick={onDetailClick}
              className="inline-flex items-center gap-0.5 text-[12px] leading-4 font-medium text-[#00262B] hover:opacity-75 transition-opacity shrink-0 cursor-pointer"
            >
              {detailContent}
            </button>
          )}
        </div>

        {/* Title & Price */}
        <div className="mt-4">
          <h3
            title={title}
            className="text-[14px] leading-5 font-medium text-[#00262B] truncate"
          >
            {title}
          </h3>
          <p className="mt-0.5 text-[22px] leading-7 font-bold text-[#00262B] tracking-tight">
            {formatRupiah(price)}
          </p>
        </div>

        <hr className="my-4 border-0 border-t border-neutral-4" />

        {/* Metadata List */}
        <ul className="space-y-1.5 text-[12px] leading-5 text-[#595959]">
          <li className="flex items-center gap-2">
            <Clock className="w-4 h-4 shrink-0 text-[#595959]" strokeWidth={1.6} />
            <span className="truncate">{expiryLabel}</span>
          </li>
          <li className="flex items-center gap-2">
            <Box className="w-4 h-4 shrink-0 text-[#595959]" strokeWidth={1.6} />
            <span className={unavailable ? "text-[#CF1322] font-medium" : "truncate"}>
              {resolvedStockLabel}
            </span>
          </li>
          {calories !== undefined && calories !== null && (
            <li className="flex items-center gap-2">
              <Croissant className="w-4 h-4 shrink-0 text-[#595959]" strokeWidth={1.6} />
              <span className="truncate">{formatCalories(calories)}</span>
            </li>
          )}
        </ul>

        <hr className="my-4 border-0 border-t border-neutral-4" />

        {/* Action Buttons */}
        <div className="mt-auto flex items-center gap-2">
          {buyHref && !unavailable ? (
            <Link
              href={buyHref}
              className="flex-1 h-[38px] bg-[#00262B] text-white text-[12px] font-medium rounded-none hover:bg-[#335155] active:bg-[#193B3F] transition-colors flex items-center justify-center"
            >
              Beli sekarang
            </Link>
          ) : (
            <button
              type="button"
              disabled={unavailable}
              onClick={onBuyNow}
              className="flex-1 h-[38px] bg-[#00262B] text-white text-[12px] font-medium rounded-none hover:bg-[#335155] active:bg-[#193B3F] transition-colors flex items-center justify-center cursor-pointer disabled:bg-[#B0BCBD] disabled:text-white/70 disabled:cursor-not-allowed"
            >
              Beli sekarang
            </button>
          )}

          <button
            type="button"
            disabled={unavailable}
            onClick={onAddToCart}
            className="flex-1 h-[38px] bg-white text-[#00262B] text-[12px] font-medium rounded-none hover:bg-neutral-2 active:bg-neutral-3 transition-colors flex items-center justify-center cursor-pointer disabled:text-[#8C8C8C] disabled:bg-white disabled:cursor-not-allowed"
          >
            Masuk keranjang
          </button>
        </div>
      </div>
    </article>
  );
}
