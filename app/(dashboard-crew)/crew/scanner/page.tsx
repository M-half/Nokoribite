"use client";

import { useState } from "react";
import Link from "next/link";
import { QrCode, CheckCircle2, AlertCircle, ArrowLeft, Store, ShieldCheck, KeyRound } from "lucide-react";
import { verifyAndClaimPickup, VerifyPickupResult } from "@/lib/actions/crew";
import { formatRupiah } from "@/lib/utils";

export default function CrewScannerPage() {
  const [tokenInput, setTokenInput] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [result, setResult] = useState<VerifyPickupResult | null>(null);

  const handleVerify = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!tokenInput.trim()) return;

    setIsVerifying(true);
    setResult(null);

    const res = await verifyAndClaimPickup(tokenInput);
    setResult(res);
    setIsVerifying(false);
  };

  const handleQuickDemoCode = (code: string) => {
    setTokenInput(code);
    setIsVerifying(true);
    verifyAndClaimPickup(code).then((res) => {
      setResult(res);
      setIsVerifying(false);
    });
  };

  return (
    <div className="space-y-4 pb-20">
      {/* Top Header */}
      <div className="flex items-center gap-2">
        <Link
          href="/crew/dashboard"
          className="p-1.5 rounded-full bg-white border border-neutral-4 text-slate-700"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="text-lg font-black text-slate-900 leading-tight">Pemindai & Handover Kasir</h1>
          <p className="text-[11px] text-slate-500">Validasi klaim tiket konsumen sebelum penyerahan paket</p>
        </div>
      </div>

      {/* Camera Simulator Box */}
      <div className="bg-slate-900 rounded-none p-6 text-white text-center space-y-4 border-2 border-slate-800 relative overflow-hidden">
        <div className="w-48 h-48 mx-auto rounded-none border-2 border-dashed border-emerald-400/80 flex flex-col items-center justify-center p-4 relative bg-slate-800/40 backdrop-blur-xs">
          <QrCode className="w-16 h-16 text-emerald-400 animate-pulse" />
          <span className="text-[10px] text-slate-300 mt-2 font-mono">Arahkan kamera ke QR konsumen</span>
          {/* Scanning line animation */}
          <div className="absolute inset-x-2 h-0.5 bg-emerald-400 shadow-[0_0_8px_#34d399] top-1/2 -translate-y-1/2" />
        </div>

        <p className="text-xs text-slate-300">
          Kamera aktif (Mode Kasir Toko). Atau ketikkan 6-digit kode klaim manual di bawah.
        </p>
      </div>

      {/* Manual Input Form */}
      <form onSubmit={handleVerify} className="bg-white rounded-none p-4 border border-neutral-4 space-y-3">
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
            className="px-5 py-2.5 bg-[#00262B] text-[#ABFFAE] text-xs font-extrabold rounded-none disabled:opacity-50 active:scale-95"
          >
            {isVerifying ? "Mengecek..." : "Validasi"}
          </button>
        </div>

        {/* Demo Fast Fill Buttons */}
        <div className="pt-2 border-t border-slate-100 flex items-center gap-1.5 text-[11px] text-slate-500">
          <span>Tes Cepat:</span>
          <button
            type="button"
            onClick={() => handleQuickDemoCode("NB-8821")}
            className="px-2 py-0.5 bg-slate-100 hover:bg-slate-200 rounded font-mono font-bold text-slate-700"
          >
            NB-8821
          </button>
          <button
            type="button"
            onClick={() => handleQuickDemoCode("NB-7719")}
            className="px-2 py-0.5 bg-slate-100 hover:bg-slate-200 rounded font-mono font-bold text-slate-700"
          >
            NB-7719
          </button>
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
                  Status verifikasi sah: Paket surplus pangan siap diserahkan kepada konsumen.
                </p>
              )}
            </div>
          </div>

          {result.success && (
            <div className="bg-white/80 rounded-none p-3 border border-emerald-200 space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Nomor Pesanan:</span>
                <span className="font-mono font-bold text-slate-900">{result.orderNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Metode Pembayaran:</span>
                <span className="font-bold text-slate-900">
                  {result.paymentMethod === "CASH" ? "Bayar Tunai di Kasir" : "Lunas (QRIS/Digital)"}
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
