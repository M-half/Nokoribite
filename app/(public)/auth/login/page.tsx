"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  User,
  Store,
  ShieldAlert,
  Loader2,
  AlertCircle,
  Eye,
  EyeOff,
} from "lucide-react";
import { signIn } from "next-auth/react";
import { AuthShell } from "@/components/auth/AuthShell";
import { GoogleIcon } from "@/components/auth/GoogleIcon";

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlError = searchParams.get("error");
  const callbackUrl = searchParams.get("callbackUrl") || "/consumer/home";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [loadingKey, setLoadingKey] = useState<string | null>(null);

  const handleCredentialsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setLoadingKey("credentials");

    try {
      const result = await signIn("credentials", {
        email: email.trim().toLowerCase(),
        password,
        redirect: false,
      });

      if (result?.error) {
        setFormError("Email atau password salah. Silakan periksa kembali.");
        setLoadingKey(null);
        return;
      }

      router.push(callbackUrl);
      router.refresh();
    } catch {
      setFormError("Terjadi kesalahan saat masuk. Silakan coba kembali.");
      setLoadingKey(null);
    }
  };

  const handleGoogleLogin = async () => {
    setFormError(null);
    setLoadingKey("google");
    try {
      await signIn("google", { callbackUrl });
    } catch {
      setLoadingKey(null);
    }
  };

  const handleRoleLogin = async (
    demoEmail: string,
    roleKey: string,
    roleCallbackUrl: string
  ) => {
    setFormError(null);
    setLoadingKey(roleKey);
    try {
      const result = await signIn("credentials", {
        email: demoEmail,
        password: "password123",
        redirect: false,
      });

      if (result?.error) {
        setFormError("Gagal masuk menggunakan akun demo. Silakan coba kembali.");
        setLoadingKey(null);
        return;
      }

      router.push(roleCallbackUrl);
      router.refresh();
    } catch {
      setFormError("Terjadi kesalahan saat masuk. Silakan coba kembali.");
      setLoadingKey(null);
    }
  };

  const displayError =
    formError ||
    (urlError === "Configuration"
      ? "Konfigurasi Google OAuth belum lengkap (periksa AUTH_GOOGLE_ID & AUTH_GOOGLE_SECRET)."
      : urlError
      ? "Autentikasi gagal. Silakan coba kembali."
      : null);

  return (
    <AuthShell>
      <div className="space-y-6">
        {/* Header */}
        <div className="space-y-1.5">
          <h2 className="text-[26px] font-bold text-[#00262B] font-satoshi leading-tight">
            Masuk ke Nokoribite
          </h2>
          <p className="text-sm font-inter text-[#546E71]">
            Belum punya akun?{" "}
            <Link
              href="/auth/register"
              className="text-[#00262B] font-semibold underline hover:text-emerald-700"
            >
              Daftar Sekarang!
            </Link>
          </p>
        </div>

        {displayError && (
          <div className="p-3 bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-xs font-inter text-rose-700">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <span>{displayError}</span>
          </div>
        )}

        {/* Google Button (exact border #BFBFBF, h-[38px], sharp corners) */}
        <button
          type="button"
          disabled={loadingKey !== null}
          onClick={handleGoogleLogin}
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

        {/* Email & Password Form */}
        <form onSubmit={handleCredentialsSubmit} className="space-y-5">
          <div className="space-y-1.5">
            <label
              htmlFor="login-email"
              className="block text-sm font-inter font-medium text-[#121217]"
            >
              Email
            </label>
            <input
              id="login-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="bapake@gmail.com"
              className="w-full h-[40px] px-3.5 bg-white border border-[#BFBFBF] rounded-none text-sm font-inter text-[#121217] placeholder:text-[#71717A]/60 focus:outline-none focus:border-[#00262B] transition"
            />
            <p className="text-xs font-inter text-[#71717A]">
              Contoh: bapake@gmail.com
            </p>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="login-password"
              className="block text-sm font-inter font-medium text-[#121217]"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan password"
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
            <p className="text-xs font-inter text-[#71717A]">
              Minimal 6 karakter
            </p>
          </div>

          <button
            type="submit"
            disabled={loadingKey !== null}
            className="w-full h-[40px] bg-[#00262B] hover:bg-[#00383F] text-white text-sm font-satoshi font-bold rounded-none transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            {loadingKey === "credentials" && (
              <Loader2 className="w-4 h-4 animate-spin" />
            )}
            <span>Masuk Sekarang</span>
          </button>
        </form>

        {/* Compact 1-Click Demo Role Access */}
        <div className="pt-4 border-t border-neutral-4 space-y-2.5">
          <p className="text-[11px] font-inter text-[#71717A] uppercase tracking-wider font-semibold">
            Akses Cepat Demo
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <button
              type="button"
              disabled={loadingKey !== null}
              onClick={() =>
                handleRoleLogin("consumer@nokoribite.com", "consumer", "/consumer/home")
              }
              className="h-9 px-2 bg-[#FAFAFA] border border-[#BFBFBF] hover:border-[#00262B] text-[11px] font-bold text-[#00262B] flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-60"
            >
              {loadingKey === "consumer" ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <User className="w-3.5 h-3.5" />
              )}
              <span>Konsumen</span>
            </button>
            <button
              type="button"
              disabled={loadingKey !== null}
              onClick={() =>
                handleRoleLogin("crew@nokoribite.com", "crew", "/crew/dashboard")
              }
              className="h-9 px-2 bg-[#FAFAFA] border border-[#BFBFBF] hover:border-[#00262B] text-[11px] font-bold text-[#00262B] flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-60"
            >
              {loadingKey === "crew" ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Store className="w-3.5 h-3.5" />
              )}
              <span>Crew</span>
            </button>
            <button
              type="button"
              disabled={loadingKey !== null}
              onClick={() =>
                handleRoleLogin("admin@nokoribite.com", "admin", "/admin/overview")
              }
              className="h-9 px-2 bg-[#FAFAFA] border border-[#BFBFBF] hover:border-[#00262B] text-[11px] font-bold text-[#00262B] flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-60"
            >
              {loadingKey === "admin" ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Store className="w-3.5 h-3.5" />
              )}
              <span>Admin</span>
            </button>
            <button
              type="button"
              disabled={loadingKey !== null}
              onClick={() =>
                handleRoleLogin(
                  "superadmin@nokoribite.com",
                  "superadmin",
                  "/platform/overview"
                )
              }
              className="h-9 px-2 bg-[#00262B] text-[#ABFFAE] border border-[#00262B] hover:bg-[#00383F] text-[11px] font-bold flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-60"
            >
              {loadingKey === "superadmin" ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <ShieldAlert className="w-3.5 h-3.5" />
              )}
              <span>Platform</span>
            </button>
          </div>
        </div>
      </div>
    </AuthShell>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[calc(100vh-80px)] flex items-center justify-center bg-white">
          <Loader2 className="w-6 h-6 animate-spin text-[#00262B]" />
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
