import Link from "next/link";
import { Store, QrCode, ClipboardCheck, ArrowLeft } from "lucide-react";
import { Footer } from "@/components/Footer";

export default function CrewLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col min-h-screen bg-slate-100 pb-16">
      {/* Top Header */}
      <header className="bg-[#00262B] text-white px-4 py-3 sticky top-0 z-40 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-none bg-emerald-600 flex items-center justify-center font-bold text-white">
            <Store className="w-4 h-4" />
          </div>
          <div>
            <div className="font-extrabold text-sm leading-none text-white">Nokoribite Crew Portal</div>
            <div className="text-[10px] text-[#ABFFAE] mt-0.5">Gerai Sudirman (#SDR-001)</div>
          </div>
        </div>

        <Link
          href="/"
          className="text-xs bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-none text-slate-200 font-medium transition"
        >
          Beranda Utama
        </Link>
      </header>

      {/* Main Viewport */}
      <main className="flex-1 max-w-xl mx-auto w-full px-4 py-4">{children}</main>

      <Footer />

      {/* Bottom Nav for In-Store Staff */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-neutral-4 max-w-xl mx-auto">
        <div className="grid grid-cols-2 h-16">
          <Link
            href="/crew/dashboard"
            className="flex flex-col items-center justify-center text-emerald-800 hover:text-emerald-950 font-bold gap-1 border-r border-slate-100"
          >
            <ClipboardCheck className="w-5 h-5 text-emerald-700" />
            <span className="text-[11px]">Sortir &amp; Listing</span>
          </Link>
          <Link
            href="/crew/scanner"
            className="flex flex-col items-center justify-center text-slate-600 hover:text-emerald-800 font-bold gap-1"
          >
            <QrCode className="w-5 h-5 text-slate-600" />
            <span className="text-[11px]">Scan QR Kasir</span>
          </Link>
        </div>
      </nav>
    </div>
  );
}
