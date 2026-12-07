"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Script from "next/script";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  QrCode,
  Banknote,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Store,
  Clock,
  Sparkles,
} from "lucide-react";
import { useCart } from "@/lib/cart-context";
import { formatRupiah } from "@/lib/utils";
import { createCheckoutOrder } from "@/lib/actions/orders";

declare global {
  interface Window {
    snap?: {
      pay: (
        snapToken: string,
        callbacks?: {
          onSuccess?: (result: unknown) => void;
          onPending?: (result: unknown) => void;
          onError?: (result: unknown) => void;
          onClose?: () => void;
        }
      ) => void;
    };
  }
}

const MIDTRANS_SNAP_URL =
  process.env.NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION === "true"
    ? "https://app.midtrans.com/snap/snap.js"
    : "https://app.sandbox.midtrans.com/snap/snap.js";

export default function ConsumerCheckoutPage() {
  const router = useRouter();
  const { items, totalPrice, totalSavings, clearCart } = useCart();
  const [paymentMethod, setPaymentMethod] = useState<"QRIS" | "CASH">("QRIS");

  useEffect(() => {
    const param = new URLSearchParams(window.location.search).get("payment");
    if (param === "CASH" || param === "QRIS") {
      Promise.resolve().then(() => setPaymentMethod(param));
    }
  }, []);
  const [disclaimerAccepted, setDisclaimerAccepted] = useState(false);
  const [disclaimerError, setDisclaimerError] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRedirectingToOrder, setIsRedirectingToOrder] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (items.length === 0 && !isRedirectingToOrder) {
    return (
      <div className="max-w-xl mx-auto text-center py-24 space-y-4">
        <p className="text-base font-bold text-neutral-10">Tidak ada pesanan untuk di-checkout</p>
        <Link href="/consumer/home" className="text-sm font-bold text-dark-green-6 underline">
          Kembali ke Katalog Market
        </Link>
      </div>
    );
  }

  // Get first store as primary for demo checkout
  const primaryStore = items[0];

  const handleProcessOrder = async () => {
    if (!disclaimerAccepted) {
      setDisclaimerError(true);
      setErrorMessage(
        "Pembayaran ditolak: Harap centang persetujuan syarat konsumsi produk sebelum melanjutkan."
      );
      return;
    }

    setDisclaimerError(false);
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const mappedItems = items.map((i) => ({
        flashSaleItemId: i.id,
        productName: i.productName,
        quantity: i.quantity,
        originalPrice: i.originalPrice,
        rescuePrice: i.rescuePrice,
      }));

      const saveFallbackTicketMeta = (orderId: string, pickupCode?: string) => {
        try {
          sessionStorage.setItem(
            `nokoribite_order_${orderId}`,
            JSON.stringify({
              paymentMethod,
              totalRescueAmount: totalPrice,
              storeName: primaryStore.storeName,
              storeAddress: primaryStore.storeAddress,
              pickupCode: pickupCode || "NK-8821",
            })
          );
        } catch {}
      };

      const navigateToOrder = (orderId: string, query = "") => {
        setIsRedirectingToOrder(true);
        clearCart();
        router.push(`/consumer/orders/${orderId}${query}`);
      };

      if (paymentMethod === "CASH") {
        const res = await createCheckoutOrder({
          storeId: primaryStore.storeId,
          paymentMethod: "CASH",
          items: mappedItems,
        });

        const targetId = res && res.success && res.orderId ? res.orderId : "ord-101";
        saveFallbackTicketMeta(targetId, res?.pickupCode);
        navigateToOrder(targetId, "?payment=CASH");
        return;
      }

      // Non-Tunai via Midtrans Snap Payment Gateway
      const tokenRes = await fetch("/api/payments/midtrans/token", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          storeId: primaryStore.storeId,
          items: mappedItems,
        }),
      });
      const tokenData = await tokenRes.json();

      if (tokenData.success && tokenData.snapToken) {
        if (typeof window !== "undefined" && window.snap) {
          window.snap.pay(tokenData.snapToken, {
            onSuccess: async () => {
              await fetch("/api/payments/midtrans/verify", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  orderId: tokenData.orderId,
                  orderNumber: tokenData.orderNumber,
                }),
              }).catch(() => null);
              navigateToOrder(tokenData.orderId);
            },
            onPending: () => {
              navigateToOrder(tokenData.orderId);
            },
            onError: () => {
              setErrorMessage(
                "Pembayaran Midtrans gagal diproses. Silakan coba kembali."
              );
              setIsSubmitting(false);
            },
            onClose: () => {
              navigateToOrder(tokenData.orderId);
            },
          });
          return;
        }

        if (tokenData.redirectUrl) {
          setIsRedirectingToOrder(true);
          clearCart();
          window.location.href = tokenData.redirectUrl;
          return;
        }
      }

      // Fallback jika Midtrans key belum diisi di .env atau error
      if (tokenData.orderId) {
        navigateToOrder(tokenData.orderId);
      } else {
        setErrorMessage(
          tokenData.error || "Gagal memulai pembayaran Midtrans."
        );
      }
    } catch {
      setIsRedirectingToOrder(true);
      clearCart();
      router.push("/consumer/orders/ord-101");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY && (
        <Script
          src={MIDTRANS_SNAP_URL}
          data-client-key={process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY}
          strategy="lazyOnload"
        />
      )}
      {/* Top Breadcrumb */}
      <div className="flex items-center justify-between border-b border-neutral-4 pb-4">
        <Link
          href="/consumer/cart"
          className="inline-flex items-center gap-2 text-body-s-medium text-dark-green-6 hover:text-dark-green-7 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Keranjang</span>
        </Link>
        <span className="text-xs font-bold text-neutral-8 bg-neutral-2 px-3 py-1 rounded-none border border-neutral-4">
          Checkout self pick-up
        </span>
      </div>

      {errorMessage && (
        <div className="bg-rose-50 border border-rose-200 p-4 rounded-none flex items-center gap-3 text-xs text-rose-800 font-semibold animate-shake">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Main Grid: Order Details & Store (7 cols) vs Payment & Confirmation (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Col: Order Items & Store Info */}
        <div className="lg:col-span-7 space-y-6">
          {/* Gerai Info Card */}
          <div className="bg-white rounded-none p-6 border border-neutral-4 space-y-3">
            <div className="flex items-center gap-2.5 text-xs text-neutral-7">
              <Store className="w-4 h-4 text-dark-green-6" />
              <span>Lokasi Pengambilan Paket</span>
            </div>
            <div>
              <h2 className="text-base font-bold text-neutral-12 font-satoshi">
                {primaryStore.storeName}
              </h2>
              <p className="text-xs text-neutral-7 mt-0.5">{primaryStore.storeAddress}</p>
            </div>
            <div className="p-3 bg-neutral-2 rounded-none text-xs text-neutral-8 flex items-center justify-between">
              <span className="flex items-center gap-1.5 font-medium">
                <Clock className="w-4 h-4 text-neutral-6" />
                <span>Batas Waktu Pick-Up:</span>
              </span>
              <span className="font-bold text-dark-green-6">Hari ini, sebelum 20.30 WIB</span>
            </div>
          </div>

          {/* Items Summary Card */}
          <div className="bg-white rounded-none p-6 border border-neutral-4 space-y-4">
            <h3 className="font-bold text-neutral-12 text-sm border-b border-neutral-3 pb-3">
              Rincian Item yang Diselamatkan ({items.length} Macam)
            </h3>
            <div className="divide-y divide-neutral-3">
              {items.map((item) => (
                <div key={item.id} className="py-3 flex items-center justify-between gap-4 first:pt-0 last:pb-0">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={item.imageUrl}
                      alt={item.productName}
                      className="w-14 h-14 rounded-none object-cover border border-neutral-4 shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="font-bold text-xs text-neutral-12 truncate">{item.productName}</div>
                      <div className="text-[11px] text-neutral-6">
                        {item.quantity} porsi x {formatRupiah(item.rescuePrice)}
                      </div>
                    </div>
                  </div>
                  <div className="font-bold text-xs text-neutral-12 shrink-0">
                    {formatRupiah(item.rescuePrice * item.quantity)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Col: Payment Method, Disclaimer, and Submit */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-none p-6 border border-neutral-4 space-y-5">
            <h3 className="font-bold text-neutral-12 text-base font-satoshi border-b border-neutral-3 pb-3">
              Pilihan Metode Pembayaran
            </h3>

            <div className="space-y-3">
              <label
                className={`flex items-start gap-3 p-3.5 rounded-none border-2 cursor-pointer transition ${
                  paymentMethod === "QRIS"
                    ? "border-dark-green-6 bg-emerald-50/40"
                    : "border-neutral-4 hover:border-neutral-5"
                }`}
              >
                <input
                  type="radio"
                  name="pay_method"
                  checked={paymentMethod === "QRIS"}
                  onChange={() => setPaymentMethod("QRIS")}
                  className="mt-1 accent-dark-green-6"
                />
                <div className="flex-1 space-y-0.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-neutral-12">Non-Tunai / QRIS Instan</span>
                    <span className="text-[10px] bg-emerald-100 text-emerald-900 font-bold px-2 py-0.5 rounded-none">
                      Bebas Antre Kasir
                    </span>
                  </div>
                  <p className="text-[11px] text-neutral-7">
                    Bayar langsung lewat QRIS / E-Wallet dan langsung dapatkan kode tiket pengambilan.
                  </p>
                </div>
              </label>

              <label
                className={`flex items-start gap-3 p-3.5 rounded-none border-2 cursor-pointer transition ${
                  paymentMethod === "CASH"
                    ? "border-dark-green-6 bg-emerald-50/40"
                    : "border-neutral-4 hover:border-neutral-5"
                }`}
              >
                <input
                  type="radio"
                  name="pay_method"
                  checked={paymentMethod === "CASH"}
                  onChange={() => setPaymentMethod("CASH")}
                  className="mt-1 accent-dark-green-6"
                />
                <div className="flex-1 space-y-0.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-neutral-12">Bayar Tunai di Kasir</span>
                    <span className="text-[10px] bg-amber-100 text-amber-900 font-bold px-2 py-0.5 rounded-none">
                      Cash on Pick-up
                    </span>
                  </div>
                  <p className="text-[11px] text-neutral-7">
                    Bayar langsung secara tunai saat serah terima barang di meja kasir toko.
                  </p>
                </div>
              </label>
            </div>

            {/* Disclaimer & Agreement */}
            <div
              className={`p-4 rounded-none border space-y-2 transition-colors ${
                disclaimerError && !disclaimerAccepted
                  ? "bg-rose-50 border-2 border-rose-500"
                  : "bg-neutral-2 border-neutral-4"
              }`}
            >
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={disclaimerAccepted}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setDisclaimerAccepted(checked);
                    if (checked) {
                      setDisclaimerError(false);
                      setErrorMessage(null);
                    }
                  }}
                  className={`w-4 h-4 mt-0.5 rounded-none ${
                    disclaimerError && !disclaimerAccepted
                      ? "accent-rose-600 ring-2 ring-rose-500"
                      : "accent-dark-green-6"
                  }`}
                />
                <span
                  className={`text-xs leading-relaxed ${
                    disclaimerError && !disclaimerAccepted
                      ? "text-rose-900 font-medium"
                      : "text-neutral-8"
                  }`}
                >
                  Saya memahami ini adalah produk surplus pangan yang <strong>belum kedaluwarsa (kedaluwarsa besok sesuai tanggal pada label)</strong> dan telah melewati sortir organoleptik toko, serta berkomitmen mengambil pesanan sebelum cut-off toko untuk <strong>dikonsumsi hari ini</strong>.
                </span>
              </label>

              {disclaimerError && !disclaimerAccepted && (
                <div className="flex items-center gap-2 pt-1 text-xs font-bold text-rose-700">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>Wajib dicentang sebelum melanjutkan pembayaran.</span>
                </div>
              )}
            </div>

            {/* Pricing Summary */}
            <div className="pt-2 border-t border-neutral-3 space-y-2 text-xs">
              <div className="flex justify-between text-neutral-7">
                <span>Total Harga Normal:</span>
                <span className="line-through">{formatRupiah(totalPrice + totalSavings)}</span>
              </div>
              <div className="flex justify-between text-dark-green-6 font-bold">
                <span>Total Penghematanmu:</span>
                <span>-{formatRupiah(totalSavings)}</span>
              </div>
              <div className="border-t border-neutral-4 pt-3 flex justify-between text-sm font-bold text-neutral-12">
                <span>Total Bayar:</span>
                <span className="text-dark-green-6 text-xl">{formatRupiah(totalPrice)}</span>
              </div>
            </div>

            {/* Submit Action (Direct Rejection State + Clear Interactive Hover) */}
            <button
              type="button"
              onClick={handleProcessOrder}
              disabled={isSubmitting}
              className={`w-full py-4 text-sm font-bold rounded-none transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98] ${
                disclaimerError && !disclaimerAccepted
                  ? "bg-rose-600 hover:bg-rose-700 text-white border border-rose-700"
                  : "bg-[#00262B] hover:bg-[#335155] active:bg-[#193B3F] text-white"
              }`}
            >
              {isSubmitting ? (
                <span>Memproses Pesanan...</span>
              ) : disclaimerError && !disclaimerAccepted ? (
                <>
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>Pembayaran Ditolak — Centang Persetujuan</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Konfirmasi & Terbitkan Tiket Klaim</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
