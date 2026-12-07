import Link from "next/link";
import { ShieldAlert, ArrowLeft } from "lucide-react";

export default function UnauthorizedPage() {
  return (
    <div className="max-w-md mx-auto my-20 px-4 text-center space-y-6">
      <div className="w-14 h-14 rounded-none bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
        <ShieldAlert className="w-8 h-8" />
      </div>
      <div className="space-y-2">
        <h1 className="text-2xl font-bold text-slate-900">Akses Ditolak (403)</h1>
        <p className="text-sm text-slate-500">
          Akun Anda tidak memiliki izin peran yang sesuai untuk mengakses modul halaman ini.
        </p>
      </div>
      <Link
        href="/auth/login"
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-none bg-slate-900 text-white font-semibold text-xs hover:bg-slate-800 transition"
      >
        <ArrowLeft className="w-4 h-4" />
        Kembali ke Halaman Masuk
      </Link>
    </div>
  );
}
