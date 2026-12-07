"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  QrCode,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  KeyRound,
  Camera,
  CameraOff,
  RefreshCw,
} from "lucide-react";
import {
  getPendingPickupOrdersForCrew,
  verifyAndClaimPickup,
  type PendingPickupOrderDTO,
  type VerifyPickupResult,
} from "@/lib/actions/crew";
import { formatRupiah } from "@/lib/utils";
import { useCameraScanner } from "@/lib/hooks/useCameraScanner";

const HANDOVER_QR_FORMATS = ["qr_code", "code_128", "ean_13"];

function extractTokenFromQrPayload(rawValue: string): string {
  const trimmed = rawValue.trim();
  if (trimmed.startsWith("{")) {
    try {
      const parsed = JSON.parse(trimmed) as {
        pickupCode?: string;
        orderNumber?: string;
        orderId?: string;
      };
      const candidate =
        parsed.pickupCode || parsed.orderNumber || parsed.orderId;
      if (candidate) return String(candidate).trim().toUpperCase();
    } catch {
      // Fallback ke raw string jika bukan JSON valid
    }
  }
  return trimmed.toUpperCase();
}

export default function CrewScannerPage() {
  const [tokenInput, setTokenInput] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [result, setResult] = useState<VerifyPickupResult | null>(null);
  const [pendingOrders, setPendingOrders] = useState<PendingPickupOrderDTO[]>([]);
  const [loadingPending, setLoadingPending] = useState(true);

  const loadPending = useCallback(async () => {
    setLoadingPending(true);
    try {
      const list = await getPendingPickupOrdersForCrew();
      setPendingOrders(list);
    } finally {
      setLoadingPending(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    getPendingPickupOrdersForCrew()
      .then((list) => {
        if (!cancelled) setPendingOrders(list);
      })
      .finally(() => {
        if (!cancelled) setLoadingPending(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const runVerification = useCallback(async (rawCode: string) => {
    const code = extractTokenFromQrPayload(rawCode);
    if (!code) return;

    setTokenInput(code);
    setIsVerifying(true);
    setResult(null);

    const res = await verifyAndClaimPickup(code);
    setResult(res);
    setIsVerifying(false);
    if (res.success) {
      loadPending();
    }
  }, [loadPending]);

  const {
    videoRef,
    isCameraActive,
    cameraError,
    setCameraError,
    startCamera,
    stopCamera,
  } = useCameraScanner({
    formats: HANDOVER_QR_FORMATS,
    onDetected: runVerification,
  });

  const handleVerify = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setCameraError(null);
    await runVerification(tokenInput);
  };

  return (
    <div className="space-y-4 pb-20">
      {/* Top Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Link
            href="/crew/dashboard"
            className="p-1.5 rounded-full bg-white border border-neutral-4 text-slate-700"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-lg font-black text-slate-900 leading-tight">
              Pemindai &amp; Handover Kasir
            </h1>
            <p className="text-[11px] text-slate-500">
              Scan QR konsumen untuk pembayaran tunai atau serah terima produk
            </p>
          </div>
        </div>
      </div>

      {/* Live Camera Scanner Box */}
      <div className="bg-[#00262B] rounded-none p-5 text-white text-center space-y-4 border border-emerald-950 relative overflow-hidden">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-[#ABFFAE] uppercase tracking-wider">
            Kamera QR Handover
          </span>
          <button
            type="button"
            onClick={isCameraActive ? stopCamera : startCamera}
            className={`px-3 py-1.5 font-bold text-xs flex items-center gap-1.5 transition cursor-pointer ${
              isCameraActive
                ? "bg-rose-600 hover:bg-rose-500 text-white"
                : "bg-[#ABFFAE] hover:bg-[#95f499] text-[#00262B]"
            }`}
          >
            {isCameraActive ? (
              <>
                <CameraOff className="w-3.5 h-3.5" />
                Matikan Kamera
              </>
            ) : (
              <>
                <Camera className="w-3.5 h-3.5" />
                Aktifkan Kamera
              </>
            )}
          </button>
        </div>

        {isCameraActive ? (
          <div className="relative bg-slate-950 border border-emerald-400/50 overflow-hidden">
            <video
              ref={videoRef}
              playsInline
              muted
              className="w-full h-56 object-cover"
            />
            <div className="pointer-events-none absolute inset-x-8 top-1/2 -translate-y-1/2 h-0.5 bg-[#ABFFAE] shadow-[0_0_8px_#ABFFAE]" />
            <div className="px-3 py-1.5 bg-black/70 text-[11px] text-[#ABFFAE] font-mono">
              Arahkan kamera ke QR Code tiket konsumen
            </div>
          </div>
        ) : (
          <div className="w-48 h-48 mx-auto rounded-none border-2 border-dashed border-[#ABFFAE]/70 flex flex-col items-center justify-center p-4 relative bg-white/5">
            <QrCode className="w-16 h-16 text-[#ABFFAE]" />
            <span className="text-[10px] text-slate-300 mt-2 font-mono">
              Klik &quot;Aktifkan Kamera&quot; untuk scan QR konsumen
            </span>
          </div>
        )}

        {cameraError && (
          <div className="p-2.5 bg-rose-950/80 border border-rose-700 text-rose-200 text-xs text-left flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
            <span>{cameraError}</span>
          </div>
        )}

        <p className="text-xs text-slate-300">
          Atau ketikkan kode klaim 6-digit konsumen secara manual di bawah ini.
        </p>
      </div>

      {/* Manual Input Form */}
      <form
        onSubmit={handleVerify}
        className="bg-white rounded-none p-4 border border-neutral-4 space-y-3"
      >
        <label className="block text-xs font-bold text-slate-700">
          Input Kode Pengambilan / Token QR:
        </label>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={tokenInput}
              onChange={(e) => setTokenInput(e.target.value.toUpperCase())}
              placeholder="Contoh: NB-8821"
              className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-300 rounded-none font-mono text-sm font-bold text-slate-900 placeholder:font-sans placeholder:font-normal focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
          <button
            type="submit"
            disabled={isVerifying || !tokenInput.trim()}
            className="px-5 py-2.5 bg-[#00262B] text-[#ABFFAE] text-xs font-extrabold rounded-none disabled:opacity-50 active:scale-95 cursor-pointer"
          >
            {isVerifying ? "Mengecek..." : "Validasi"}
          </button>
        </div>

        {/* Daftar Pesanan Aktif Menunggu Pengambilan dari Database */}
        <div className="pt-3 border-t border-slate-100 space-y-2">
          <div className="flex items-center justify-between text-[11px] text-slate-600 font-semibold">
            <span>Pesanan Aktif Menunggu Ambil ({pendingOrders.length}):</span>
            <button
              type="button"
              onClick={loadPending}
              disabled={loadingPending}
              className="inline-flex items-center gap-1 text-[#00262B] hover:underline cursor-pointer"
            >
              <RefreshCw className={`w-3 h-3 ${loadingPending ? "animate-spin" : ""}`} />
              <span>Refresh</span>
            </button>
          </div>
          {pendingOrders.length === 0 ? (
            <p className="text-[11px] text-slate-400">
              {loadingPending
                ? "Memuat daftar pesanan gerai..."
                : "Tidak ada pesanan yang menunggu diambil saat ini."}
            </p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {pendingOrders.map((po) => (
                <button
                  key={po.id}
                  type="button"
                  onClick={() => runVerification(po.pickupCode)}
                  className="px-2.5 py-1 bg-slate-100 hover:bg-[#ABFFAE]/50 border border-slate-200 font-mono text-[11px] font-bold text-[#00262B] cursor-pointer"
                  title={`${po.orderNumber} (${formatRupiah(po.totalAmount)})`}
                >
                  {po.pickupCode} • {formatRupiah(po.totalAmount)}
                </button>
              ))}
            </div>
          )}
        </div>
      </form>

      {/* Validation Result Box */}
      {result && (
        <div
          className={`rounded-none p-4.5 border space-y-3 animate-in fade-in ${
            result.success
              ? "bg-emerald-50 border-emerald-300 text-emerald-950"
              : "bg-rose-50 border-rose-300 text-rose-950"
          }`}
        >
          <div className="flex items-start gap-2.5">
            {result.success ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
            )}
            <div>
              <h3 className="font-extrabold text-sm">{result.message}</h3>
              {result.success && (
                <p className="text-xs text-emerald-800 mt-1">
                  Status verifikasi sah: Paket surplus pangan siap diserahkan
                  kepada konsumen.
                </p>
              )}
            </div>
          </div>

          {result.success && (
            <div className="bg-white/80 rounded-none p-3 border border-emerald-200 space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Nomor Pesanan:</span>
                <span className="font-mono font-bold text-slate-900">
                  {result.orderNumber}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Metode Pembayaran:</span>
                <span className="font-bold text-slate-900">
                  {result.paymentMethod === "CASH"
                    ? "Bayar Tunai di Kasir"
                    : "Lunas (QRIS/Digital)"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Nilai Pesanan:</span>
                <span className="font-black text-emerald-700">
                  {formatRupiah(result.totalAmount || 28000)}
                </span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
