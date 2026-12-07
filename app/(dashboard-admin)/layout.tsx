import { Suspense } from "react";
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Store, LogOut } from "lucide-react";
import { AdminSidebarNav } from "./AdminSidebarNav";

export default function AdminRitelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Sidebar Desktop */}
      <aside className="w-64 bg-[#00262B] text-white flex flex-col justify-between hidden md:flex border-r border-emerald-950 shrink-0">
        <div className="p-6 space-y-6">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-none bg-[#ABFFAE] text-[#00262B] flex items-center justify-center font-bold">
              <Store className="w-4 h-4" />
            </div>
            <div>
              <div className="font-bold text-sm text-white">Nokoribite Admin</div>
              <div className="text-[10px] text-[#ABFFAE]">Portal Mitra Ritel</div>
            </div>
          </div>

          <Suspense fallback={<div className="h-40 animate-pulse bg-white/5" />}>
            <AdminSidebarNav />
          </Suspense>
        </div>

        <div className="p-4 border-t border-white/10">
          <Link
            href="/"
            className="flex items-center gap-2 text-xs text-slate-300 hover:text-white transition"
          >
            <LogOut className="w-4 h-4" />
            Keluar ke Beranda
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-neutral-4 px-6 flex items-center justify-between gap-4">
          <h1 className="text-lg font-bold text-[#00262B] truncate">Dashboard Mitra Ritel</h1>
          <div className="text-xs font-semibold text-[#00262B] bg-neutral-2 border border-neutral-4 px-3 py-1.5 rounded-none shrink-0">
            PT Retail Indomarco Prima (3 Gerai Terdaftar)
          </div>
        </header>

        <main className="p-6 flex-1">{children}</main>
        <Footer />
      </div>
    </div>
  );
}
