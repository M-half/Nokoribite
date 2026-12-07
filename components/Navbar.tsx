"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { useOptionalCart } from "@/lib/cart-context";
import {
  Menu,
  X,
  User,
  Clock,
  LogOut,
  ShoppingBag,
  ChevronDown,
  LayoutDashboard,
} from "lucide-react";

export interface NavLinkItem {
  label: string;
  href: string;
  badge?: number | string;
}

export interface NavbarProps {
  className?: string;
  variant?: "guest" | "authenticated" | "auto" | "session";
  isLoggedIn?: boolean;
  onLoginStateChange?: (loggedIn: boolean) => void;
  sticky?: boolean;
  cartCount?: number;
  user?: {
    name: string;
    email: string;
    initials: string;
    role?: string;
  };
}

const DEFAULT_USER = {
  name: "Rian Hidayat",
  email: "rian.rescue@nokoribite.id",
  initials: "RH",
  role: "Konsumen Bijak",
};

function getInitials(name?: string | null, email?: string | null): string {
  const source = (name || email || "U").trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

/**
 * Navbar Component
 * Navigasi presisi sesuai instruksi:
 * - Menu: Cukup "Market", "Pesanan", dan "Keranjang"
 * - Sebelum Login: Aksi "Register" dan "Login sekarang"
 * - Sesudah Login: Aksi User Profile Avatar ("RH") dengan menu dropdown
 */
export function Navbar({
  className = "",
  variant = "auto",
  isLoggedIn: controlledIsLoggedIn,
  onLoginStateChange,
  sticky = true,
  cartCount: propCartCount,
  user = DEFAULT_USER,
}: NavbarProps) {
  const router = useRouter();
  const { data: sessionData, status: sessionStatus } = useSession();
  const cart = useOptionalCart();
  const resolvedCartCount = propCartCount ?? cart?.totalItems ?? 0;
  const [internalLoggedIn, setInternalLoggedIn] = useState(
    variant === "authenticated"
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  const isSessionMode = variant === "session";
  const activeUser =
    isSessionMode && sessionData?.user
      ? {
          name: sessionData.user.name || sessionData.user.email || "Pengguna",
          email: sessionData.user.email || "",
          initials: getInitials(sessionData.user.name, sessionData.user.email),
          role:
            (sessionData.user as { role?: string }).role || "KONSUMEN",
        }
      : user;

  // Active state: prop > session > variant > internal
  const isUserLoggedIn =
    typeof controlledIsLoggedIn === "boolean"
      ? controlledIsLoggedIn
      : isSessionMode
      ? sessionStatus === "authenticated" && !!sessionData?.user
      : variant === "authenticated"
      ? true
      : variant === "guest"
      ? false
      : internalLoggedIn;

  const handleLogout = async () => {
    setProfileDropdownOpen(false);
    if (isSessionMode) {
      await signOut({ redirect: false });
      router.push("/");
      router.refresh();
      return;
    }
    if (onLoginStateChange) {
      onLoginStateChange(false);
    } else {
      setInternalLoggedIn(false);
    }
  };

  const handleLogin = () => {
    if (onLoginStateChange) {
      onLoginStateChange(true);
    } else {
      setInternalLoggedIn(true);
    }
  };

  const isOperationalRole =
    isUserLoggedIn &&
    (activeUser.role === "SUPER_ADMIN_PLATFORM" ||
      activeUser.role === "ADMIN_RITEL" ||
      activeUser.role === "CREW_STORE");

  const operationalLinks: NavLinkItem[] =
    activeUser.role === "SUPER_ADMIN_PLATFORM"
      ? [
          { label: "Dashboard Platform", href: "/platform/overview" },
          { label: "Dashboard Ritel", href: "/admin/overview" },
          { label: "Dashboard Crew", href: "/crew/dashboard" },
        ]
      : activeUser.role === "ADMIN_RITEL"
      ? [
          { label: "Dashboard Ritel", href: "/admin/overview" },
          { label: "Dashboard Crew", href: "/crew/dashboard" },
        ]
      : [
          { label: "Dashboard Crew", href: "/crew/dashboard" },
          { label: "Scanner Handover", href: "/crew/scanner" },
          { label: "Log Waste", href: "/crew/waste-log" },
        ];

  // Role operasional fokus ke Dashboard + cek Market (tanpa belanja/keranjang/pesanan)
  const navLinks: NavLinkItem[] = isOperationalRole
    ? [
        operationalLinks[0],
        {
          label: "Market",
          href: "/market",
        },
      ]
    : [
        {
          label: "Market",
          href: isUserLoggedIn ? "/consumer/home" : "/market",
        },
        {
          label: "Pesanan",
          href: isUserLoggedIn ? "/consumer/orders" : "/auth/login",
        },
        {
          label: "Keranjang",
          href: isUserLoggedIn ? "/consumer/cart" : "/auth/login",
          badge:
            isUserLoggedIn && resolvedCartCount > 0
              ? resolvedCartCount
              : undefined,
        },
      ];

  const stickyClass = sticky ? "sticky top-0 z-50" : "relative";

  return (
    <header
      className={`${stickyClass} w-full h-20 bg-white border-b border-neutral-4 ${className} font-satoshi select-none`}
    >
      <div className="max-w-[1440px] mx-auto h-full px-4 sm:px-8 lg:px-[128px] flex items-center justify-between">
        {/* Brand / Logo (Left) */}
        <Link
          href="/"
          className="flex items-center gap-2.5 group transition-transform hover:opacity-95 shrink-0"
          aria-label="Nokoribite Home"
        >
          <img
            src="/assets/home/image8_23_160.png"
            alt="Nokoribite Logo"
            className="w-6 h-6 object-contain"
          />
          <span className="font-satoshi font-bold text-2xl text-[#00262B] tracking-tight">
            Nokoribite.
          </span>
        </Link>

        {/* Desktop Navigation & Actions (Right) */}
        <div className="hidden md:flex items-center gap-8">
          {/* Menu Navigasi: Cukup Market, Pesanan, Keranjang */}
          <nav className="flex items-center gap-8" aria-label="Main Navigation">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="text-sm font-medium text-[#00262B] hover:text-emerald-700 transition-colors relative flex items-center gap-1.5"
              >
                <span>{link.label}</span>
                {link.badge !== undefined && (
                  <span className="min-w-[18px] h-[18px] px-1 bg-[#00262B] text-[#ABFFAE] text-[10px] font-bold rounded-none inline-flex items-center justify-center">
                    {link.badge}
                  </span>
                )}
              </Link>
            ))}
          </nav>

          {/* Area Aksi Kanan */}
          <div className="flex items-center gap-3">
            {isUserLoggedIn ? (
              /* ======================================================== */
              /* STATE 2: SESUDAH LOGIN (Konsumen Terautentikasi)         */
              /* ======================================================== */
              <div className="relative flex items-center gap-3">
                {/* Profile Trigger Button */}
                <button
                  type="button"
                  onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                  className="flex items-center gap-2 p-1 rounded-none hover:bg-neutral-100 transition group"
                  aria-label="Menu Profil"
                >
                  <div className="w-9 h-9 rounded-none bg-[#00262B] text-[#ABFFAE] flex items-center justify-center font-bold text-xs ring-1 ring-neutral-200">
                    {activeUser.initials}
                  </div>
                  <div className="text-left hidden lg:block">
                    <p className="text-xs font-bold text-[#00262B] leading-none">
                      {activeUser.name}
                    </p>
                    <p className="text-[10px] text-neutral-500 mt-0.5">
                      {activeUser.role}
                    </p>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-[#00262B] transition-transform duration-200 group-hover:translate-y-0.5" />
                </button>

                {/* Profile Dropdown Menu */}
                {profileDropdownOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setProfileDropdownOpen(false)}
                    />
                    <div className="absolute right-0 top-12 w-56 bg-white border border-neutral-4 p-2 space-y-1 rounded-none z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                      <div className="px-3 py-2.5 border-b border-neutral-4 bg-neutral-50/70">
                        <p className="text-xs font-bold text-[#00262B] leading-tight">
                          {activeUser.name}
                        </p>
                        <p className="text-[11px] text-neutral-500 truncate mt-0.5">
                          {activeUser.email}
                        </p>
                        <span className="inline-block mt-1 px-1.5 py-0.5 text-[9px] font-bold bg-[#ABFFAE] text-[#00262B] rounded-none uppercase tracking-wider">
                          {activeUser.role}
                        </span>
                      </div>
                      {isOperationalRole ? (
                        operationalLinks.map((item) => (
                          <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setProfileDropdownOpen(false)}
                            className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-[#00262B] hover:bg-neutral-100 transition rounded-none"
                          >
                            <LayoutDashboard className="w-4 h-4 text-[#00262B]" />
                            <span>{item.label}</span>
                          </Link>
                        ))
                      ) : (
                        <>
                          <Link
                            href="/consumer/profile"
                            onClick={() => setProfileDropdownOpen(false)}
                            className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-[#00262B] hover:bg-neutral-100 transition rounded-none"
                          >
                            <User className="w-4 h-4 text-[#00262B]" />
                            <span>Profil Saya</span>
                          </Link>
                          <Link
                            href="/consumer/orders"
                            onClick={() => setProfileDropdownOpen(false)}
                            className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-[#00262B] hover:bg-neutral-100 transition rounded-none"
                          >
                            <Clock className="w-4 h-4 text-[#00262B]" />
                            <span>Pesanan Saya</span>
                          </Link>
                          <Link
                            href="/consumer/cart"
                            onClick={() => setProfileDropdownOpen(false)}
                            className="flex items-center justify-between px-3 py-2 text-xs font-medium text-[#00262B] hover:bg-neutral-100 transition rounded-none"
                          >
                            <div className="flex items-center gap-2.5">
                              <ShoppingBag className="w-4 h-4 text-[#00262B]" />
                              <span>Keranjang</span>
                            </div>
                            {resolvedCartCount > 0 && (
                              <span className="px-1.5 py-0.2 bg-[#00262B] text-[#ABFFAE] text-[10px] font-bold">
                                {resolvedCartCount}
                              </span>
                            )}
                          </Link>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 transition rounded-none border-t border-neutral-100 mt-1"
                      >
                        <LogOut className="w-4 h-4 text-rose-600" />
                        <span>Keluar</span>
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              /* ======================================================== */
              /* STATE 1: SEBELUM LOGIN (Register & Login sekarang)       */
              /* ======================================================== */
              <div className="flex items-center gap-3">
                {/* 1. Register Button: Button putih tanpa line dan tanpa shadow */}
                <Link
                  href="/auth/register"
                  onClick={(e) => {
                    if (variant === "auto") {
                      e.preventDefault();
                      handleLogin();
                    }
                  }}
                  className="w-[100px] h-10 bg-white text-[#00262B] text-xs font-bold rounded-none flex items-center justify-center hover:bg-[#E6E9EA] active:bg-[#D5DADD] shadow-none transition-all duration-150"
                >
                  Register
                </Link>

                {/* 2. Login sekarang Button: Button primer hijau tua */}
                <Link
                  href="/auth/login"
                  onClick={(e) => {
                    if (variant === "auto") {
                      e.preventDefault();
                      handleLogin();
                    }
                  }}
                  className="w-[135px] h-10 bg-[#00262B] text-white text-xs font-bold rounded-none flex items-center justify-center hover:bg-[#335155] active:bg-[#193B3F] transition-all duration-150 shadow-none"
                >
                  Login sekarang
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Hamburger Button */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden p-2 text-[#00262B] hover:bg-neutral-100 rounded-none transition"
          aria-label="Toggle Menu"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-neutral-4 bg-white px-6 py-6 space-y-4 animate-in fade-in duration-150">
          {isUserLoggedIn && (
            <div className="p-3 bg-neutral-50 border border-neutral-4 space-y-1 mb-2">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-none bg-[#00262B] text-[#ABFFAE] flex items-center justify-center font-bold text-xs">
                  {activeUser.initials}
                </div>
                <div>
                  <p className="text-xs font-bold text-[#00262B]">{activeUser.name}</p>
                  <p className="text-[11px] text-neutral-500 truncate">{activeUser.email}</p>
                </div>
              </div>
            </div>
          )}

          <nav className="space-y-3">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between text-base font-medium text-[#00262B] hover:text-emerald-700 transition"
              >
                <span>{link.label}</span>
                {link.badge !== undefined && (
                  <span className="px-2 py-0.5 bg-[#00262B] text-[#ABFFAE] text-[10px] font-bold rounded-none">
                    {link.badge}
                  </span>
                )}
              </Link>
            ))}
          </nav>

          <div className="pt-4 border-t border-neutral-4 space-y-2">
            {isUserLoggedIn ? (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleLogout();
                }}
                className="w-full h-10 border border-rose-200 bg-rose-50 text-rose-600 text-xs font-bold rounded-none flex items-center justify-center"
              >
                Keluar
              </button>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  href="/auth/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="h-10 bg-white text-[#00262B] text-xs font-bold rounded-none flex items-center justify-center shadow-none"
                >
                  Register
                </Link>
                <Link
                  href="/auth/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="h-10 bg-[#00262B] text-white text-xs font-bold rounded-none flex items-center justify-center"
                >
                  Login sekarang
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
