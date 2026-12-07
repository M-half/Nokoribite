"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { Eye, EyeOff, AlertCircle, Loader2 } from "lucide-react";
import { AuthShell } from "@/components/auth/AuthShell";
import { GoogleIcon } from "@/components/auth/GoogleIcon";

export default function RegisterPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loadingKey, setLoadingKey] = useState<"submit" | "google" | null>(null);

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (password !== confirmPassword) {
      setErrorMsg("Konfirmasi password tidak cocok.");
      return;
    }

    setLoadingKey("submit");

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim().toLowerCase(),
          phoneNumber: phoneNumber.trim(),
          password,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setErrorMsg(data.error || "Gagal mendaftarkan akun.");
        setLoadingKey(null);
        return;
      }

      const loginRes = await signIn("credentials", {
        email: email.trim().toLowerCase(),
        password,
        redirect: false,
      });

      if (loginRes?.error) {
        router.push("/auth/login");
        return;
      }

      router.push("/consumer/home");
      router.refresh();
    } catch {
      setErrorMsg("Terjadi kendala jaringan. Silakan coba kembali.");
      setLoadingKey(null);
    }
  };

  const handleGoogleRegister = async () => {
    setErrorMsg(null);
    setLoadingKey("google");
    try {
      await signIn("google", { callbackUrl: "/consumer/home" });
    } catch {
      setLoadingKey(null);
    }
  };

  return (
    <AuthShell>
      <div className="space-y-6">
        {/* Header (matching Register Page.svg) */}
        <div className="space-y-1.5">
          <h2 className="text-[26px] font-bold text-[#00262B] font-satoshi leading-tight">
            Daftar sekarang
          </h2>
          <p className="text-sm font-inter text-[#546E71]">
            Sudah punya akun Nokoribite?{" "}
            <Link
              href="/auth/login"
              className="text-[#00262B] font-semibold underline hover:text-emerald-700"
            >
              Masuk sekarang
            </Link>
          </p>
        </div>

        {errorMsg && (
          <div className="p-3 bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-xs font-inter text-rose-700">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Google Button */}
        <button
          type="button"
          disabled={loadingKey !== null}
          onClick={handleGoogleRegister}
          className="w-full h-[38px] bg-white border border-[#BFBFBF] rounded-none flex items-center justify-center gap-2.5 text-sm font-inter font-medium text-[#121217] hover:bg-neutral-50 transition cursor-pointer disabled:opacity-60"
        >
          {loadingKey === "google" ? (
            <Loader2 className="w-4 h-4 animate-spin text-[#121217]" />
          ) : (
            <GoogleIcon className="w-4 h-4" />
          )}
          <span>Google</span>
        </button>

        {/* Horizontal Divider */}
        <hr className="border-t border-[#BFBFBF]" />

        {/* Registration Form */}
        <form onSubmit={handleRegisterSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="reg-name"
              className="block text-sm font-inter font-medium text-[#121217]"
            >
              Nama Lengkap
            </label>
            <input
              id="reg-name"
              type="text"
              required
              minLength={3}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Contoh: Rian Hidayat"
              className="w-full h-[40px] px-3.5 bg-white border border-[#BFBFBF] rounded-none text-sm font-inter text-[#121217] placeholder:text-[#71717A]/60 focus:outline-none focus:border-[#00262B] transition"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="reg-email"
                className="block text-sm font-inter font-medium text-[#121217]"
              >
                Email
              </label>
              <input
                id="reg-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="bapake@gmail.com"
                className="w-full h-[40px] px-3.5 bg-white border border-[#BFBFBF] rounded-none text-sm font-inter text-[#121217] placeholder:text-[#71717A]/60 focus:outline-none focus:border-[#00262B] transition"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="reg-phone"
                className="block text-sm font-inter font-medium text-[#121217]"
              >
                Nomor HP / WhatsApp
              </label>
              <input
                id="reg-phone"
                type="tel"
                required
                minLength={10}
                maxLength={15}
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="081234567890"
                className="w-full h-[40px] px-3.5 bg-white border border-[#BFBFBF] rounded-none text-sm font-inter text-[#121217] placeholder:text-[#71717A]/60 focus:outline-none focus:border-[#00262B] transition"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="reg-password"
                className="block text-sm font-inter font-medium text-[#121217]"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="reg-password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 8 karakter"
                  className="w-full h-[40px] pl-3.5 pr-10 bg-white border border-[#BFBFBF] rounded-none text-sm font-inter text-[#121217] placeholder:text-[#71717A]/60 focus:outline-none focus:border-[#00262B] transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#71717A] hover:text-[#121217]"
                  aria-label={showPassword ? "Sembunyikan password" : "Lihat password"}
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="reg-confirm-password"
                className="block text-sm font-inter font-medium text-[#121217]"
              >
                Konfirmasi Password
              </label>
              <input
                id="reg-confirm-password"
                type={showPassword ? "text" : "password"}
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Ulangi password"
                className="w-full h-[40px] px-3.5 bg-white border border-[#BFBFBF] rounded-none text-sm font-inter text-[#121217] placeholder:text-[#71717A]/60 focus:outline-none focus:border-[#00262B] transition"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loadingKey !== null}
            className="w-full h-[40px] bg-[#00262B] hover:bg-[#00383F] text-white text-sm font-satoshi font-bold rounded-none transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            {loadingKey === "submit" && (
              <Loader2 className="w-4 h-4 animate-spin" />
            )}
            <span>Daftar Sekarang</span>
          </button>

          <p className="text-xs font-inter text-[#546E71] text-left leading-relaxed pt-1">
            Dengan mendaftar, saya menyetujui Syarat &amp; Ketentuan serta
            Kebijakan Privasi Nokoribite.
          </p>
        </form>
      </div>
    </AuthShell>
  );
}
