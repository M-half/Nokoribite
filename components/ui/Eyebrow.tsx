import React from "react";

export interface EyebrowProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
  /**
   * Warna seragam untuk kotak logo/icon dan teks (default: "text-[#00262B]").
   * Karena menggunakan bg-current, warna kotak logo dan teks dijamin selalu 100% sama dan seragam.
   */
  color?: string;
}

/**
 * Eyebrow Component
 * Sesuai spesifikasi resmi components/Eyebrow.svg & Kigen Design System:
 * - Digunakan khusus untuk topik/kategori section (misal: "Kenapa pilih kami", "Langkah-langkah"), BUKAN untuk tagline.
 * - Warna logo/icon dan teks selalu 100% SAMA dan SERAGAM (menggunakan bg-current).
 * - Kotak logo tajam 8x8px (w-2 h-2, rounded-none).
 * - Tipografi Satoshi Variable (.text-body-eyebrow), font-bold, uppercase.
 */
export function Eyebrow({
  children,
  className = "",
  color = "text-[#00262B]",
  ...props
}: EyebrowProps) {
  return (
    <div
      className={`inline-flex items-center gap-[6px] text-body-eyebrow font-satoshi font-bold tracking-tight select-none ${color} ${className}`}
      {...props}
    >
      {/* Kotak logo/icon selalu seragam warnanya dengan teks (bg-current) */}
      <span
        aria-hidden="true"
        className="w-2 h-2 shrink-0 rounded-none bg-current"
      />
      <span>{children}</span>
    </div>
  );
}

export default Eyebrow;
