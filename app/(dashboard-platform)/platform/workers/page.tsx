import { Activity, AlertOctagon, Clock } from "lucide-react";

export default function PlatformWorkersPage() {
  return (
    <div className="space-y-6">
      <div className="p-5 bg-white border border-slate-200 space-y-1">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700">
          <Activity className="w-4 h-4" />
          <span>Otomasi & Background Jobs</span>
        </div>
        <h2 className="text-lg font-extrabold font-satoshi text-[#00262B]">
          Worker & Cron Health
        </h2>
        <p className="text-xs text-[#546E71]">
          Pemantauan status worker otomatis yang menjaga keamanan pangan saat cut-off dan ketersediaan stok reservasi.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-5 bg-white border border-slate-200 space-y-4">
          <h3 className="font-bold text-sm font-satoshi text-[#00262B] flex items-center gap-2">
            <AlertOctagon className="w-4 h-4 text-emerald-700" />
            Background Daemons & Cron Engine Health
          </h3>
          <div className="space-y-2.5 text-xs">
            <div className="p-3 bg-neutral-2 border border-slate-200 flex items-center justify-between gap-3">
              <div>
                <div className="font-semibold text-[#00262B]">
                  Strict Cut-Off Auto-Delist Worker
                </div>
                <div className="text-[11px] text-[#546E71]">
                  Menurunkan listing secara otomatis saat melewati jam cut-off gerai
                </div>
              </div>
              <span className="text-emerald-800 font-bold bg-emerald-50 px-2 py-0.5 border border-emerald-200 shrink-0">
                100% OK (0 Lag)
              </span>
            </div>
            <div className="p-3 bg-neutral-2 border border-slate-200 flex items-center justify-between gap-3">
              <div>
                <div className="font-semibold text-[#00262B]">
                  10-Minute Hold Stock Release Daemon
                </div>
                <div className="text-[11px] text-[#546E71]">
                  Melepas stok reservasi checkout yang belum dibayar melewati batas waktu
                </div>
              </div>
              <span className="text-emerald-800 font-bold bg-emerald-50 px-2 py-0.5 border border-emerald-200 shrink-0">
                ACTIVE
              </span>
            </div>
          </div>
        </div>

        <div className="p-5 bg-white border border-slate-200 space-y-4">
          <h3 className="font-bold text-sm font-satoshi text-[#00262B] flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#00262B]" />
            Parameter Jadwal Operasional Standar
          </h3>
          <div className="space-y-2.5 text-xs">
            <div className="p-3 bg-neutral-2 border border-slate-200 flex items-center justify-between">
              <span className="text-[#546E71]">Interval Evaluasi Auto-Delist</span>
              <span className="font-bold text-[#00262B]">Setiap 30 detik</span>
            </div>
            <div className="p-3 bg-neutral-2 border border-slate-200 flex items-center justify-between">
              <span className="text-[#546E71]">Batas Hold Stok Checkout</span>
              <span className="font-bold text-[#00262B]">10 menit</span>
            </div>
            <div className="p-3 bg-neutral-2 border border-slate-200 flex items-center justify-between">
              <span className="text-[#546E71]">Jam Cut-Off Default Gerai</span>
              <span className="font-bold text-[#00262B]">21:00 WIB</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
