import Link from "next/link";
import {
  Globe,
  DollarSign,
  ShieldAlert,
  Store,
  TrendingUp,
  Users,
  ShieldCheck,
  Activity,
  ArrowRight,
} from "lucide-react";

export default function SuperAdminOverviewPage() {
  return (
    <div className="space-y-6">
      {/* Hero Banner Ringkas */}
      <div className="p-6 bg-[#00262B] text-white border border-emerald-950 rounded-none flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 bg-[#ABFFAE] text-[#00262B]">
            Global GMV & Revenue Hub
          </span>
          <h2 className="text-xl font-extrabold font-satoshi text-white">
            Kontrol Ekosistem Penyelamatan Pangan Nasional
          </h2>
          <p className="text-xs text-slate-300 font-inter">
            Ringkasan performa GMV, pendapatan komisi platform, serta akses cepat ke setiap modul tugas Super Admin.
          </p>
        </div>
        <Link
          href="/platform/partners"
          className="px-4 py-2.5 bg-[#ABFFAE] hover:bg-[#95f499] text-[#00262B] text-xs font-bold transition"
        >
          Kelola Akun Mitra (CRUD)
        </Link>
      </div>

      {/* Global Platform KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="p-5 bg-white rounded-none border border-slate-200 space-y-2">
          <div className="flex items-center justify-between text-[#546E71] text-xs font-semibold">
            <span>Total GMV Nasional</span>
            <Globe className="w-4 h-4 text-[#00262B]" />
          </div>
          <div className="text-2xl font-extrabold font-satoshi text-[#00262B]">
            Rp128.450.000
          </div>
          <div className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" /> +24.6% bulan ini
          </div>
        </div>

        <div className="p-5 bg-white rounded-none border border-slate-200 space-y-2">
          <div className="flex items-center justify-between text-[#546E71] text-xs font-semibold">
            <span>Pendapatan Komisi (Take-Rate)</span>
            <DollarSign className="w-4 h-4 text-emerald-700" />
          </div>
          <div className="text-2xl font-extrabold font-satoshi text-emerald-700">
            Rp19.267.500
          </div>
          <div className="text-[11px] text-[#546E71]">Rata-rata take-rate 15%</div>
        </div>

        <div className="p-5 bg-white rounded-none border border-slate-200 space-y-2">
          <div className="flex items-center justify-between text-[#546E71] text-xs font-semibold">
            <span>Jaringan Gerai Ritel Aktif</span>
            <Store className="w-4 h-4 text-[#00262B]" />
          </div>
          <div className="text-2xl font-extrabold font-satoshi text-[#00262B]">
            48 Gerai
          </div>
          <div className="text-[11px] text-[#546E71]">Jabodetabek (3 Mitra Besar)</div>
        </div>

        <div className="p-5 bg-white rounded-none border border-slate-200 space-y-2">
          <div className="flex items-center justify-between text-[#546E71] text-xs font-semibold">
            <span>Dispute & Fraud Alerts</span>
            <ShieldAlert className="w-4 h-4 text-emerald-700" />
          </div>
          <div className="text-2xl font-extrabold font-satoshi text-[#00262B]">
            0 Kasus
          </div>
          <div className="text-[11px] text-[#546E71]">Semua QR token tervalidasi aman</div>
        </div>
      </div>

      {/* Shortcut Modul Tugas Super Admin */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link
          href="/platform/partners"
          className="p-5 bg-white border border-slate-200 hover:border-[#00262B] transition space-y-3 group"
        >
          <div className="flex items-center justify-between">
            <div className="w-9 h-9 bg-[#00262B] text-[#ABFFAE] flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
            <ArrowRight className="w-4 h-4 text-[#546E71] group-hover:text-[#00262B] transition" />
          </div>
          <div className="space-y-1">
            <h3 className="font-bold text-sm font-satoshi text-[#00262B]">
              Mitra Onboarding & Role CRUD
            </h3>
            <p className="text-xs text-[#546E71]">
              Tambah, edit, filter, dan hapus akun mitra Admin Ritel dan Crew Store di PostgreSQL.
            </p>
          </div>
        </Link>

        <Link
          href="/platform/security"
          className="p-5 bg-white border border-slate-200 hover:border-[#00262B] transition space-y-3 group"
        >
          <div className="flex items-center justify-between">
            <div className="w-9 h-9 bg-[#00262B] text-[#ABFFAE] flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <ArrowRight className="w-4 h-4 text-[#546E71] group-hover:text-[#00262B] transition" />
          </div>
          <div className="space-y-1">
            <h3 className="font-bold text-sm font-satoshi text-[#00262B]">
              Security & Anti-Fraud Center
            </h3>
            <p className="text-xs text-[#546E71]">
              Audit verifikasi token QR HMAC-SHA256, webhook pembayaran, dan kepatuhan RBAC.
            </p>
          </div>
        </Link>

        <Link
          href="/platform/workers"
          className="p-5 bg-white border border-slate-200 hover:border-[#00262B] transition space-y-3 group"
        >
          <div className="flex items-center justify-between">
            <div className="w-9 h-9 bg-[#00262B] text-[#ABFFAE] flex items-center justify-center">
              <Activity className="w-4 h-4" />
            </div>
            <ArrowRight className="w-4 h-4 text-[#546E71] group-hover:text-[#00262B] transition" />
          </div>
          <div className="space-y-1">
            <h3 className="font-bold text-sm font-satoshi text-[#00262B]">
              Worker & Cron Health
            </h3>
            <p className="text-xs text-[#546E71]">
              Pantau auto-delist produk melewati cut-off dan pelepasan stok reservasi otomatis.
            </p>
          </div>
        </Link>
      </div>
    </div>
  );
}
