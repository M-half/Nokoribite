import { ShieldAlert, ShieldCheck, Lock } from "lucide-react";

export default function PlatformSecurityPage() {
  return (
    <div className="space-y-6">
      <div className="p-5 bg-white border border-slate-200 space-y-1">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700">
          <ShieldCheck className="w-4 h-4" />
          <span>Keamanan & Kepatuhan Platform</span>
        </div>
        <h2 className="text-lg font-extrabold font-satoshi text-[#00262B]">
          Security & Anti-Fraud Center
        </h2>
        <p className="text-xs text-[#546E71]">
          Pemantauan integritas serah terima QR kasir, idempotensi webhook pembayaran, dan pemisahan hak akses (RBAC).
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-5 bg-white border border-slate-200 space-y-4">
          <h3 className="font-bold text-sm font-satoshi text-[#00262B] flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-[#00262B]" />
            Log Pengawasan Keamanan & Handover
          </h3>
          <div className="space-y-2.5 text-xs">
            <div className="p-3 bg-neutral-2 border border-slate-200 flex items-center justify-between gap-3">
              <div className="space-y-0.5">
                <div className="font-semibold text-[#00262B]">
                  HMAC-SHA256 Token QR Handover
                </div>
                <div className="text-[11px] text-[#546E71]">
                  Verifikasi gerai Indomaret Margonda #IND-MG01
                </div>
              </div>
              <span className="text-emerald-800 font-bold bg-emerald-50 px-2 py-0.5 border border-emerald-200 shrink-0">
                MATCHED
              </span>
            </div>
            <div className="p-3 bg-neutral-2 border border-slate-200 flex items-center justify-between gap-3">
              <div className="space-y-0.5">
                <div className="font-semibold text-[#00262B]">
                  Payment Webhook Idempotency Check
                </div>
                <div className="text-[11px] text-[#546E71]">
                  Key: #IDEM-992019-SETTLEMENT
                </div>
              </div>
              <span className="text-emerald-800 font-bold bg-emerald-50 px-2 py-0.5 border border-emerald-200 shrink-0">
                PROCESSED
              </span>
            </div>
          </div>
        </div>

        <div className="p-5 bg-white border border-slate-200 space-y-4">
          <h3 className="font-bold text-sm font-satoshi text-[#00262B] flex items-center gap-2">
            <Lock className="w-4 h-4 text-[#00262B]" />
            Kebijakan Separation of Duties (RBAC)
          </h3>
          <div className="space-y-2.5 text-xs">
            <div className="p-3 bg-neutral-2 border border-slate-200 space-y-1">
              <div className="font-semibold text-[#00262B]">
                Pembatasan Transaksi Akun Operasional
              </div>
              <p className="text-[11px] text-[#546E71]">
                Akun `SUPER_ADMIN_PLATFORM`, `ADMIN_RITEL`, dan `CREW_STORE` diblokir dari `/consumer/cart`, `/consumer/checkout`, dan `/consumer/orders` untuk mencegah transaksi fiktif internal.
              </p>
            </div>
            <div className="p-3 bg-neutral-2 border border-slate-200 space-y-1">
              <div className="font-semibold text-[#00262B]">
                Proteksi Endpoint Manajemen Mitra
              </div>
              <p className="text-[11px] text-[#546E71]">
                Seluruh operasi CRUD `/api/platform/partners` wajib sesi aktif `SUPER_ADMIN_PLATFORM`.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
