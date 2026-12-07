"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  DollarSign,
  PackageCheck,
  AlertCircle,
  TrendingUp,
  Leaf,
  Star,
  CheckCircle2,
  Clock,
  FileSpreadsheet,
  Save,
  Send,
  ShieldCheck,
  Plus,
  Trash2,
} from "lucide-react";
import { formatRupiah } from "@/lib/utils";
import type { AdminTabKey } from "../../AdminSidebarNav";

interface BranchConfig {
  id: string;
  name: string;
  code: string;
  address: string;
  cutoff: string;
  isActive: boolean;
  itemsToday: number;
  qcPassedCount: number;
  status: string;
  statusColor: string;
  qrisRevenue: number;
  cashRevenue: number;
  wasteSavedKg: number;
}

function AdminOverviewContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeSection = (searchParams.get("tab") as AdminTabKey | null) ?? "overview";

  const [branches, setBranches] = useState<BranchConfig[]>([]);
  const [newBranchName, setNewBranchName] = useState("");
  const [newBranchCode, setNewBranchCode] = useState("");
  const [newBranchAddress, setNewBranchAddress] = useState("");
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [settlementRequested, setSettlementRequested] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [storeReply, setStoreReply] = useState(
    "Terima kasih atas ulasannya kak Dimas! Selamat menikmati makanan rescue hari ini."
  );

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const loadBranches = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/stores");
      const data = await res.json();
      if (res.ok && data.success) {
        setBranches(data.branches || []);
      }
    } catch {
      // Abaikan gangguan jaringan sementara
    }
  }, []);

  useEffect(() => {
    Promise.resolve().then(() => loadBranches());
  }, [loadBranches]);

  const setSection = (key: AdminTabKey) => {
    router.push(key === "overview" ? "/admin/overview" : `/admin/overview?tab=${key}`);
  };

  const handleCutoffChange = async (id: string, newCutoff: string) => {
    setBranches((prev) =>
      prev.map((b) => (b.id === id ? { ...b, cutoff: newCutoff } : b))
    );
    await fetch(`/api/admin/stores/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cutoff: newCutoff }),
    });
  };

  const handleToggleBranch = async (id: string, currentActive: boolean) => {
    setBranches((prev) =>
      prev.map((b) => (b.id === id ? { ...b, isActive: !currentActive } : b))
    );
    const res = await fetch(`/api/admin/stores/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !currentActive }),
    });
    if (res.ok) {
      showToast(`Status cabang diperbarui ke ${!currentActive ? "Aktif" : "Nonaktif"}.`);
    }
  };

  const handleAddBranch = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/stores", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        storeName: newBranchName,
        branchCode: newBranchCode,
        address: newBranchAddress,
        h1CutoffTime: "21:00",
      }),
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      showToast(data.error || "Gagal menambah cabang.");
      return;
    }
    setNewBranchName("");
    setNewBranchCode("");
    setNewBranchAddress("");
    showToast("Cabang gerai baru berhasil ditambahkan ke PostgreSQL.");
    await loadBranches();
  };

  const handleDeleteBranch = async (id: string, name: string) => {
    if (!window.confirm(`Hapus cabang "${name}"?`)) return;
    const res = await fetch(`/api/admin/stores/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok || !data.success) {
      showToast(data.error || "Gagal menghapus cabang.");
      return;
    }
    showToast(`Cabang ${name} dihapus.`);
    await loadBranches();
  };

  const totalQris = branches.reduce((acc, b) => acc + b.qrisRevenue, 0);
  const totalCash = branches.reduce((acc, b) => acc + b.cashRevenue, 0);
  const totalGross = totalQris + totalCash;
  const storeShare = Math.round(totalGross * 0.85);
  const platformFee = totalGross - storeShare;

  return (
    <div className="space-y-6 font-satoshi">
      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed top-20 right-6 z-50 bg-[#00262B] text-[#ABFFAE] text-xs font-bold px-5 py-3 rounded-none border border-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Mobile / Quick Section Switcher */}
      <div className="flex flex-wrap items-center gap-2 border-b border-neutral-4 pb-3">
        {[
          { key: "overview" as const, label: "Overview & Loss Recovery" },
          { key: "branches" as const, label: "Konfigurasi Cabang & Cut-Off" },
          { key: "financials" as const, label: "Rekonsiliasi Finansial" },
          { key: "audit" as const, label: "Audit Kepatuhan Sortir" },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setSection(tab.key)}
            className={`px-4 py-2 rounded-none text-xs font-bold border transition ${
              activeSection === tab.key
                ? "bg-[#00262B] text-[#ABFFAE] border-[#00262B]"
                : "bg-white text-slate-700 border-neutral-4 hover:bg-[#E6E9EA]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ============================================================ */}
      {/* 1. OVERVIEW & LOSS RECOVERY                                  */}
      {/* ============================================================ */}
      {activeSection === "overview" && (
        <div className="space-y-6">
          {/* ESG Banner */}
          <div className="bg-[#00262B] text-white rounded-none p-6 border border-emerald-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-bold text-[#ABFFAE]">
                <Leaf className="w-4 h-4" />
                <span>Laporan Dampak Keberlanjutan &amp; ESG Ritel</span>
              </div>
              <h2 className="text-xl font-extrabold text-white">
                Monitoring Penyelamatan Surplus Pangan Segar
              </h2>
              <p className="text-xs text-slate-300 max-w-xl">
                Data teragregasi otomatis dari seluruh gerai mitra ritel aktif di wilayah Jabodetabek.
              </p>
            </div>

            <span className="text-xs bg-white/10 text-slate-200 px-3.5 py-2 rounded-none font-mono">
              Periode: Desember 2026
            </span>
          </div>

          {/* 4 Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 bg-white rounded-none border border-neutral-4 space-y-2">
              <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
                <span>Loss Recovery Terpulihkan</span>
                <DollarSign className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="text-2xl font-black text-slate-900">{formatRupiah(totalGross)}</div>
              <div className="text-[11px] text-emerald-700 font-bold flex items-center gap-1">
                <TrendingUp className="w-3.5 h-3.5" /> +24.8% efisiensi biaya
              </div>
            </div>

            <div className="p-5 bg-white rounded-none border border-neutral-4 space-y-2">
              <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
                <span>Porsi Makanan Terselamatkan</span>
                <PackageCheck className="w-4 h-4 text-indigo-600" />
              </div>
              <div className="text-2xl font-black text-slate-900">548 Porsi</div>
              <div className="text-[11px] text-slate-500">Bakery (78%), Bento/RTE (22%)</div>
            </div>

            <div className="p-5 bg-white rounded-none border border-neutral-4 space-y-2">
              <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
                <span>Tingkat Penyelamatan (Rescue Rate)</span>
                <TrendingUp className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="text-2xl font-black text-emerald-700">82.4%</div>
              <div className="text-[11px] text-slate-500">Target minimal SOP: 70%</div>
            </div>

            <div className="p-5 bg-white rounded-none border border-neutral-4 space-y-2">
              <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
                <span>Reduksi Emisi Karbon (CO2e)</span>
                <AlertCircle className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="text-2xl font-black text-slate-900">1.370 kg CO2e</div>
              <div className="text-[11px] text-emerald-700 font-semibold">Setara 12 pohon ditanam</div>
            </div>
          </div>

          {/* Quick Branch Summary Table */}
          <div className="bg-white rounded-none border border-neutral-4 p-6 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h3 className="text-sm font-extrabold text-slate-900">
                Ringkasan Performa Cabang Hari Ini
              </h3>
              <button
                type="button"
                onClick={() => setSection("audit")}
                className="text-xs font-bold text-[#00262B] hover:underline"
              >
                Lihat Detail Audit QC →
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 font-bold border-b border-neutral-4">
                  <tr>
                    <th className="p-3">Nama Gerai</th>
                    <th className="p-3">Jam Cut-Off</th>
                    <th className="p-3">Batch Surplus</th>
                    <th className="p-3">Omzet Recovery</th>
                    <th className="p-3">Pangan Diselamatkan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-4 text-slate-700">
                  {branches.map((b) => (
                    <tr key={b.code}>
                      <td className="p-3 font-bold text-slate-900">{b.name}</td>
                      <td className="p-3 font-mono">{b.cutoff} WIB</td>
                      <td className="p-3 font-bold">{b.itemsToday} Item</td>
                      <td className="p-3 font-bold text-emerald-700">
                        {formatRupiah(b.qrisRevenue + b.cashRevenue)}
                      </td>
                      <td className="p-3 font-bold">{b.wasteSavedKg} kg</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* 2. KONFIGURASI CABANG & CUT-OFF                              */}
      {/* ============================================================ */}
      {activeSection === "branches" && (
        <div className="bg-white rounded-none border border-neutral-4 p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-4 pb-4">
            <div>
              <h2 className="text-base font-extrabold text-slate-900">
                Konfigurasi Cabang &amp; Jam Cut-Off Harian
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Atur batas waktu penjemputan (cut-off) dan status operasional masing-masing gerai mitra.
              </p>
            </div>
            <button
              type="button"
              onClick={() => showToast("Konfigurasi jam cut-off & status cabang berhasil disimpan.")}
              className="px-4 py-2.5 bg-[#00262B] hover:bg-[#335155] active:bg-[#193B3F] text-white text-xs font-bold rounded-none inline-flex items-center gap-2 self-start sm:self-auto"
            >
              <Save className="w-4 h-4" />
              <span>Simpan Konfigurasi</span>
            </button>
          </div>

          <form
            onSubmit={handleAddBranch}
            className="p-4 bg-slate-50 border border-neutral-4 grid grid-cols-1 md:grid-cols-4 gap-3 text-xs"
          >
            <input
              type="text"
              required
              minLength={3}
              value={newBranchName}
              onChange={(e) => setNewBranchName(e.target.value)}
              placeholder="Nama Gerai Baru"
              className="px-3 py-2 bg-white border border-neutral-4 text-[#00262B]"
            />
            <input
              type="text"
              required
              minLength={2}
              value={newBranchCode}
              onChange={(e) => setNewBranchCode(e.target.value)}
              placeholder="Kode Cabang (mis. KNG-03)"
              className="px-3 py-2 bg-white border border-neutral-4 text-[#00262B] font-mono"
            />
            <input
              type="text"
              required
              minLength={5}
              value={newBranchAddress}
              onChange={(e) => setNewBranchAddress(e.target.value)}
              placeholder="Alamat Lengkap Gerai"
              className="px-3 py-2 bg-white border border-neutral-4 text-[#00262B]"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-[#00262B] text-[#ABFFAE] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Cabang</span>
            </button>
          </form>

          <div className="space-y-4">
            {branches.map((b) => (
              <div
                key={b.id}
                className="p-4 bg-slate-50 border border-neutral-4 rounded-none flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-slate-900">{b.name}</span>
                    <span className="text-[11px] font-mono text-slate-600 bg-white px-2 py-0.5 border border-neutral-4">
                      #{b.code}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">{b.address}</p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <label className="flex items-center gap-2 text-xs">
                    <Clock className="w-4 h-4 text-slate-500" />
                    <span className="font-semibold text-slate-700">Cut-Off:</span>
                    <select
                      value={b.cutoff}
                      onChange={(e) => handleCutoffChange(b.id, e.target.value)}
                      className="h-9 px-3 bg-white border border-neutral-4 rounded-none text-xs font-bold text-[#00262B]"
                    >
                      <option value="20:00">20:00 WIB</option>
                      <option value="20:30">20:30 WIB</option>
                      <option value="21:00">21:00 WIB</option>
                      <option value="21:30">21:30 WIB</option>
                    </select>
                  </label>

                  <button
                    type="button"
                    onClick={() => handleToggleBranch(b.id, b.isActive)}
                    className={`px-3.5 py-2 text-xs font-bold border rounded-none transition cursor-pointer ${
                      b.isActive
                        ? "bg-[#ABFFAE] text-[#00262B] border-emerald-400 hover:bg-[#89CC8B]"
                        : "bg-rose-50 text-rose-700 border-rose-300 hover:bg-rose-100"
                    }`}
                  >
                    {b.isActive ? "Gerai Aktif" : "Gerai Nonaktif"}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeleteBranch(b.id, b.name)}
                    title="Hapus cabang"
                    className="p-2 bg-white border border-neutral-4 text-rose-700 hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* 3. REKONSILIASI FINANSIAL                                    */}
      {/* ============================================================ */}
      {activeSection === "financials" && (
        <div className="space-y-6">
          <div className="bg-white rounded-none border border-neutral-4 p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-4 pb-4">
              <div>
                <h2 className="text-base font-extrabold text-slate-900">
                  Laporan Rekonsiliasi Penjualan &amp; Bagi Hasil Platform
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Skema bagi hasil transparan: 85% hak bersih gerai mitra, 15% komisi operasional platform.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => showToast("Laporan rekonsiliasi CSV siap diunduh.")}
                  className="px-3.5 py-2 bg-white hover:bg-[#E6E9EA] text-[#00262B] border border-neutral-4 text-xs font-bold rounded-none inline-flex items-center gap-1.5"
                >
                  <FileSpreadsheet className="w-4 h-4" />
                  <span>Ekspor CSV</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSettlementRequested(true);
                    showToast("Permintaan pencairan dana (Settlement) telah dikirim.");
                  }}
                  disabled={settlementRequested}
                  className="px-4 py-2 bg-[#00262B] hover:bg-[#335155] active:bg-[#193B3F] text-white text-xs font-bold rounded-none disabled:opacity-60"
                >
                  {settlementRequested ? "Settlement Diproses" : "Ajukan Settlement"}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
              <div className="p-4 bg-slate-50 rounded-none border border-neutral-4 space-y-1">
                <div className="text-slate-500">Total Non-Tunai (QRIS):</div>
                <div className="text-lg font-black text-slate-900">{formatRupiah(totalQris)}</div>
              </div>
              <div className="p-4 bg-slate-50 rounded-none border border-neutral-4 space-y-1">
                <div className="text-slate-500">Total Tunai di Kasir:</div>
                <div className="text-lg font-black text-slate-900">{formatRupiah(totalCash)}</div>
              </div>
              <div className="p-4 bg-slate-50 rounded-none border border-neutral-4 space-y-1">
                <div className="text-slate-500">Komisi Platform (15%):</div>
                <div className="text-lg font-black text-slate-900">{formatRupiah(platformFee)}</div>
              </div>
              <div className="p-4 bg-emerald-50 rounded-none border border-emerald-200 space-y-1">
                <div className="text-emerald-800 font-medium">Bagi Hasil Bersih Toko (85%):</div>
                <div className="text-lg font-black text-emerald-800">{formatRupiah(storeShare)}</div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 font-bold border-b border-neutral-4">
                  <tr>
                    <th className="p-3">Cabang</th>
                    <th className="p-3">QRIS / Non-Tunai</th>
                    <th className="p-3">Tunai Kasir</th>
                    <th className="p-3">Hak Bersih Gerai (85%)</th>
                    <th className="p-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-4 text-slate-700">
                  {branches.map((b) => {
                    const branchTotal = b.qrisRevenue + b.cashRevenue;
                    return (
                      <tr key={b.code}>
                        <td className="p-3 font-bold text-slate-900">{b.name}</td>
                        <td className="p-3">{formatRupiah(b.qrisRevenue)}</td>
                        <td className="p-3">{formatRupiah(b.cashRevenue)}</td>
                        <td className="p-3 font-bold text-emerald-700">
                          {formatRupiah(Math.round(branchTotal * 0.85))}
                        </td>
                        <td className="p-3">
                          <span className="px-2.5 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold text-[11px]">
                            {settlementRequested ? "Dalam Proses Transfer" : "Siap Settlement"}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* 4. AUDIT KEPATUHAN SORTIR & ULASAN                           */}
      {/* ============================================================ */}
      {activeSection === "audit" && (
        <div className="space-y-6">
          {/* Audit 5-Foto QC */}
          <div className="bg-white rounded-none border border-neutral-4 p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-700" />
                <h2 className="text-base font-extrabold text-slate-900">
                  Audit Kepatuhan Sortir &amp; Standar 5-Foto QC
                </h2>
              </div>
              <span className="text-xs text-slate-500 font-mono">SOP: 5 Foto Wajib Organoleptik</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 font-bold border-b border-neutral-4">
                  <tr>
                    <th className="p-3">Nama Gerai</th>
                    <th className="p-3">Kode</th>
                    <th className="p-3">Jam Cut-Off</th>
                    <th className="p-3">Batch Surplus</th>
                    <th className="p-3">Kelengkapan Foto QC</th>
                    <th className="p-3">Status Audit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-4 text-slate-700">
                  {branches.map((b) => (
                    <tr key={b.code}>
                      <td className="p-3 font-bold text-slate-900">{b.name}</td>
                      <td className="p-3 font-mono text-slate-500">#{b.code}</td>
                      <td className="p-3 font-mono">{b.cutoff} WIB</td>
                      <td className="p-3 font-bold">{b.itemsToday} Item</td>
                      <td className="p-3 font-bold text-[#00262B]">{b.qcPassedCount}/5 Foto QC</td>
                      <td className="p-3">
                        <span className={`px-2.5 py-1 rounded-none text-[11px] font-bold ${b.statusColor}`}>
                          {b.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Ulasan Konsumen & Balasan Gerai */}
          <div className="bg-white rounded-none border border-neutral-4 p-6 space-y-4">
            <h3 className="text-sm font-extrabold text-slate-900">
              Ulasan Konsumen Terverifikasi &amp; Respon Mitra
            </h3>

            <div className="p-4 bg-slate-50 rounded-none border border-neutral-4 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-extrabold text-slate-900">Dimas Anggara</span>
                  <span className="text-slate-500 text-[11px] ml-2">• Gerai Sudirman</span>
                </div>
                <div className="flex text-amber-500">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-amber-500" />
                  ))}
                </div>
              </div>
              <p className="text-slate-700">
                &quot;Kondisi croissant masih sangat renyah dan wangi! Benar-benar hemat 50% dan membantu kurangi food waste.&quot;
              </p>
              <div className="bg-white p-3 rounded-none border-l-2 border-emerald-600 text-[11px] text-slate-600">
                <span className="font-bold text-slate-800">Balasan Gerai: </span>
                {storeReply}
              </div>

              <div className="flex gap-2 pt-1">
                <input
                  type="text"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Perbarui balasan resmi gerai..."
                  className="flex-1 h-9 px-3 bg-white border border-neutral-4 rounded-none text-xs text-slate-900 focus:outline-none focus:border-[#00262B]"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!replyText.trim()) return;
                    setStoreReply(replyText.trim());
                    setReplyText("");
                    showToast("Balasan ulasan berhasil diperbarui.");
                  }}
                  className="px-4 h-9 bg-[#00262B] hover:bg-[#335155] text-white text-xs font-bold rounded-none inline-flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Kirim</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminOverviewPage() {
  return (
    <Suspense fallback={<div className="h-96 bg-white border border-neutral-4 animate-pulse" />}>
      <AdminOverviewContent />
    </Suspense>
  );
}
