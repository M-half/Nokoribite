"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Clock,
  QrCode,
  Store,
  ChevronRight,
  CheckCircle2,
  AlertCircle,
  Navigation,
  Star,
  Receipt,
  ArrowRight,
  ShoppingBag,
} from "lucide-react";
import { formatRupiah } from "@/lib/utils";
import { MitraLocationMap } from "@/components/MitraLocationMap";

type OrderStatusTab = "ALL" | "WAITING_PAYMENT" | "READY_PICKUP" | "PICKED_UP" | "EXPIRED";

export default function ConsumerOrdersListPage() {
  const [activeTab, setActiveTab] = useState<OrderStatusTab>("READY_PICKUP");

  const orders = [
    {
      id: "ord-101",
      orderNumber: "NB-882103",
      storeName: "Roti & Patisserie Kemang",
      storeAddress: "Jl. Kemang Raya No. 14, Jakarta Selatan",
      latitude: -6.2607187,
      longitude: 106.8135375,
      pickupCode: "NK-8821",
      itemCount: 2,
      itemsSummary: "Artisan Butter Croissant (Isi 2), Roti Sisir Manis",
      totalAmount: 24000,
      status: "READY_PICKUP",
      statusLabel: "Siap Diambil",
      pickupDeadline: "Hari ini, sebelum 20.30 WIB",
      paidAt: "30 Nov 2026, 17:15 WIB",
    },
    {
      id: "ord-102",
      orderNumber: "NB-993214",
      storeName: "Supermarket Fresh Express Sudirman",
      storeAddress: "Gedung Bursa Efek Indonesia Tower 2, Jakarta Pusat",
      latitude: -6.224472,
      longitude: 106.809152,
      pickupCode: "NK-9932",
      itemCount: 1,
      itemsSummary: "Bento Chicken Katsu Rice Bowl",
      totalAmount: 18500,
      status: "WAITING_PAYMENT",
      statusLabel: "Menunggu Pembayaran",
      pickupDeadline: "Bayar dalam 08:45 menit",
      paidAt: null,
    },
    {
      id: "ord-100",
      orderNumber: "NB-771922",
      storeName: "Minimarket Barokah Tebet",
      storeAddress: "Jl. Tebet Barat Dalam Raya No. 42, Jakarta Selatan",
      latitude: -6.229746,
      longitude: 106.849257,
      pickupCode: "NK-7719",
      itemCount: 3,
      itemsSummary: "Roti Tawar Gandum, Susu UHT 1L, Sandwich Telur",
      totalAmount: 32000,
      status: "PICKED_UP",
      statusLabel: "Selesai Diambil",
      pickupDeadline: "Selesai diambil 29 Nov 2026, 19:40 WIB",
      paidAt: "29 Nov 2026, 18:00 WIB",
      reviewed: false,
    },
    {
      id: "ord-099",
      orderNumber: "NB-661201",
      storeName: "Daily Mart Kuningan",
      storeAddress: "Jl. Rasuna Said Kav. B-5, Jakarta Selatan",
      latitude: -6.221647,
      longitude: 106.832346,
      pickupCode: "NK-6612",
      itemCount: 1,
      itemsSummary: "Pastry Cokelat Keju",
      totalAmount: 15000,
      status: "EXPIRED",
      statusLabel: "Kedaluwarsa / Batal",
      pickupDeadline: "Hangus (Melewati cut-off 21.00 WIB)",
      paidAt: "28 Nov 2026, 17:00 WIB",
    },
  ];

  const filteredOrders = orders.filter((o) => {
    if (activeTab === "ALL") return true;
    return o.status === activeTab;
  });

  return (
    <div className="space-y-8">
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
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-neutral-2 border border-neutral-4 rounded-none text-xs font-bold text-neutral-8 self-start sm:self-auto">
          <span>Layanan self pick-up bebas ongkir</span>
        </div>
      </div>

      {/* 4 Tab Status Pesanan (UC-06, FR-11) */}
      <div className="flex items-center gap-2 border-b border-neutral-4 pb-3 overflow-x-auto text-sm font-semibold">
        <button
          onClick={() => setActiveTab("READY_PICKUP")}
          className={`px-5 py-2.5 rounded-none whitespace-nowrap transition ${
            activeTab === "READY_PICKUP"
              ? "bg-dark-green-6 text-white font-bold"
              : "bg-neutral-2 text-neutral-8 hover:bg-neutral-3"
          }`}
        >
          Siap Diambil (1)
        </button>
        <button
          onClick={() => setActiveTab("WAITING_PAYMENT")}
          className={`px-5 py-2.5 rounded-none whitespace-nowrap transition ${
            activeTab === "WAITING_PAYMENT"
              ? "bg-dark-green-6 text-white font-bold"
              : "bg-neutral-2 text-neutral-8 hover:bg-neutral-3"
          }`}
        >
          Menunggu Pembayaran (1)
        </button>
        <button
          onClick={() => setActiveTab("PICKED_UP")}
          className={`px-5 py-2.5 rounded-none whitespace-nowrap transition ${
            activeTab === "PICKED_UP"
              ? "bg-dark-green-6 text-white font-bold"
              : "bg-neutral-2 text-neutral-8 hover:bg-neutral-3"
          }`}
        >
          Selesai (1)
        </button>
        <button
          onClick={() => setActiveTab("EXPIRED")}
          className={`px-5 py-2.5 rounded-none whitespace-nowrap transition ${
            activeTab === "EXPIRED"
              ? "bg-dark-green-6 text-white font-bold"
              : "bg-neutral-2 text-neutral-8 hover:bg-neutral-3"
          }`}
        >
          Kedaluwarsa / Batal (1)
        </button>
      </div>

      {/* Orders Grid (Desktop Cards) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredOrders.length === 0 ? (
          <div className="col-span-full bg-white rounded-none p-12 border border-neutral-4 text-center space-y-3">
            <p className="text-sm font-semibold text-neutral-7">Tidak ada pesanan di kategori status ini.</p>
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

                    {/* Tiket QR Button */}
                    {(isReady || isWaiting || isCompleted) && (
                      <Link
                        href={`/consumer/orders/${order.id}?code=${order.pickupCode}`}
                        className="px-4 py-2 rounded-none bg-[#00262B] text-white text-xs font-bold hover:bg-[#335155] active:bg-[#193B3F] transition flex items-center gap-1.5"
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
