import Link from "next/link";
import { Footer } from "@/components/Footer";
import { ShieldAlert, LogOut } from "lucide-react";
import {
  PlatformMobileNav,
  PlatformSidebarNav,
} from "./PlatformSidebarNav";

export default function SuperAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex bg-slate-50 text-[#00262B]">
      {/* Sidebar Super Admin — Nokoribite Deep Teal */}
      <aside className="w-64 bg-[#00262B] text-white flex flex-col justify-between hidden md:flex border-r border-emerald-950 shrink-0">
        <div className="p-6 space-y-6">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-none bg-[#ABFFAE] text-[#00262B] flex items-center justify-center font-extrabold">
              <ShieldAlert className="w-4 h-4" />
            </div>
            <div>
              <div className="font-bold text-sm text-white font-satoshi">
                Nokoribite HQ
              </div>
              <div className="text-[10px] text-[#ABFFAE] font-semibold tracking-wide">
                SUPER ADMIN PLATFORM
              </div>
            </div>
          </div>

          <PlatformSidebarNav />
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
      <div className="flex-1 flex flex-col min-w-0 bg-slate-50">
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-3">
          <h1 className="text-base sm:text-lg font-bold text-[#00262B] font-satoshi truncate">
            Pusat Operasional & Pengawasan Platform
          </h1>
          <div className="flex items-center gap-2 text-xs shrink-0">
            <Link
              href="/"
              className="md:hidden px-2.5 py-1.5 bg-slate-100 border border-slate-200 text-[#00262B] font-semibold"
            >
              Beranda
            </Link>
            <span className="hidden sm:flex items-center gap-1.5 font-semibold text-[#00262B] bg-[#ABFFAE]/40 border border-[#00262B]/20 px-3 py-1.5 rounded-none">
              <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
              Auto-Delist Engine: ACTIVE
            </span>
          </div>
        </header>

        <PlatformMobileNav />

        <main className="p-4 sm:p-6 flex-1 text-[#00262B]">{children}</main>
        <Footer />
      </div>
    </div>
  );
}
