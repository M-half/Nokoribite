"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Script from "next/script";
import {
  Clock,
  QrCode,
  Store,
  Star,
  RefreshCw,
  Loader2,
  CreditCard,
} from "lucide-react";
import { formatRupiah } from "@/lib/utils";
import { MitraLocationMap } from "@/components/MitraLocationMap";
import {
  getConsumerOrders,
  type ConsumerOrderListItem,
} from "@/lib/actions/orders";

const MIDTRANS_SNAP_URL =
  process.env.NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION === "true"
    ? "https://app.midtrans.com/snap/snap.js"
    : "https://app.sandbox.midtrans.com/snap/snap.js";

type OrderStatusTab = "ALL" | "WAITING_PAYMENT" | "READY_PICKUP" | "PICKED_UP" | "EXPIRED";

export default function ConsumerOrdersListPage() {
  const [activeTab, setActiveTab] = useState<OrderStatusTab>("ALL");
  const [orders, setOrders] = useState<ConsumerOrderListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [payingOrderId, setPayingOrderId] = useState<string | null>(null);
  const [paymentMessage, setPaymentMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getConsumerOrders();
      setOrders(data);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleResumePayment = async (order: ConsumerOrderListItem) => {
    setPaymentMessage(null);
    setPayingOrderId(order.id);
    try {
      const res = await fetch("/api/payments/midtrans/token", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: order.id }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        setPaymentMessage({
          type: "error",
          text: data.error || "Gagal memulai pembayaran Midtrans.",
        });
        return;
      }

      if (data.alreadyPaid) {
        setPaymentMessage({
          type: "success",
          text: `Pembayaran #${data.orderNumber} sudah terkonfirmasi lunas di Midtrans! Status diperbarui menjadi Siap Diambil.`,
        });
        await loadOrders();
        return;
      }

      if (data.snapToken && typeof window !== "undefined" && window.snap) {
        try {
          window.snap.pay(data.snapToken, {
            onSuccess: async () => {
              await fetch("/api/payments/midtrans/verify", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  orderId: data.orderId,
                  orderNumber: data.orderNumber,
                }),
              }).catch(() => null);
              setPaymentMessage({
                type: "success",
                text: `Pembayaran #${data.orderNumber} berhasil! Pesanan siap diambil di gerai.`,
              });
              await loadOrders();
            },
            onPending: () => {
              loadOrders();
            },
            onError: () => {
              setPaymentMessage({
                type: "error",
                text: "Pembayaran Midtrans gagal diproses.",
              });
            },
            onClose: () => {
              loadOrders();
            },
          });
          return;
        } catch {
          // Fallback ke redirectUrl jika snap.pay gagal
        }
      }

      if (data.redirectUrl) {
        window.location.assign(data.redirectUrl);
      }
    } catch {
      setPaymentMessage({
        type: "error",
        text: "Terjadi kesalahan jaringan saat membuka Midtrans.",
      });
    } finally {
      setPayingOrderId(null);
    }
  };

  useEffect(() => {
    let cancelled = false;
    getConsumerOrders()
      .then((data) => {
        if (!cancelled) setOrders(data);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const readyCount = orders.filter((o) => o.status === "READY_PICKUP").length;
  const waitingCount = orders.filter((o) => o.status === "WAITING_PAYMENT").length;
  const pickedUpCount = orders.filter((o) => o.status === "PICKED_UP").length;
  const expiredCount = orders.filter((o) => o.status === "EXPIRED").length;

  const filteredOrders = orders.filter((o) => {
    if (activeTab === "ALL") return true;
    return o.status === activeTab;
  });

  return (
    <div className="space-y-8">
      {process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY && (
        <Script
          src={MIDTRANS_SNAP_URL}
          data-client-key={process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY}
          strategy="lazyOnload"
        />
      )}

      {paymentMessage && (
        <div
          className={`p-3 border text-xs font-medium ${
            paymentMessage.type === "success"
              ? "bg-emerald-50 border-emerald-300 text-emerald-900"
              : "bg-rose-50 border-rose-200 text-rose-800"
          }`}
        >
          {paymentMessage.text}
        </div>
      )}
      {/* Web Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-4 pb-6">
        <div>
          <h1 className="text-headline-h2 font-black text-neutral-12 font-satoshi">
            Daftar Pesanan & Tiket Klaim
          </h1>
          <p className="text-body-m-reguler text-neutral-7 mt-1">
            Pantau status pesanan, kode pengambilan, dan rute lokasi penjemputan resmi
          </p>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-neutral-2 border border-neutral-4 rounded-none text-xs font-bold text-neutral-8">
            <span>Layanan self pick-up bebas ongkir</span>
          </div>
          <button
            type="button"
            onClick={loadOrders}
            disabled={loading}
            title="Muat ulang daftar pesanan"
            className="p-2 bg-white border border-neutral-4 text-[#00262B] hover:bg-neutral-2 transition cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {/* Tab Status Pesanan */}
      <div className="flex items-center gap-2 border-b border-neutral-4 pb-3 overflow-x-auto text-sm font-semibold">
        <button
          onClick={() => setActiveTab("ALL")}
          className={`px-5 py-2.5 rounded-none whitespace-nowrap transition ${
            activeTab === "ALL"
              ? "bg-dark-green-6 text-white font-bold"
              : "bg-neutral-2 text-neutral-8 hover:bg-neutral-3"
          }`}
        >
          Semua ({orders.length})
        </button>
        <button
          onClick={() => setActiveTab("READY_PICKUP")}
          className={`px-5 py-2.5 rounded-none whitespace-nowrap transition ${
            activeTab === "READY_PICKUP"
              ? "bg-dark-green-6 text-white font-bold"
              : "bg-neutral-2 text-neutral-8 hover:bg-neutral-3"
          }`}
        >
          Siap Diambil ({readyCount})
        </button>
        <button
          onClick={() => setActiveTab("WAITING_PAYMENT")}
          className={`px-5 py-2.5 rounded-none whitespace-nowrap transition ${
            activeTab === "WAITING_PAYMENT"
              ? "bg-dark-green-6 text-white font-bold"
              : "bg-neutral-2 text-neutral-8 hover:bg-neutral-3"
          }`}
        >
          Menunggu Pembayaran ({waitingCount})
        </button>
        <button
          onClick={() => setActiveTab("PICKED_UP")}
          className={`px-5 py-2.5 rounded-none whitespace-nowrap transition ${
            activeTab === "PICKED_UP"
              ? "bg-dark-green-6 text-white font-bold"
              : "bg-neutral-2 text-neutral-8 hover:bg-neutral-3"
          }`}
        >
          Selesai ({pickedUpCount})
        </button>
        <button
          onClick={() => setActiveTab("EXPIRED")}
          className={`px-5 py-2.5 rounded-none whitespace-nowrap transition ${
            activeTab === "EXPIRED"
              ? "bg-dark-green-6 text-white font-bold"
              : "bg-neutral-2 text-neutral-8 hover:bg-neutral-3"
          }`}
        >
          Kedaluwarsa / Batal ({expiredCount})
        </button>
      </div>

      {/* Orders Grid (Desktop Cards) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {loading ? (
          <div className="col-span-full bg-white rounded-none p-12 border border-neutral-4 flex items-center justify-center gap-2 text-sm text-neutral-7">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Memuat daftar pesanan dari database...</span>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="col-span-full bg-white rounded-none p-12 border border-neutral-4 text-center space-y-3">
            <p className="text-sm font-semibold text-neutral-7">
              {orders.length === 0
                ? "Belum ada pesanan. Yuk selamatkan makanan layak konsumsi di Market!"
                : "Tidak ada pesanan di kategori status ini."}
            </p>
            {orders.length === 0 && (
              <Link
                href="/consumer/home"
                className="inline-block px-4 py-2 bg-[#00262B] text-[#ABFFAE] text-xs font-bold"
              >
                Jelajahi Market
              </Link>
            )}
          </div>
        ) : (
          filteredOrders.map((order) => {
            const isReady = order.status === "READY_PICKUP";
            const isWaiting = order.status === "WAITING_PAYMENT";
            const isCompleted = order.status === "PICKED_UP";
            const isExpired = order.status === "EXPIRED";

            return (
              <div
                key={order.id}
                className="bg-white rounded-none p-6 border border-neutral-4 space-y-4 transition"
              >
                {/* Store Header & Status */}
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-sm text-neutral-8 font-medium truncate">
                    <Store className="w-4 h-4 text-dark-green-6 shrink-0" />
                    <span className="font-bold text-neutral-12 truncate">{order.storeName}</span>
                  </div>
                  <span
                    className={`text-xs font-bold px-3 py-1 rounded-none ${
                      isReady
                        ? "bg-emerald-100 text-emerald-900 border border-emerald-300"
                        : isWaiting
                        ? "bg-amber-100 text-amber-900 border border-amber-300"
                        : isCompleted
                        ? "bg-neutral-2 text-neutral-8"
                        : "bg-rose-100 text-rose-800"
                    }`}
                  >
                    {order.statusLabel}
                  </span>
                </div>

                {/* Items and Invoice Summary */}
                <div className="border-y border-neutral-3 py-4 space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-neutral-12">
                      #{order.orderNumber}
                    </span>
                    <span className="font-black text-dark-green-6 text-base">
                      {formatRupiah(order.totalAmount)}
                    </span>
                  </div>
                  <p className="text-xs text-neutral-7 line-clamp-1">
                    {order.itemCount} item: {order.itemsSummary}
                  </p>
                  {/* Kode Klaim 6-Digit */}
                  {order.pickupCode && (
                    <div className="flex items-center justify-between pt-2">
                      <span className="text-xs text-neutral-6 font-semibold uppercase">
                        Kode Klaim 6-Digit:
                      </span>
                      <span className="text-[28px] leading-none font-mono font-black text-[#00262B] tracking-widest">
                        {order.pickupCode}
                      </span>
                    </div>
                  )}
                </div>

                {/* Pickup Window / Time Info */}
                <div className="flex items-center justify-between text-xs text-neutral-7">
                  <span className="flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-neutral-6" />
                    <span>{order.pickupDeadline}</span>
                  </span>
                </div>

                {/* Embedded Interactive Google Maps (Tampil Langsung) */}
                <MitraLocationMap
                  storeName={order.storeName}
                  storeAddress={order.storeAddress}
                  latitude={order.latitude}
                  longitude={order.longitude}
                />

                {/* Action Buttons: Tiket QR & Rating */}
                <div className="pt-2 flex flex-wrap items-center justify-end gap-3 border-t border-neutral-3">
                  <div className="flex items-center gap-2">
                    {/* Rating Ulasan Button (Khusus status PICKED_UP) */}
                    {isCompleted && (
                      <Link
                        href={`/consumer/orders/${order.id}#ulasan`}
                        className="px-4 py-2 rounded-none border border-amber-300 bg-amber-50 text-amber-900 text-xs font-bold hover:bg-amber-100 transition flex items-center gap-1.5"
                      >
                        <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                        <span>Beri Ulasan</span>
                      </Link>
                    )}

                    {/* Lanjutkan Pembayaran CTA (Khusus status WAITING_PAYMENT) */}
                    {isWaiting && (
                      <button
                        type="button"
                        onClick={() => handleResumePayment(order)}
                        disabled={payingOrderId === order.id}
                        className="px-4 py-2 rounded-none bg-[#00262B] text-[#ABFFAE] text-xs font-bold hover:bg-[#335155] disabled:opacity-60 transition flex items-center gap-1.5 cursor-pointer"
                      >
                        {payingOrderId === order.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <CreditCard className="w-3.5 h-3.5" />
                        )}
                        <span>
                          {payingOrderId === order.id
                            ? "Membuka Midtrans..."
                            : "Lanjutkan Pembayaran"}
                        </span>
                      </button>
                    )}

                    {/* Tiket QR Button */}
                    {(isReady || isWaiting || isCompleted) && (
                      <Link
                        href={`/consumer/orders/${order.id}?code=${order.pickupCode}`}
                        className={`px-4 py-2 rounded-none text-xs font-bold transition flex items-center gap-1.5 ${
                          isWaiting
                            ? "bg-white border border-neutral-4 text-[#00262B] hover:bg-neutral-2"
                            : "bg-[#00262B] text-white hover:bg-[#335155] active:bg-[#193B3F]"
                        }`}
                      >
                        <QrCode className="w-4 h-4" />
                        <span>Lihat Tiket QR</span>
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
