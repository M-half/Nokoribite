"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Trash2,
  Plus,
  Minus,
  ShoppingBag,
  Store,
  ArrowRight,
  MapPin,
  CreditCard,
  Banknote,
  AlertTriangle,
  ShieldCheck,
} from "lucide-react";
import { useCart, CartItem } from "@/lib/cart-context";
import { formatRupiah } from "@/lib/utils";

export default function ConsumerCartPage() {
  const router = useRouter();
  const { items, updateQuantity, removeFromCart, clearCart, totalPrice, totalSavings, totalItems } = useCart();
  const [paymentMethod, setPaymentMethod] = useState<"non-tunai" | "tunai">("non-tunai");

  // Group items by storeId
  const storeGroups = items.reduce<Record<string, { storeName: string; address: string; items: CartItem[] }>>(
    (acc, item) => {
      if (!acc[item.storeId]) {
        acc[item.storeId] = {
          storeName: item.storeName,
          address: item.storeAddress,
          items: [],
        };
      }
      acc[item.storeId].items.push(item);
      return acc;
    },
    {}
  );

  const distinctStoresCount = Object.keys(storeGroups).length;

  // Empty state
  if (items.length === 0) {
    return (
      <div className="max-w-xl mx-auto text-center py-24 space-y-6">
        <div className="w-20 h-20 rounded-none bg-neutral-2 text-dark-green-6 mx-auto flex items-center justify-center">
          <ShoppingBag className="w-8 h-8 text-[#00262B]" />
        </div>
        <div className="space-y-2">
          <h1 className="text-headline-h3 text-neutral-12 font-bold font-satoshi">
            Keranjang masih kosong. Isi dengan yang layak diselamatkan.
          </h1>
          <p className="text-body-m-reguler text-neutral-7 max-w-md mx-auto">
            Temukan roti dan makanan siap santap yang kedaluwarsa besok dari ritel modern, diskon 50-70% sekarang.
          </p>
        </div>
        <Link
          href="/consumer/home"
          className="inline-flex items-center gap-2 px-8 py-3.5 bg-dark-green-6 text-white text-body-button font-bold rounded-none hover:bg-dark-green-7 active:scale-[0.98] transition"
        >
          <span>Cari Makanan di Market</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Top Breadcrumb & Action */}
      <div className="flex items-center justify-between">
        <Link
          href="/consumer/home"
          className="inline-flex items-center gap-2 text-body-s-medium text-dark-green-6 hover:text-dark-green-7 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Lanjut Jelajah Market</span>
        </Link>
        <button
          onClick={clearCart}
          className="text-body-s-medium text-red-600 hover:text-red-700 hover:underline"
        >
          Kosongkan Keranjang
        </button>
      </div>

      {/* Multi-Store Schedule Collision Alert (UC-04, UC-26, FR-05, FR-32) */}
      {distinctStoresCount > 1 && (
        <div className="bg-amber-50 border-2 border-amber-300 rounded-none p-6 space-y-3 text-sm">
          <div className="flex items-center gap-2.5 font-bold text-amber-950 text-base">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
            <span>Peringatan Bentrok Jadwal Penjemputan ({distinctStoresCount} Gerai Ritel Berbeda)</span>
          </div>

          <p className="text-amber-900 leading-relaxed text-sm">
            Kamu memesan makanan dari <strong>{distinctStoresCount} toko yang berbeda</strong>. Mengingat pesanan wajib diambil sendiri (<em>self pick-up</em>) dan kedua toko memiliki jendela jam ambil bersamaan (<strong>18.00 - 20.30 WIB</strong>), perhatikan estimasi waktu tempuh antargerai (±25-30 menit) agar pesananmu tidak hangus akibat melewati jam cut-off.
          </p>

          <div className="bg-white/90 p-4 rounded-none border border-amber-200 text-sm text-amber-950 space-y-1.5">
            <span className="font-bold flex items-center gap-2">
              <img
                src="/assets/icons/lightbulb.png"
                alt="Rekomendasi"
                className="w-5 h-5 object-contain shrink-0"
              />
              <span>Rekomendasi Alur Perjalanan:</span>
            </span>
            <p className="text-xs text-slate-700 leading-relaxed">
              Ambil pesanan pertama di gerai terdekat terlebih dahulu, lalu segera menuju gerai kedua sebelum kasir menutup penyerahan paket pukul 20.30 WIB.
            </p>
          </div>
        </div>
      )}

      {/* Main Grid: Left Cart Items (8 cols) vs Right Order Summary (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Items grouped by Store */}
        <div className="lg:col-span-8 space-y-6">
          {Object.entries(storeGroups).map(([storeId, group]) => {
            const storeSubtotal = group.items.reduce((acc, i) => acc + i.rescuePrice * i.quantity, 0);

            return (
              <div
                key={storeId}
                className="bg-white rounded-none border border-neutral-4 overflow-hidden"
              >
                {/* Store Header Info */}
                <div className="bg-neutral-2 px-6 py-4 border-b border-neutral-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 font-bold text-neutral-12">
                    <Store className="w-4 h-4 text-dark-green-6" />
                    <span className="text-base">{group.storeName}</span>
                    <span className="text-neutral-5 font-normal">|</span>
                    <span className="text-neutral-7 font-normal text-xs flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-neutral-6" />
                      {group.address}
                    </span>
                  </div>
                  <div className="text-xs font-bold text-amber-900 bg-amber-100/70 px-3 py-1 rounded-full border border-amber-300">
                    Jendela Ambil: 18.00 - 20.00 WIB
                  </div>
                </div>

                {/* Items in this Store */}
                <div className="divide-y divide-neutral-3 p-6 space-y-4">
                  {group.items.map((item) => (
                    <div key={item.id} className="pt-4 first:pt-0 flex flex-col sm:flex-row gap-4 sm:items-center justify-between">
                      <div className="flex items-center gap-4 min-w-0">
                        <img
                          src={item.imageUrl}
                          alt={item.productName}
                          className="w-20 h-20 rounded-none object-cover border border-neutral-4 shrink-0"
                        />
                        <div className="space-y-1 min-w-0">
                          <h4 className="font-bold text-sm text-neutral-12 truncate">
                            {item.productName}
                          </h4>
                          <div className="space-y-0.5">
                            <span className="inline-block text-[11px] font-bold text-emerald-900 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                              Kedaluwarsa besok
                            </span>
                            <p className="text-xs text-neutral-7">
                              Tanggal pada label: {item.expiryDate} • Sisa {item.maxStock} porsi
                            </p>
                          </div>
                          <div className="flex items-baseline gap-2.5">
                            <span className="text-sm font-black text-dark-green-6">
                              {formatRupiah(item.rescuePrice)}
                            </span>
                            <span className="text-xs text-neutral-6 line-through">
                              {formatRupiah(item.originalPrice)}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Quantity Controls & Remove */}
                      <div className="flex items-center gap-4 shrink-0">
                        <div className="flex items-center gap-2 bg-neutral-2 rounded-none p-1.5 border border-neutral-4">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="w-7 h-7 flex items-center justify-center bg-white rounded-none text-neutral-8 hover:bg-neutral-1"
                            aria-label="Kurangi Kuantitas"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="text-sm font-bold text-neutral-12 w-6 text-center">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="w-7 h-7 flex items-center justify-center bg-white rounded-none text-neutral-8 hover:bg-neutral-1"
                            aria-label="Tambah Kuantitas"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeFromCart(item.id)}
                          className="text-neutral-6 hover:text-red-600 p-2 rounded-none hover:bg-red-50 transition"
                          title="Hapus Produk"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Store Subtotal Footer */}
                <div className="bg-neutral-2/60 px-6 py-3 border-t border-neutral-3 flex items-center justify-between text-xs">
                  <span className="text-neutral-7 font-medium">Subtotal Toko:</span>
                  <span className="font-bold text-sm text-neutral-12">{formatRupiah(storeSubtotal)}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Column: Order Summary & Checkout Card (Sticky Web Panel) */}
        <div className="lg:col-span-4 sticky top-28 space-y-6">
          <div className="bg-white rounded-none p-6 border border-neutral-4 space-y-5">
            <h2 className="font-bold text-neutral-12 text-lg font-satoshi border-b border-neutral-3 pb-3">
              Total hemat, total jelas.
            </h2>

            {/* Price Breakdown */}
            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-neutral-7">
                <span>Subtotal ({totalItems} porsi):</span>
                <span>{formatRupiah(totalPrice + totalSavings)}</span>
              </div>
              <div className="flex justify-between text-dark-green-6 font-bold">
                <span>Hemat dari harga normal:</span>
                <span>-{formatRupiah(totalSavings)}</span>
              </div>
              <div className="flex justify-between text-neutral-7">
                <span>Ongkir:</span>
                <span className="text-dark-green-6 font-bold">Rp0 (self pick-up)</span>
              </div>
              <div className="border-t border-neutral-4 pt-3 flex justify-between text-base font-bold text-neutral-12">
                <span>Total Akhir:</span>
                <span className="text-dark-green-6 text-xl">{formatRupiah(totalPrice)}</span>
              </div>
            </div>

            {/* Payment Method Selector */}
            <div className="pt-2 space-y-2 border-t border-neutral-3">
              <span className="font-bold text-neutral-10 text-xs block uppercase tracking-wider">
                Pilihan Metode Bayar:
              </span>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setPaymentMethod("non-tunai")}
                  className={`p-3 rounded-none border text-xs font-bold flex items-center justify-center gap-2 transition ${
                    paymentMethod === "non-tunai"
                      ? "bg-dark-green-6 text-white border-dark-green-6"
                      : "bg-neutral-2 border-neutral-4 text-neutral-8 hover:bg-neutral-3"
                  }`}
                >
                  <CreditCard className="w-4 h-4" />
                  <span>Non tunai</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod("tunai")}
                  className={`p-3 rounded-none border text-xs font-bold flex items-center justify-center gap-2 transition ${
                    paymentMethod === "tunai"
                      ? "bg-dark-green-6 text-white border-dark-green-6"
                      : "bg-neutral-2 border-neutral-4 text-neutral-8 hover:bg-neutral-3"
                  }`}
                >
                  <Banknote className="w-4 h-4" />
                  <span>Tunai di kasir</span>
                </button>
              </div>
            </div>

            {/* Checkout Button */}
            <button
              onClick={() =>
                router.push(
                  `/consumer/checkout?payment=${paymentMethod === "tunai" ? "CASH" : "QRIS"}`
                )
              }
              className="w-full py-4 bg-[#00262B] hover:bg-[#335155] active:bg-[#193B3F] text-white text-sm font-bold rounded-none transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Checkout Sekarang ({formatRupiah(totalPrice)})</span>
            </button>

            <div className="flex items-center justify-center gap-1.5 text-xs text-neutral-7 pt-1">
              <ShieldCheck className="w-4 h-4 text-dark-green-6" />
              <span>Produk belum kedaluwarsa &amp; lolos sortir organoleptik toko</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
