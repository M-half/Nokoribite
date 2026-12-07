"use client";

import { useCallback, useEffect, useState } from "react";
import {
  UserPlus,
  Users,
  Store,
  ShieldCheck,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  RefreshCw,
  Pencil,
  Trash2,
  X,
} from "lucide-react";

type PartnerRole = "ADMIN_RITEL" | "CREW_STORE";

interface PartnerAccount {
  id: string;
  fullName: string;
  email: string;
  phoneNumber: string | null;
  role: PartnerRole;
  createdAt: string;
}

export function PartnerRoleManager() {
  const [partners, setPartners] = useState<PartnerAccount[]>([]);
  const [isLoadingList, setIsLoadingList] = useState(true);
  const [roleFilter, setRoleFilter] = useState<"ALL" | PartnerRole>("ALL");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<PartnerRole>("ADMIN_RITEL");
  const [showPassword, setShowPassword] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const loadPartners = useCallback(async () => {
    const res = await fetch("/api/platform/partners");
    const contentType = res.headers.get("content-type") || "";
    if (!contentType.includes("application/json")) {
      throw new Error("Sesi tidak valid atau server sedang memulai ulang.");
    }
    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.error || "Gagal memuat daftar akun mitra.");
    }
    return (data.partners || []) as PartnerAccount[];
  }, []);

  useEffect(() => {
    let cancelled = false;
    loadPartners()
      .then((list) => {
        if (!cancelled) {
          setPartners(list);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setErrorMessage(
            err instanceof Error
              ? err.message
              : "Terjadi kesalahan jaringan saat memuat daftar mitra."
          );
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoadingList(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [loadPartners]);

  const resetForm = () => {
    setEditingId(null);
    setFullName("");
    setEmail("");
    setPhoneNumber("");
    setPassword("");
    setRole("ADMIN_RITEL");
    setShowPassword(false);
  };

  const handleStartEdit = (partner: PartnerAccount) => {
    setErrorMessage(null);
    setSuccessMessage(null);
    setEditingId(partner.id);
    setFullName(partner.fullName);
    setEmail(partner.email);
    setPhoneNumber(partner.phoneNumber ?? "");
    setPassword("");
    setRole(partner.role);
  };

  const handleRefresh = async () => {
    setIsLoadingList(true);
    setErrorMessage(null);
    try {
      const list = await loadPartners();
      setPartners(list);
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan jaringan saat memuat daftar mitra."
      );
    } finally {
      setIsLoadingList(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);
    setIsSubmitting(true);

    try {
      const isEditMode = editingId !== null;
      const endpoint = isEditMode
        ? `/api/platform/partners/${editingId}`
        : "/api/platform/partners";
      const method = isEditMode ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim().toLowerCase(),
          phoneNumber: phoneNumber.trim(),
          password,
          role,
        }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        setErrorMessage(
          data.error ||
            (isEditMode
              ? "Gagal memperbarui akun mitra."
              : "Gagal menambahkan akun mitra.")
        );
        return;
      }

      const roleLabel =
        data.partner.role === "ADMIN_RITEL" ? "Admin Ritel" : "Crew Store";

      if (isEditMode) {
        setPartners((prev) =>
          prev.map((item) => (item.id === data.partner.id ? data.partner : item))
        );
        setSuccessMessage(
          `Akun ${roleLabel} (${data.partner.email}) berhasil diperbarui.`
        );
      } else {
        setPartners((prev) => [data.partner, ...prev]);
        setSuccessMessage(
          `Akun ${roleLabel} (${data.partner.email}) berhasil ditambahkan.`
        );
      }
      resetForm();
    } catch {
      setErrorMessage("Terjadi kesalahan saat menyimpan akun mitra.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (partner: PartnerAccount) => {
    const confirmed = window.confirm(
      `Hapus akun ${partner.fullName} (${partner.email})? Tindakan ini tidak dapat dibatalkan.`
    );
    if (!confirmed) return;

    setErrorMessage(null);
    setSuccessMessage(null);
    setDeletingId(partner.id);

    try {
      const res = await fetch(`/api/platform/partners/${partner.id}`, {
        method: "DELETE",
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        setErrorMessage(data.error || "Gagal menghapus akun mitra.");
        return;
      }

      setPartners((prev) => prev.filter((item) => item.id !== partner.id));
      if (editingId === partner.id) {
        resetForm();
      }
      setSuccessMessage(`Akun ${partner.email} berhasil dihapus dari database.`);
    } catch {
      setErrorMessage("Terjadi kesalahan jaringan saat menghapus akun mitra.");
    } finally {
      setDeletingId(null);
    }
  };

  const filteredPartners =
    roleFilter === "ALL"
      ? partners
      : partners.filter((partner) => partner.role === roleFilter);

  return (
    <section
      id="partner-management"
      className="grid grid-cols-1 lg:grid-cols-5 gap-6"
    >
      {/* Form Create / Update Role Mitra */}
      <div className="lg:col-span-2 p-5 bg-white rounded-none border border-neutral-4 space-y-4">
        <div className="flex items-center justify-between border-b border-neutral-4 pb-3">
          <h2 className="font-bold text-sm font-satoshi text-[#00262B] flex items-center gap-2">
            {editingId ? (
              <Pencil className="w-4 h-4 text-[#00262B]" />
            ) : (
              <UserPlus className="w-4 h-4 text-[#00262B]" />
            )}
            {editingId ? "Edit Akun Mitra" : "Tambah Akun Mitra"}
          </h2>
          {editingId ? (
            <button
              type="button"
              onClick={resetForm}
              className="text-[11px] font-semibold px-2 py-0.5 bg-neutral-2 border border-neutral-4 text-[#546E71] hover:text-[#00262B] flex items-center gap-1 cursor-pointer"
            >
              <X className="w-3 h-3" />
              Batal
            </button>
          ) : (
            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 bg-[#ABFFAE] text-[#00262B]">
              CRUD Mitra
            </span>
          )}
        </div>

        {errorMessage && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        {successMessage && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 mt-0.5" />
            <span>{successMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs font-inter">
          <div className="space-y-1.5">
            <label className="block font-semibold text-[#00262B]">
              Pilih Role Mitra
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setRole("ADMIN_RITEL")}
                className={`p-2.5 border text-left transition flex items-center gap-2 cursor-pointer ${
                  role === "ADMIN_RITEL"
                    ? "bg-[#00262B] border-[#00262B] text-[#ABFFAE] font-bold"
                    : "bg-neutral-2 border-neutral-4 text-[#546E71] hover:text-[#00262B]"
                }`}
              >
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>Admin Ritel</span>
              </button>
              <button
                type="button"
                onClick={() => setRole("CREW_STORE")}
                className={`p-2.5 border text-left transition flex items-center gap-2 cursor-pointer ${
                  role === "CREW_STORE"
                    ? "bg-[#00262B] border-[#00262B] text-[#ABFFAE] font-bold"
                    : "bg-neutral-2 border-neutral-4 text-[#546E71] hover:text-[#00262B]"
                }`}
              >
                <Store className="w-4 h-4 shrink-0" />
                <span>Crew Store</span>
              </button>
            </div>
          </div>

          <div className="space-y-1">
            <label
              htmlFor="partner-fullname"
              className="block font-semibold text-[#00262B]"
            >
              Nama Lengkap
            </label>
            <input
              id="partner-fullname"
              type="text"
              required
              minLength={3}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Contoh: Manajer Toko Sudirman"
              className="w-full px-3 py-2 bg-white border border-neutral-4 text-[#00262B] placeholder:text-slate-400 focus:outline-none focus:border-[#00262B]"
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor="partner-email"
              className="block font-semibold text-[#00262B]"
            >
              Email Login
            </label>
            <input
              id="partner-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="mitra@nokoribite.com"
              className="w-full px-3 py-2 bg-white border border-neutral-4 text-[#00262B] placeholder:text-slate-400 focus:outline-none focus:border-[#00262B]"
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor="partner-phone"
              className="block font-semibold text-[#00262B]"
            >
              Nomor Telepon{" "}
              <span className="text-[#546E71] font-normal">(opsional)</span>
            </label>
            <input
              id="partner-phone"
              type="tel"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="081234567890"
              className="w-full px-3 py-2 bg-white border border-neutral-4 text-[#00262B] placeholder:text-slate-400 focus:outline-none focus:border-[#00262B]"
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor="partner-password"
              className="block font-semibold text-[#00262B]"
            >
              {editingId
                ? "Password Baru (kosongkan jika tidak diubah)"
                : "Password Awal (min. 8 karakter)"}
            </label>
            <div className="relative">
              <input
                id="partner-password"
                type={showPassword ? "text" : "password"}
                required={!editingId}
                minLength={editingId ? undefined : 8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={
                  editingId
                    ? "Kosongkan untuk mempertahankan password lama"
                    : "Minimal 8 karakter"
                }
                className="w-full px-3 py-2 pr-9 bg-white border border-neutral-4 text-[#00262B] placeholder:text-slate-400 focus:outline-none focus:border-[#00262B]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={
                  showPassword ? "Sembunyikan password" : "Lihat password"
                }
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#546E71] hover:text-[#00262B]"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-2.5 px-4 bg-[#00262B] hover:bg-[#003840] disabled:opacity-60 text-[#ABFFAE] font-bold transition flex items-center justify-center gap-2 cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Menyimpan Perubahan...
              </>
            ) : editingId ? (
              <>
                <CheckCircle2 className="w-4 h-4" />
                Simpan Perubahan Akun
              </>
            ) : (
              <>
                <UserPlus className="w-4 h-4" />
                Buat Akun{" "}
                {role === "ADMIN_RITEL" ? "Admin Ritel" : "Crew Store"}
              </>
            )}
          </button>
        </form>
      </div>

      {/* Daftar Akun Mitra Terdaftar (Read, Update, Delete) */}
      <div className="lg:col-span-3 p-5 bg-white rounded-none border border-neutral-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-4 pb-3">
          <h2 className="font-bold text-sm font-satoshi text-[#00262B] flex items-center gap-2">
            <Users className="w-4 h-4 text-[#00262B]" />
            Daftar Akun Mitra ({filteredPartners.length})
          </h2>

          <div className="flex items-center gap-2 text-xs">
            {(["ALL", "ADMIN_RITEL", "CREW_STORE"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setRoleFilter(tab)}
                className={`px-2.5 py-1 border transition cursor-pointer ${
                  roleFilter === tab
                    ? "bg-[#00262B] border-[#00262B] text-[#ABFFAE] font-bold"
                    : "bg-neutral-2 border-neutral-4 text-[#546E71] hover:text-[#00262B]"
                }`}
              >
                {tab === "ALL"
                  ? "Semua"
                  : tab === "ADMIN_RITEL"
                  ? "Admin Ritel"
                  : "Crew Store"}
              </button>
            ))}
            <button
              type="button"
              onClick={handleRefresh}
              disabled={isLoadingList}
              title="Muat ulang daftar"
              className="p-1.5 bg-neutral-2 border border-neutral-4 text-[#546E71] hover:text-[#00262B] transition cursor-pointer"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${isLoadingList ? "animate-spin" : ""}`}
              />
            </button>
          </div>
        </div>

        {isLoadingList ? (
          <div className="py-10 flex items-center justify-center text-[#546E71] text-xs gap-2">
            <Loader2 className="w-4 h-4 animate-spin" />
            Memuat akun mitra dari database...
          </div>
        ) : filteredPartners.length === 0 ? (
          <div className="py-10 text-center text-[#546E71] text-xs border border-dashed border-neutral-4">
            Belum ada akun mitra pada filter ini.
          </div>
        ) : (
          <div className="space-y-2.5 max-h-[400px] overflow-y-auto pr-1">
            {filteredPartners.map((partner) => (
              <div
                key={partner.id}
                className={`p-3 border flex flex-wrap items-center justify-between gap-3 text-xs ${
                  editingId === partner.id
                    ? "bg-[#ABFFAE]/20 border-[#00262B]"
                    : "bg-neutral-2 border-neutral-4"
                }`}
              >
                <div className="space-y-0.5 min-w-0 flex-1">
                  <div className="font-semibold text-[#00262B] truncate">
                    {partner.fullName}
                  </div>
                  <div className="text-[11px] text-[#546E71] truncate">
                    {partner.email}
                    {partner.phoneNumber ? ` • ${partner.phoneNumber}` : ""}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`text-[11px] font-bold px-2 py-0.5 border ${
                      partner.role === "ADMIN_RITEL"
                        ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                        : "bg-sky-50 text-sky-800 border-sky-200"
                    }`}
                  >
                    {partner.role}
                  </span>

                  <button
                    type="button"
                    onClick={() => handleStartEdit(partner)}
                    title="Edit akun mitra"
                    className="p-1.5 bg-white border border-neutral-4 text-[#00262B] hover:bg-[#ABFFAE]/40 transition cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(partner)}
                    disabled={deletingId === partner.id}
                    title="Hapus akun mitra"
                    className="p-1.5 bg-white border border-neutral-4 text-rose-700 hover:bg-rose-50 disabled:opacity-50 transition cursor-pointer"
                  >
                    {deletingId === partner.id ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
