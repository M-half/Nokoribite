"use client";

import React, { useState } from "react";
import { Navbar } from "@/components/Navbar";
import { CheckCircle2, User, LogIn, LogOut, ShoppingBag, Layers, ArrowRight } from "lucide-react";

export function NavbarShowcase() {
  const [activeTab, setActiveTab] = useState<"both" | "guest" | "auth">("both");
  const [playgroundLoggedIn, setPlaygroundLoggedIn] = useState(false);

  return (
    <div className="space-y-8">
      {/* Control Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-4 bg-neutral-50 border border-neutral-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 text-[11px] font-bold bg-[#00262B] text-[#ABFFAE] uppercase tracking-wider">
              Dual Navbar State
            </span>
            <p className="font-satoshi font-bold text-sm text-[#00262B]">
              Spesifikasi Navbar: Menu (Market, Pesanan, Keranjang) &amp; Aksi (Register, Login sekarang)
            </p>
          </div>
          <p className="text-xs text-[#546E71] mt-0.5">
            Navigasi ringkas dengan 3 menu utama, dilengkapi aksi tombol Register &amp; Login sekarang untuk tamu, serta Avatar Profil untuk pengguna yang telah login.
          </p>
        </div>

        {/* Tab Switcher Buttons */}
        <div className="flex items-center gap-1 bg-white p-1 border border-neutral-4">
          <button
            type="button"
            onClick={() => setActiveTab("both")}
            className={`px-3 py-1.5 text-xs font-bold transition-all ${
              activeTab === "both"
                ? "bg-[#00262B] text-white"
                : "text-[#546E71] hover:text-[#00262B] hover:bg-neutral-100"
            }`}
          >
            Bandingkan Keduanya
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("guest")}
            className={`px-3 py-1.5 text-xs font-bold transition-all ${
              activeTab === "guest"
                ? "bg-[#00262B] text-white"
                : "text-[#546E71] hover:text-[#00262B] hover:bg-neutral-100"
            }`}
          >
            1. Sebelum Login (Guest)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("auth")}
            className={`px-3 py-1.5 text-xs font-bold transition-all ${
              activeTab === "auth"
                ? "bg-[#00262B] text-white"
                : "text-[#546E71] hover:text-[#00262B] hover:bg-neutral-100"
            }`}
          >
            2. Sesudah Login (Konsumen)
          </button>
        </div>
      </div>

      {/* ======================================================== */}
      {/* 1. NAVBAR SEBELUM LOGIN (GUEST / PUBLIK)                 */}
      {/* ======================================================== */}
      {(activeTab === "both" || activeTab === "guest") && (
        <div className="border border-neutral-4 bg-white space-y-4">
          <div className="bg-neutral-100 px-4 py-3 border-b border-neutral-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
              <h4 className="font-satoshi font-bold text-sm text-[#00262B]">
                1. Navbar Sebelum Login (Tamu / Pengunjung Publik)
              </h4>
              <span className="text-[11px] font-mono text-neutral-500 bg-white px-2 py-0.5 border border-neutral-4">
                variant=&quot;guest&quot;
              </span>
            </div>
            <span className="text-xs text-[#546E71] font-mono">
              Lokasi: app/(public)/layout.tsx
            </span>
          </div>

          <div className="px-4 space-y-2">
            <p className="text-xs text-[#546E71]">
              <strong>Menu Navigasi:</strong> Cukup 3 menu utama: <strong>Market</strong>, <strong>Pesanan</strong>, dan <strong>Keranjang</strong>.<br />
              <strong>Tombol Aksi Kanan:</strong> Tombol <strong>Register</strong> (button putih tanpa line) dan tombol <strong>Login sekarang</strong> (button primer hijau tua #00262B).
            </p>
          </div>

          {/* Embedded Navbar Guest Preview */}
          <div className="p-3 bg-neutral-100 border-y border-neutral-4 overflow-x-auto">
            <div className="min-w-[800px] border border-neutral-4 bg-white">
              <Navbar variant="guest" sticky={false} />
            </div>
          </div>

          {/* Breakdown Spesifikasi */}
          <div className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs bg-neutral-50">
            <div className="space-y-1">
              <span className="font-bold text-[#00262B] block">Menu Utama Ringkas</span>
              <p className="text-[#546E71]">
                Hanya 3 link navigasi: <code className="font-mono text-[#00262B]">Market</code>, <code className="font-mono text-[#00262B]">Pesanan</code>, dan <code className="font-mono text-[#00262B]">Keranjang</code>.
              </p>
            </div>
            <div className="space-y-1">
              <span className="font-bold text-[#00262B] block">Tombol &quot;Register&quot;</span>
              <p className="text-[#546E71]">
                Button warna putih bersih tanpa line/stroke (<code className="font-mono">border-none</code>) dengan teks #00262B dan sudut tajam.
              </p>
            </div>
            <div className="space-y-1">
              <span className="font-bold text-[#00262B] block">Tombol &quot;Login sekarang&quot;</span>
              <p className="text-[#546E71]">
                Button primer hijau tua (<code className="font-mono">#00262B</code>) dengan teks putih kontras dan sudut tajam (<code className="font-mono">rounded-none</code>).
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 2. NAVBAR SESUDAH LOGIN (AUTHENTICATED / KONSUMEN)       */}
      {/* ======================================================== */}
      {(activeTab === "both" || activeTab === "auth") && (
        <div className="border border-neutral-4 bg-white space-y-4">
          <div className="bg-neutral-100 px-4 py-3 border-b border-neutral-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <h4 className="font-satoshi font-bold text-sm text-[#00262B]">
                2. Navbar Sesudah Login (Konsumen Terautentikasi)
              </h4>
              <span className="text-[11px] font-mono text-neutral-500 bg-white px-2 py-0.5 border border-neutral-4">
                variant=&quot;authenticated&quot;
              </span>
            </div>
            <span className="text-xs text-[#546E71] font-mono">
              Lokasi: app/(konsumen)/layout.tsx
            </span>
          </div>

          <div className="px-4 space-y-2">
            <p className="text-xs text-[#546E71]">
              <strong>Menu Navigasi:</strong> <strong>Market</strong>, <strong>Pesanan</strong>, dan <strong>Keranjang</strong> (dengan badge counter belanja).<br />
              <strong>Aksi Kanan:</strong> Profil pengguna aktif dengan inisial avatar <strong>&quot;RH&quot;</strong>, nama, dan menu dropdown (Profil Saya, Pesanan Saya, Keranjang Belanja, Keluar).
            </p>
          </div>

          {/* Embedded Navbar Auth Preview */}
          <div className="p-3 bg-neutral-100 border-y border-neutral-4 overflow-x-auto">
            <div className="min-w-[800px] border border-neutral-4 bg-white">
              <Navbar
                variant="authenticated"
                sticky={false}
                cartCount={2}
                user={{
                  name: "Rian Hidayat",
                  email: "rian.rescue@nokoribite.id",
                  initials: "RH",
                  role: "Konsumen Bijak",
                }}
              />
            </div>
          </div>

          {/* Breakdown Spesifikasi */}
          <div className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs bg-neutral-50">
            <div className="space-y-1">
              <span className="font-bold text-[#00262B] block">Menu &amp; Badge Belanja</span>
              <p className="text-[#546E71]">
                Menu Keranjang dilengkapi badge angka item pesanan aktif (<code className="font-mono text-[#00262B] font-bold">[2]</code>).
              </p>
            </div>
            <div className="space-y-1">
              <span className="font-bold text-[#00262B] block">Avatar Profil Pengguna</span>
              <p className="text-[#546E71]">
                Bulat inisial <code className="font-mono font-bold">RH</code> berlatar <code className="font-mono">#00262B</code> dengan teks <code className="font-mono">#ABFFAE</code> + nama &amp; chevron.
              </p>
            </div>
            <div className="space-y-1">
              <span className="font-bold text-[#00262B] block">Dropdown Menu Profil</span>
              <p className="text-[#546E71]">
                Klik avatar untuk membuka popover: Info Pengguna, Profil Saya, Pesanan Saya, Keranjang, dan opsi Keluar.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 3. INTERACTIVE SIMULATOR (TEST LOGIN & LOGOUT)           */}
      {/* ======================================================== */}
      <div className="p-5 border border-dashed border-[#00262B]/30 bg-neutral-50 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#00262B]" />
              <h4 className="font-satoshi font-bold text-sm text-[#00262B]">
                Simulator Interaktif: Uji Coba Tombol &amp; Transisi State
              </h4>
            </div>
            <p className="text-xs text-[#546E71]">
              Klik tombol &quot;Register&quot; atau &quot;Login sekarang&quot; pada navbar di bawah (atau tombol toggle simulator) untuk beralih antara state sebelum dan sesudah login:
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs font-mono text-neutral-500">Status:</span>
            <span
              className={`px-2.5 py-1 text-xs font-bold rounded-none ${
                playgroundLoggedIn
                  ? "bg-[#00262B] text-[#ABFFAE]"
                  : "bg-neutral-200 text-neutral-700"
              }`}
            >
              {playgroundLoggedIn ? "Sesudah Login" : "Sebelum Login"}
            </span>
            <button
              type="button"
              onClick={() => setPlaygroundLoggedIn(!playgroundLoggedIn)}
              className="px-3 py-1 bg-white border border-[#00262B] text-[#00262B] text-xs font-bold hover:bg-[#00262B] hover:text-white transition"
            >
              {playgroundLoggedIn ? "Ubah ke: Sebelum Login" : "Ubah ke: Sesudah Login"}
            </button>
          </div>
        </div>

        {/* Live Playground Canvas */}
        <div className="border border-neutral-4 bg-white overflow-x-auto">
          <div className="min-w-[800px]">
            <Navbar
              variant={playgroundLoggedIn ? "authenticated" : "guest"}
              sticky={false}
              onLoginStateChange={(newState) => setPlaygroundLoggedIn(newState)}
              cartCount={playgroundLoggedIn ? 2 : undefined}
              user={{
                name: "Rian Hidayat",
                email: "rian.rescue@nokoribite.id",
                initials: "RH",
                role: "Konsumen Bijak",
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
