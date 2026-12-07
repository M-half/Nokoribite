"use client";

import React, { useState } from "react";
import { ShoppingBag, CheckCircle2 } from "lucide-react";
import { ProductCard } from "./ProductCard";

export function ProductCardShowcase() {
  const [cartCount, setCartCount] = useState(0);
  const [lastAction, setLastAction] = useState<string | null>(null);

  const handleAction = (label: string, isCart = false) => {
    if (isCart) {
      setCartCount((prev) => prev + 1);
    }
    setLastAction(label);
  };

  return (
    <div className="space-y-6">
      {/* Interactive Feedback Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 bg-neutral-2 border border-neutral-4 text-xs font-satoshi">
        <div className="flex items-center gap-2 text-[#00262B]">
          {lastAction ? (
            <>
              <CheckCircle2 className="w-4 h-4 text-[#237804] shrink-0" />
              <span>
                Aksi terakhir: <strong>{lastAction}</strong>
              </span>
            </>
          ) : (
            <span className="text-[#546E71]">
              Klik tombol pada card di bawah untuk menguji interaksi.
            </span>
          )}
        </div>
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#00262B] text-[#ABFFAE] font-semibold">
          <ShoppingBag className="w-3.5 h-3.5" />
          <span>Keranjang Preview: {cartCount}</span>
        </div>
      </div>

      {/* Product Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 justify-items-center sm:justify-items-start">
        {/* 1. Exact Match dari Card Produk.svg */}
        <div className="space-y-2 w-full max-w-[278px]">
          <span className="inline-block text-[11px] font-mono text-[#546E71]">
            Default (Sesuai Card Produk.svg)
          </span>
          <ProductCard
            title="Chocolate Custard Bread"
            price={20000}
            imageUrl="/assets/products/chocolate-custard-bread.jpeg"
            storeName="FamilyMart Cikupa.."
            storeLogoUrl="/assets/products/familymart-logo.jpeg"
            expiryLabel="Segera dikonsumsi"
            stockCount={3}
            calories={240}
            onDetailClick={() => handleAction("Detail Lokasi — FamilyMart Cikupa")}
            onBuyNow={() => handleAction("Beli sekarang — Chocolate Custard Bread")}
            onAddToCart={() =>
              handleAction("Masuk keranjang — Chocolate Custard Bread", true)
            }
          />
        </div>

        {/* 2. Variasi Produk Lain (Fallback Inisial Toko) */}
        <div className="space-y-2 w-full max-w-[278px]">
          <span className="inline-block text-[11px] font-mono text-[#546E71]">
            Variasi Market (Tanpa Logo Toko)
          </span>
          <ProductCard
            title="Loaded Artisan Sandwich"
            price={25000}
            imageUrl="/assets/sandwich-girl.avif"
            storeName="Holland Bakery BSD"
            expiryLabel="Konsumsi sebelum 21:00"
            stockCount={5}
            calories={380}
            onDetailClick={() => handleAction("Detail Lokasi — Holland Bakery BSD")}
            onBuyNow={() => handleAction("Beli sekarang — Loaded Artisan Sandwich")}
            onAddToCart={() =>
              handleAction("Masuk keranjang — Loaded Artisan Sandwich", true)
            }
          />
        </div>

        {/* 3. State Stok Habis */}
        <div className="space-y-2 w-full max-w-[278px]">
          <span className="inline-block text-[11px] font-mono text-[#546E71]">
            State Stok Habis (Disabled)
          </span>
          <ProductCard
            title="Chocolate Custard Bread"
            price={20000}
            imageUrl="/assets/products/chocolate-custard-bread.jpeg"
            storeName="FamilyMart Cikupa.."
            storeLogoUrl="/assets/products/familymart-logo.jpeg"
            expiryLabel="Segera dikonsumsi"
            stockCount={0}
            calories={240}
            onDetailClick={() => handleAction("Detail Lokasi — FamilyMart Cikupa")}
          />
        </div>
      </div>
    </div>
  );
}
