"use client";

import { useState } from "react";
import Link from "next/link";
import {
  User,
  ShoppingBag,
  Clock,
  Leaf,
  ShieldCheck,
  CheckCircle2,
  Camera,
  Star,
  LogOut,
  Sparkles,
  ChevronRight,
  Lock,
  Mail,
  Phone,
} from "lucide-react";

export default function ConsumerProfilePage() {
  const [formData, setFormData] = useState({
    fullName: "Rian Hidayat",
    email: "rian.rescue@nokoribite.id",
    phone: "+62 812-3456-7890",
    password: "••••••••••••",
  });

  const [dietaryPrefs, setDietaryPrefs] = useState({
    halalOnly: true,
    vegetarian: false,
    nutFree: false,
    dairyFree: false,
  });

  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setToastMsg("Profil berhasil diperbarui dan tersimpan!");
    setTimeout(() => setToastMsg(null), 3000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Toast Alert */}
      {toastMsg && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-50 bg-[#00262B] text-[#ABFFAE] text-xs font-semibold px-6 py-3 rounded-full flex items-center gap-2.5 animate-in fade-in slide-in-from-top-4">
          <CheckCircle2 className="w-4 h-4 text-[#ABFFAE]" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Hero Header Web Profile Card */}
      <div className="bg-gradient-to-r from-[#00262B] via-[#00383F] to-emerald-900 text-white p-8 lg:p-10 rounded-none border border-emerald-800/40">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-emerald-600 to-teal-400 text-neutral-12 flex items-center justify-center font-black text-2xl border-4 border-white/20">
              RH
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-headline-h3 font-bold text-white font-satoshi">
                  {formData.fullName}
                </span>
                <span className="text-xs bg-[#ABFFAE]/20 text-[#ABFFAE] px-2.5 py-0.5 rounded-full font-bold border border-[#ABFFAE]/30">
                  Food Rescuer
                </span>
              </div>
              <p className="text-xs text-slate-300">{formData.email}</p>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="bg-white/10 px-5 py-3 rounded-none border border-white/10 text-center">
              <div className="text-xl font-bold font-mono text-[#ABFFAE]">12</div>
              <div className="text-[11px] text-slate-300">Porsi Diselamatkan</div>
            </div>
            <div className="bg-white/10 px-5 py-3 rounded-none border border-white/10 text-center">
              <div className="text-xl font-bold font-mono text-amber-300">30 kg</div>
              <div className="text-[11px] text-slate-300">Reduksi CO₂e</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Form Left (7 cols) vs Quick Menus Right (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Form Column */}
        <div className="lg:col-span-7 bg-white rounded-none p-6 lg:p-8 border border-neutral-4 space-y-6">
          <div className="border-b border-neutral-3 pb-3">
            <h2 className="font-bold text-neutral-12 text-base font-satoshi">
              Data Akun & Preferensi Konsumen
            </h2>
            <p className="text-xs text-neutral-7">
              Pastikan data ponsel aktif untuk verifikasi penjemputan di gerai kasir
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-neutral-10 block">Nama Lengkap</label>
              <div className="relative">
                <User className="w-4 h-4 text-neutral-6 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  className="w-full bg-neutral-2 border border-neutral-4 rounded-none pl-10 pr-4 py-3 text-xs text-neutral-12 focus:outline-none focus:ring-2 focus:ring-dark-green-5"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-neutral-10 block">Alamat Email</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-neutral-6 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full bg-neutral-2 border border-neutral-4 rounded-none pl-10 pr-4 py-3 text-xs text-neutral-12 focus:outline-none focus:ring-2 focus:ring-dark-green-5"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-neutral-10 block">Nomor Ponsel (WhatsApp Aktif)</label>
              <div className="relative">
                <Phone className="w-4 h-4 text-neutral-6 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full bg-neutral-2 border border-neutral-4 rounded-none pl-10 pr-4 py-3 text-xs text-neutral-12 focus:outline-none focus:ring-2 focus:ring-dark-green-5"
                />
              </div>
              <p className="text-[11px] text-neutral-6">
                Nomor ponsel dipakai untuk notifikasi kesiapan pesanan dan verifikasi kasir.
              </p>
            </div>

            {/* Preferensi Diet / Alergi */}
            <div className="pt-2 space-y-2 border-t border-neutral-3">
              <label className="text-xs font-bold text-neutral-10 block">Preferensi Makanan & Alergen</label>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <label className="flex items-center gap-2 p-3 bg-neutral-2 rounded-none border border-neutral-4 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={dietaryPrefs.halalOnly}
                    onChange={(e) => setDietaryPrefs({ ...dietaryPrefs, halalOnly: e.target.checked })}
                    className="accent-dark-green-6 w-4 h-4"
                  />
                  <span className="font-medium text-neutral-12">Hanya Makanan Halal</span>
                </label>
                <label className="flex items-center gap-2 p-3 bg-neutral-2 rounded-none border border-neutral-4 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={dietaryPrefs.vegetarian}
                    onChange={(e) => setDietaryPrefs({ ...dietaryPrefs, vegetarian: e.target.checked })}
                    className="accent-dark-green-6 w-4 h-4"
                  />
                  <span className="font-medium text-neutral-12">Vegetarian Friendly</span>
                </label>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 bg-dark-green-6 hover:bg-dark-green-7 text-white text-xs font-bold rounded-none transition flex items-center justify-center gap-2"
            >
              <span>Simpan Perubahan Data</span>
            </button>
          </form>
        </div>

        {/* Quick Nav & Security Right Column */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-none p-6 border border-neutral-4 space-y-3">
            <h3 className="font-bold text-neutral-12 text-sm border-b border-neutral-3 pb-3">
              Navigasi Cepat Pengguna
            </h3>
            <div className="divide-y divide-neutral-3">
              <Link
                href="/consumer/orders"
                className="flex items-center justify-between py-3 hover:text-dark-green-6 transition"
              >
                <div className="flex items-center gap-3">
                  <Clock className="w-4 h-4 text-dark-green-6" />
                  <span className="text-xs font-semibold">Riwayat Pesanan & Tiket QR</span>
                </div>
                <ChevronRight className="w-4 h-4 text-neutral-6" />
              </Link>
              <Link
                href="/consumer/cart"
                className="flex items-center justify-between py-3 hover:text-dark-green-6 transition"
              >
                <div className="flex items-center gap-3">
                  <ShoppingBag className="w-4 h-4 text-dark-green-6" />
                  <span className="text-xs font-semibold">Keranjang Belanja Aktif</span>
                </div>
                <ChevronRight className="w-4 h-4 text-neutral-6" />
              </Link>
              <Link
                href="/consumer/education"
                className="flex items-center justify-between py-3 hover:text-dark-green-6 transition"
              >
                <div className="flex items-center gap-3">
                  <Leaf className="w-4 h-4 text-dark-green-6" />
                  <span className="text-xs font-semibold">Hub Edukasi & ESG Impact</span>
                </div>
                <ChevronRight className="w-4 h-4 text-neutral-6" />
              </Link>
            </div>
          </div>

          <div className="bg-white rounded-none p-6 border border-neutral-4 space-y-4">
            <div className="flex items-center gap-2 text-xs text-neutral-7">
              <ShieldCheck className="w-4 h-4 text-dark-green-6 shrink-0" />
              <span>Privasi data dilindungi sesuai UU No. 27/2022 (PDP).</span>
            </div>

            <Link
              href="/auth/login"
              className="w-full py-3 rounded-none border border-rose-200 bg-rose-50 text-rose-700 text-xs font-bold hover:bg-rose-100 transition flex items-center justify-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              <span>Keluar dari Akun</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
