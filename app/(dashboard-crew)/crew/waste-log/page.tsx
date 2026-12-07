"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Trash2,
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  Clock,
  FileText,
  Calendar,
  Building2,
  ShieldCheck,
  Plus,
} from "lucide-react";

export default function CrewWasteLogPage() {
  const [logs, setLogs] = useState([
    {
      id: "WO-20261129-01",
      date: "29 Nov 2026, 21:30 WIB",
      productName: "Roti Sisir Mentega Artisan",
      quantity: 2,
      reason: "Tidak Diambil Konsumen (Melewati Cut-Off 21.00 WIB)",
      officer: "Budi Santoso (Kasir Shift 2)",
      status: "DISPOSED_VERIFIED",
    },
    {
      id: "WO-20261128-02",
      date: "28 Nov 2026, 21:30 WIB",
      productName: "Bento Chicken Teriyaki Rice Bowl",
      quantity: 1,
      reason: "Kerusakan Kemasan saat Display Flash Sale",
      officer: "Siti Rahma (Kru QC)",
      status: "DISPOSED_VERIFIED",
    },
  ]);

  const [productName, setProductName] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [reason, setReason] = useState("Tidak Diambil Konsumen (Lewat Cut-Off)");
  const [officer, setOfficer] = useState("Kru Kasir Shift Malam");
  const [submitted, setSubmitted] = useState(false);

  const handleAddLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!productName) return;

    const newLog = {
      id: `WO-${Date.now().toString().slice(-6)}`,
      date: "Hari ini, 21:30 WIB",
      productName,
      quantity,
      reason,
      officer,
      status: "DISPOSED_VERIFIED",
    };

    setLogs([newLog, ...logs]);
    setProductName("");
    setQuantity(1);
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 2500);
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
          <h1 className="text-lg font-black text-slate-900 leading-tight">
            Log Penanganan Makanan Tak Diambil (H-0)
          </h1>
          <p className="text-[11px] text-slate-500">
            Pencatatan resmi pemusnahan / disposisi produk lewat cut-off (UC-29 & FR-38)
          </p>
        </div>
      </div>

      {submitted && (
        <div className="bg-emerald-50 border border-emerald-300 p-3 rounded-none text-xs text-emerald-800 font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>Berita acara pemusnahan resmi berhasil dicatat!</span>
        </div>
      )}

      {/* Input Form Berita Acara Disposisi */}
      <form
        onSubmit={handleAddLog}
        className="bg-white rounded-none p-4 border border-neutral-4 space-y-3 text-xs"
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
          <h2 className="font-extrabold text-slate-900 text-sm flex items-center gap-1.5">
            <Trash2 className="w-4 h-4 text-rose-600" />
            <span>Form Berita Acara Write-Off H-0</span>
          </h2>
          <span className="text-[10px] text-slate-400 font-mono">SOP Gerai Ritel</span>
        </div>

        <div className="space-y-2.5">
          <div>
            <label className="font-bold text-slate-700 block mb-1">Nama Produk / SKU:</label>
            <input
              type="text"
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              placeholder="Contoh: Croissant Cokelat (Batch Sore)"
              className="w-full p-2.5 border border-neutral-4 rounded-none bg-slate-50 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="font-bold text-slate-700 block mb-1">Jumlah Porsi:</label>
              <input
                type="number"
                min={1}
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                className="w-full p-2.5 border border-neutral-4 rounded-none bg-slate-50 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                required
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">Petugas Kasir/QC:</label>
              <input
                type="text"
                value={officer}
                onChange={(e) => setOfficer(e.target.value)}
                className="w-full p-2.5 border border-neutral-4 rounded-none bg-slate-50 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                required
              />
            </div>
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1">Alasan Disposisi / Write-Off:</label>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full p-2.5 border border-neutral-4 rounded-none bg-slate-50 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="Tidak Diambil Konsumen (Lewat Cut-Off 21.00 WIB)">
                Tidak Diambil Konsumen (Lewat Cut-Off 21.00 WIB)
              </option>
              <option value="Gagal Uji Organoleptik Akhir">Gagal Uji Organoleptik Akhir</option>
              <option value="Kemasan Rusak / Segel Terbuka">Kemasan Rusak / Segel Terbuka</option>
            </select>
          </div>
        </div>

        <button
          type="submit"
          className="w-full py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-none transition flex items-center justify-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>Simpan Berita Acara Disposisi</span>
        </button>
      </form>

      {/* Tabel Log Pemusnahan */}
      <div className="bg-white rounded-none p-4 border border-neutral-4 space-y-3 text-xs">
        <h3 className="font-extrabold text-slate-900 text-sm flex items-center gap-1.5">
          <FileText className="w-4 h-4 text-emerald-600" />
          <span>Riwayat Log Pemusnahan Resmi</span>
        </h3>

        <div className="space-y-2.5">
          {logs.map((log) => (
            <div
              key={log.id}
              className="p-3 rounded-none border border-neutral-4 bg-slate-50 space-y-1.5"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono font-bold text-slate-900 text-xs">{log.id}</span>
                <span className="text-[10px] bg-slate-200 text-slate-700 px-2 py-0.5 rounded font-bold">
                  Disposed & Verified
                </span>
              </div>
              <div className="font-bold text-slate-800 text-xs">{log.productName} ({log.quantity} porsi)</div>
              <p className="text-[11px] text-rose-700 font-medium">Alasan: {log.reason}</p>
              <div className="flex justify-between items-center text-[10px] text-slate-400 pt-1 border-t border-neutral-4/60">
                <span>Waktu: {log.date}</span>
                <span>Petugas: {log.officer}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
