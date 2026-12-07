"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import Script from "next/script";
import { useRouter, useSearchParams } from "next/navigation";
import QRCode from "qrcode";
import {
  CheckCircle2,
  Clock,
  Store,
  ArrowLeft,
  Star,
  Sparkles,
  Info,
  Navigation,
  CreditCard,
  Loader2,
} from "lucide-react";

const MIDTRANS_SNAP_URL =
  process.env.NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION === "true"
    ? "https://app.midtrans.com/snap/snap.js"
    : "https://app.sandbox.midtrans.com/snap/snap.js";
import { getOrderDetails } from "@/lib/actions/orders";
import { submitReview } from "@/lib/actions/reviews";
import { formatRupiah } from "@/lib/utils";

export default function OrderTicketPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = use(params);
  const router = useRouter();
  const searchParams = useSearchParams();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [order, setOrder] = useState<Record<string, any> | null>(null);
  const [loading, setLoading] = useState(true);
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [justPickedUp, setJustPickedUp] = useState(false);
  const [redirectCountdown, setRedirectCountdown] = useState(4);
  const [payingNow, setPayingNow] = useState(false);
  const [payError, setPayError] = useState<string | null>(null);

  // Review modal state
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewSent, setReviewSent] = useState(false);

  // Countdown timer state
  const [timeLeft, setTimeLeft] = useState({ hours: 2, minutes: 45, seconds: 30 });

  const fallbackCode = searchParams.get("code") || "NK-8821";

  useEffect(() => {
    async function fetchOrder() {
      const midtransOrderNum = searchParams.get("order_id");
      const midtransStatus = searchParams.get("transaction_status");
      if (midtransOrderNum && midtransStatus) {
        await fetch("/api/payments/midtrans/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            orderId: resolvedParams.id,
            orderNumber: midtransOrderNum,
          }),
        }).catch(() => null);
      }

      const data = await getOrderDetails(resolvedParams.id);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      let cachedMeta: Record<string, any> | null = null;
      try {
        const raw = sessionStorage.getItem(`nokoribite_order_${resolvedParams.id}`);
        if (raw) cachedMeta = JSON.parse(raw);
      } catch {}

      const queryPayment = searchParams.get("payment");
      const isMockFallback = resolvedParams.id.startsWith("ord-") || data?.pickupCode === "NB-8821";

      const mergedOrder = {
        ...data,
        ...(isMockFallback && cachedMeta ? cachedMeta : {}),
        ...(queryPayment ? { paymentMethod: queryPayment } : {}),
      };
      setOrder(mergedOrder);

      const payload =
        mergedOrder?.qrPayload ||
        JSON.stringify({
          orderId: resolvedParams.id,
          orderNumber: mergedOrder?.orderNumber || `NB-${resolvedParams.id.slice(-6).toUpperCase()}`,
          pickupCode: mergedOrder?.pickupCode || fallbackCode,
          paymentMethod: mergedOrder?.paymentMethod || "QRIS",
          platform: "Nokoribite",
        });

      try {
        const dataUrl = await QRCode.toDataURL(payload, {
          errorCorrectionLevel: "H",
          margin: 1,
          width: 240,
          color: {
            dark: "#00262B",
            light: "#FFFFFF",
          },
        });
        setQrDataUrl(dataUrl);
      } catch (qrErr) {
        console.warn("QR generation error:", qrErr);
      }

      setLoading(false);
    }
    fetchOrder();

    // Check hash for #ulasan
    if (typeof window !== "undefined" && window.location.hash === "#ulasan") {
      Promise.resolve().then(() => setShowReviewModal(true));
    }
  }, [resolvedParams.id]);

  // Real countdown effect
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: 59, seconds: 59 };
        if (prev.hours > 0) return { ...prev, hours: prev.hours - 1, minutes: 59, seconds: 59 };
        return prev;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const pickupCode = order?.pickupCode || fallbackCode;
  const isPickedUp =
    order?.orderStatus === "PICKED_UP" ||
    order?.status === "PICKED_UP" ||
    Boolean(order?.isClaimed) ||
    searchParams.get("status") === "picked_up";

  // Polling real-time setiap 3 detik saat tiket masih aktif menunggu scan kasir
  useEffect(() => {
    if (loading || isPickedUp || resolvedParams.id.startsWith("ord-")) return;

    const interval = setInterval(async () => {
      try {
        const fresh = await getOrderDetails(resolvedParams.id);
        if (fresh && (fresh.orderStatus === "PICKED_UP" || fresh.isClaimed)) {
          setOrder((prev) => ({ ...(prev || {}), ...fresh }));
          setJustPickedUp(true);
        }
      } catch {
        // Abaikan gangguan polling sementara
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [loading, isPickedUp, resolvedParams.id]);

  // Auto-redirect ke daftar pesanan setelah kasir berhasil scan QR
  useEffect(() => {
    if (!justPickedUp) return;

    if (redirectCountdown <= 0) {
      router.push("/consumer/orders");
      return;
    }

    const timer = setTimeout(() => {
      setRedirectCountdown((prev) => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [justPickedUp, redirectCountdown, router]);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse py-8 max-w-4xl mx-auto">
        <div className="h-40 bg-neutral-3 rounded-none" />
        <div className="h-96 bg-neutral-3 rounded-none" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-xl mx-auto text-center py-24 space-y-4">
        <p className="text-base font-bold text-neutral-10">
          Pesanan tidak ditemukan di database.
        </p>
        <Link
          href="/consumer/orders"
          className="inline-block px-4 py-2 bg-[#00262B] text-[#ABFFAE] text-xs font-bold"
        >
          Kembali ke Daftar Pesanan
        </Link>
      </div>
    );
  }

  const handleSendReview = async () => {
    if (!comment) return;
    await submitReview({
      orderId: resolvedParams.id,
      storeId: order?.storeId || "s101",
      rating,
      comment,
    });
    setReviewSent(true);
  };

  const handleResumePayment = async () => {
    setPayError(null);
    setPayingNow(true);
    try {
      const res = await fetch("/api/payments/midtrans/token", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: resolvedParams.id }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setPayError(data.error || "Gagal memulai pembayaran Midtrans.");
        return;
      }

      if (data.alreadyPaid) {
        const refreshed = await getOrderDetails(resolvedParams.id);
        if (refreshed) setOrder(refreshed);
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
              const refreshed = await getOrderDetails(resolvedParams.id);
              if (refreshed) setOrder(refreshed);
            },
            onPending: async () => {
              const refreshed = await getOrderDetails(resolvedParams.id);
              if (refreshed) setOrder(refreshed);
            },
            onError: () => {
              setPayError("Pembayaran Midtrans gagal diproses.");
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
      setPayError("Terjadi kesalahan jaringan saat membuka Midtrans.");
    } finally {
      setPayingNow(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY && (
        <Script
          src={MIDTRANS_SNAP_URL}
          data-client-key={process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY}
          strategy="lazyOnload"
        />
      )}

      {/* CTA Lanjutkan Pembayaran jika masih PENDING_PAYMENT */}
      {order?.orderStatus === "PENDING_PAYMENT" && (
        <div className="p-5 bg-amber-50 border-2 border-amber-400 rounded-none flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-sm font-extrabold text-amber-950 font-satoshi">
              Pesanan Menunggu Pembayaran
            </h2>
            <p className="text-xs text-amber-800">
              Selesaikan pembayaran melalui Midtrans agar tiket pengambilan aktif.
            </p>
            {payError && (
              <p className="text-xs text-rose-700 font-semibold">{payError}</p>
            )}
          </div>
          <button
            type="button"
            onClick={handleResumePayment}
            disabled={payingNow}
            className="px-4 py-2.5 bg-[#00262B] text-[#ABFFAE] text-xs font-bold flex items-center gap-2 cursor-pointer disabled:opacity-60"
          >
            {payingNow ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <CreditCard className="w-4 h-4" />
            )}
            <span>
              {payingNow ? "Membuka Midtrans..." : "Lanjutkan Pembayaran"}
            </span>
          </button>
        </div>
      )}
      {/* Top Bar Breadcrumb */}
      <div className="flex items-center justify-between">
        <Link
          href="/consumer/orders"
          className="inline-flex items-center gap-2 text-body-s-medium text-dark-green-6 hover:text-dark-green-7 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Riwayat Pesanan</span>
        </Link>
        <span className="text-body-s-bold text-emerald-800 bg-emerald-100 px-4 py-1.5 rounded-full flex items-center gap-1.5">
          <CheckCircle2 className="w-4 h-4" />
          <span>{isPickedUp ? "Paket Selesai Diambil" : "Tiket Klaim Aktif"}</span>
        </span>
      </div>

      {/* Feedback Sukses Saat Produk Berhasil Diambil */}
      {isPickedUp && (
        <div className="p-5 bg-emerald-50 border-2 border-emerald-500 rounded-none flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-6 h-6 text-emerald-700 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h2 className="text-base font-extrabold text-emerald-950 font-satoshi">
                Produk Berhasil Diambil! Status Pesanan: Selesai
              </h2>
              <p className="text-xs text-emerald-800">
                {justPickedUp
                  ? `Serah terima baru saja diverifikasi kasir. Mengalihkan ke daftar pesanan dalam ${redirectCountdown} detik...`
                  : "Serah terima pesanan telah diverifikasi oleh kasir toko. Selamat menikmati makanan penyelamatan Anda!"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/consumer/orders"
              className="px-3.5 py-2 bg-[#00262B] text-[#ABFFAE] text-xs font-bold"
            >
              Lihat Daftar Pesanan
            </Link>
            <Link
              href="/consumer/home"
              className="px-3.5 py-2 bg-white border border-emerald-300 text-emerald-900 text-xs font-bold"
            >
              Ke Halaman Utama
            </Link>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* KARTU TIKET DIGITAL & SECURE DYNAMIC QR (UC-08, FR-10)   */}
      {/* ======================================================== */}
      <div className="bg-white rounded-none border border-neutral-4 overflow-hidden">
        {/* Ticket Header Banner */}
        <div className="bg-gradient-to-r from-[#00262B] via-[#00383F] to-emerald-900 text-white p-8 text-center space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-bold bg-[#ABFFAE]/20 text-[#ABFFAE] px-4 py-1 rounded-full uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>
              {order?.orderStatus === "PICKED_UP" || order?.isClaimed
                ? "PESANAN SUDAH DIAMBIL (PICKED UP)"
                : order?.orderStatus === "PENDING_PAYMENT"
                ? "MENUNGGU PEMBAYARAN"
                : "Tiket Digital self pick-up Resmi"}
            </span>
          </div>
          <h1 className="text-headline-h2 font-black tracking-tight text-white font-satoshi">
            #{order?.orderNumber || "NB-882103"}
          </h1>
          <p className="text-body-m-reguler text-slate-200 max-w-lg mx-auto">
            Tunjukkan Dynamic QR Code atau sebutkan PIN 6-digit ke kasir toko saat serah terima makanan
          </p>
        </div>

        {/* Dynamic QR & Code in Desktop 2-Cols Card */}
        <div className="p-8 lg:p-10 bg-neutral-2 border-b border-dashed border-neutral-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            {/* Left Col: Real Scannable Dynamic QR */}
            <div className="md:col-span-6 flex flex-col items-center justify-center space-y-3">
              <div className="w-64 h-64 bg-white p-3 rounded-none border-2 border-neutral-12 flex flex-col items-center justify-center relative">
                {qrDataUrl ? (
                  <img
                    src={qrDataUrl}
                    alt={`QR Tiket ${pickupCode}`}
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <div className="w-full h-full bg-neutral-2 animate-pulse" />
                )}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <span className="bg-[#00262B] text-[#ABFFAE] text-[10px] font-black px-2 py-0.5 rounded-none shadow">
                    NOKORI
                  </span>
                </div>
              </div>
              <p className="text-xs text-neutral-7 font-mono">Dynamic HMAC-SHA256 Token</p>
            </div>

            {/* Right Col: Alphanumeric PIN & Countdown Timer */}
            <div className="md:col-span-6 space-y-6 text-center md:text-left">
              <div className="space-y-2">
                <div className="text-xs text-neutral-7 font-bold uppercase tracking-wider">
                  Kode Klaim 6-Digit Kasir:
                </div>
                <div className="text-[30px] leading-tight font-mono font-black text-[#00262B] tracking-widest">
                  {pickupCode}
                </div>
              </div>

              {/* Countdown Timer */}
              <div className="bg-amber-50 border border-amber-200 p-4 rounded-none space-y-1.5">
                <div className="flex items-center justify-center md:justify-start gap-2 text-amber-950 font-bold text-xs">
                  <Clock className="w-4 h-4 text-amber-600 animate-spin" />
                  <span>Sisa Batas Waktu Penjemputan:</span>
                </div>
                <div className="text-xl font-mono font-black text-amber-950">
                  {String(timeLeft.hours).padStart(2, "0")} jam :{" "}
                  {String(timeLeft.minutes).padStart(2, "0")} mnt :{" "}
                  {String(timeLeft.seconds).padStart(2, "0")} dtk
                </div>
                <p className="text-xs text-amber-800">
                  Wajib diambil sebelum jam cut-off toko (20.30 WIB) agar tidak berstatus hangus.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 3 Langkah Instruksi Kasir */}
        <div className="p-6 lg:p-8 bg-white border-b border-neutral-4 space-y-3">
          <div className="font-bold text-neutral-12 flex items-center gap-2 text-sm">
            <Info className="w-4 h-4 text-dark-green-6" />
            <span>3 Langkah Pengambilan di Meja Kasir:</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-neutral-8 leading-relaxed">
            <div className="p-3.5 rounded-none bg-neutral-2 border border-neutral-3">
              <strong className="block text-neutral-12 mb-1">1. Tiba Tepat Waktu</strong>
              Kunjungi gerai toko mitra sebelum batas waktu penjemputan berakhir.
            </div>
            <div className="p-3.5 rounded-none bg-neutral-2 border border-neutral-3">
              <strong className="block text-neutral-12 mb-1">2. Tunjukkan QR Code</strong>
              Buka tiket ini di layar ponsel atau laptopmu, atau sebutkan kode klaim 6-digit ke staf kasir.
            </div>
            <div className="p-3.5 rounded-none bg-neutral-2 border border-neutral-3">
              <strong className="block text-neutral-12 mb-1">3. Serah Terima Paket</strong>
              Kru kasir akan memindai QR code dan menyerahkan paket produk surplus pesananmu. Konsumsi hari ini.
            </div>
          </div>
        </div>

        {/* Store & Transaction Details */}
        <div className="p-6 lg:p-8 space-y-4 text-sm bg-neutral-1">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-5 rounded-none border border-neutral-4">
            <div className="flex items-start gap-3">
              <Store className="w-5 h-5 text-dark-green-6 shrink-0 mt-0.5" />
              <div>
                <div className="font-bold text-neutral-12 text-base">
                  {order?.storeName || "Nokoribite Bakery & Fresh - Sudirman"}
                </div>
                <p className="text-xs text-neutral-7">
                  {order?.storeAddress || "Jl. Jenderal Sudirman No. 45, Jakarta Pusat"}
                </p>
              </div>
            </div>
            <a
              href={`https://maps.google.com/?q=${encodeURIComponent(
                (order?.storeName || "Nokoribite Bakery & Fresh - Sudirman") + " " + (order?.storeAddress || "")
              )}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-neutral-2 hover:bg-neutral-3 text-dark-green-6 text-xs font-bold rounded-none transition border border-neutral-4 shrink-0"
            >
              <Navigation className="w-4 h-4" />
              <span>Petunjuk Arah Google Maps</span>
            </a>
          </div>

          <div className="flex justify-between items-center py-2 border-b border-neutral-3 text-xs">
            <span className="text-neutral-7 font-medium">Metode Pembayaran:</span>
            <span className="font-bold text-neutral-12">
              {order?.paymentMethod === "CASH"
                ? "Bayar Tunai di Kasir"
                : order?.paymentMethod === "E_WALLET"
                  ? "E-Wallet / Non-tunai"
                  : "QRIS / Non-tunai"}
            </span>
          </div>

          <div className="flex justify-between items-center py-2 text-sm">
            <span className="text-neutral-7 font-medium">Total Nilai Penyelamatan:</span>
            <span className="font-black text-dark-green-6 text-lg">
              {formatRupiah(order?.totalRescueAmount || 24000)}
            </span>
          </div>
        </div>

        {/* Rating & Review Trigger Footer */}
        <div id="ulasan" className="p-6 bg-white border-t border-neutral-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="font-bold text-neutral-12 text-sm block">Sudah mengambil paket pesananmu?</span>
            <span className="text-xs text-neutral-7">Beri penilaian bintang dan ulasan kelezatan serta kesegaran makanan</span>
          </div>
          <button
            onClick={() => setShowReviewModal(true)}
            className="px-5 py-2.5 bg-amber-50 border border-amber-300 text-amber-950 font-bold rounded-none hover:bg-amber-100 transition flex items-center gap-2 text-xs"
          >
            <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
            <span>Beri Rating & Ulasan</span>
          </button>
        </div>
      </div>

      {/* Review Modal */}
      {showReviewModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-none max-w-md w-full p-6 space-y-5 animate-in zoom-in-95 duration-150">
            <div className="border-b border-neutral-3 pb-3">
              <h2 className="font-bold text-base text-neutral-12 font-satoshi">
                Formulir Rating & Ulasan Pesanan
              </h2>
              <p className="text-xs text-neutral-7">Khusus pesanan yang telah diambil (PICKED_UP)</p>
            </div>

            {reviewSent ? (
              <div className="text-center py-8 space-y-3">
                <CheckCircle2 className="w-14 h-14 text-dark-green-6 mx-auto" />
                <p className="text-base font-bold text-neutral-12">Ulasan Berhasil Dikirim!</p>
                <p className="text-xs text-neutral-7">Terima kasih telah membantu komunitas food rescue berbelanja bijak.</p>
                <button
                  onClick={() => setShowReviewModal(false)}
                  className="mt-4 px-6 py-2.5 bg-dark-green-6 text-white text-xs font-bold rounded-none"
                >
                  Tutup
                </button>
              </div>
            ) : (
              <div className="space-y-4 text-xs">
                <div>
                  <label className="text-xs font-bold text-neutral-10 block mb-2">
                    Pilih Rating Kepuasan (1-5 Bintang)
                  </label>
                  <div className="flex gap-2.5 text-amber-500">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        className="p-1 hover:scale-110 transition"
                      >
                        <Star
                          className={`w-8 h-8 ${
                            star <= rating ? "text-amber-500 fill-amber-500" : "text-neutral-4"
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-neutral-10 block mb-1">
                    Bagaimana kondisi makanan & keramahan kasir?
                  </label>
                  <textarea
                    rows={4}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Contoh: Roti masih wangi dan lembut, segel utuh, kasir cekatan memindai QR code..."
                    className="w-full p-3 border border-neutral-4 rounded-none text-xs text-neutral-12 focus:outline-none focus:ring-2 focus:ring-dark-green-5"
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    onClick={() => setShowReviewModal(false)}
                    className="flex-1 py-3 border border-neutral-4 rounded-none text-neutral-8 font-bold"
                  >
                    Batal
                  </button>
                  <button
                    onClick={handleSendReview}
                    disabled={!comment}
                    className="flex-1 py-3 bg-dark-green-6 hover:bg-dark-green-7 text-white rounded-none font-bold disabled:opacity-50 transition"
                  >
                    Kirim Ulasan
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
