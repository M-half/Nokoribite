import { Users } from "lucide-react";
import { PartnerRoleManager } from "@/components/platform/PartnerRoleManager";

export default function PlatformPartnersPage() {
  return (
    <div className="space-y-6">
      <div className="p-5 bg-white border border-slate-200 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700">
            <Users className="w-4 h-4" />
            <span>Manajemen Akses Mitra</span>
          </div>
          <h2 className="text-lg font-extrabold font-satoshi text-[#00262B]">
            Mitra Onboarding & Role CRUD (Admin Ritel & Crew Store)
          </h2>
          <p className="text-xs text-[#546E71]">
            Buat, perbarui, dan kelola akun operasional mitra yang tersimpan langsung di database PostgreSQL.
          </p>
        </div>
      </div>

      <PartnerRoleManager />
    </div>
  );
}
