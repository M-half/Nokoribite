import Link from "next/link";
import { Footer } from "@/components/Footer";
import { ShieldAlert, Globe, Users, ShieldCheck, HeartHandshake, Sliders, Activity, LogOut } from "lucide-react";

export default function SuperAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex bg-slate-900 text-slate-100">
      {/* Sidebar Super Admin */}
      <aside className="w-64 bg-slate-950 flex flex-col justify-between hidden md:flex border-r border-slate-800">
        <div className="p-6 space-y-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-none bg-amber-500 text-slate-950 flex items-center justify-center font-extrabold">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-sm text-white">Nokoribite HQ</div>
              <div className="text-[10px] text-amber-400 font-semibold">SUPER ADMIN PLATFORM</div>
            </div>
          </div>

          <nav className="space-y-1 text-xs font-medium">
            <Link
              href="/platform/overview"
              className="flex items-center gap-3 px-3 py-2.5 rounded-none bg-amber-500/20 text-amber-400 font-bold"
            >
              <Globe className="w-4 h-4" />
              Global GMV & Revenue Hub
            </Link>
            <Link
              href="/platform/overview"
              className="flex items-center gap-3 px-3 py-2.5 rounded-none text-slate-400 hover:bg-slate-900 hover:text-white transition"
            >
              <Users className="w-4 h-4" />
              Mitra Onboarding & Approval
            </Link>
            <Link
              href="/platform/overview"
              className="flex items-center gap-3 px-3 py-2.5 rounded-none text-slate-400 hover:bg-slate-900 hover:text-white transition"
            >
              <ShieldCheck className="w-4 h-4" />
              Security & Anti-Fraud Center
            </Link>
            <Link
              href="/platform/overview"
              className="flex items-center gap-3 px-3 py-2.5 rounded-none text-slate-400 hover:bg-slate-900 hover:text-white transition"
            >
              <HeartHandshake className="w-4 h-4" />
              Dispute & Refund Desk
            </Link>
            <Link
              href="/platform/overview"
              className="flex items-center gap-3 px-3 py-2.5 rounded-none text-slate-400 hover:bg-slate-900 hover:text-white transition"
            >
              <Activity className="w-4 h-4" />
              Worker & Cron Health
            </Link>
            <Link
              href="/platform/overview"
              className="flex items-center gap-3 px-3 py-2.5 rounded-none text-slate-400 hover:bg-slate-900 hover:text-white transition"
            >
              <Sliders className="w-4 h-4" />
              Governance Parameters
            </Link>
          </nav>
        </div>

        <div className="p-4 border-t border-slate-800">
          <Link
            href="/"
            className="flex items-center gap-2 text-xs text-slate-400 hover:text-white transition"
          >
            <LogOut className="w-4 h-4" />
            Kembali ke Beranda Publik
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col bg-slate-900">
        <header className="h-16 bg-slate-950 border-b border-slate-800 px-6 flex items-center justify-between">
          <h1 className="text-lg font-bold text-white">Pusat Operasional & Pengawasan Platform</h1>
          <div className="flex items-center gap-3 text-xs">
            <span className="flex items-center gap-1.5 text-emerald-400 bg-emerald-950/60 border border-emerald-800 px-2.5 py-1 rounded-full">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              Auto-Delist Engine: ACTIVE
            </span>
          </div>
        </header>

        <main className="p-6 flex-1 text-slate-100">{children}</main>
        <Footer />
      </div>
    </div>
  );
}
