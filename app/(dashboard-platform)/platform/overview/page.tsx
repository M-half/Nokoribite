import { Globe, DollarSign, ShieldAlert, Store, AlertOctagon, TrendingUp, CheckCircle2 } from "lucide-react";

export default function SuperAdminOverviewPage() {
  return (
    <div className="space-y-6">
      {/* Global Platform KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="p-5 bg-slate-950 rounded-none border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
            <span>Total GMV Nasional</span>
            <Globe className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-extrabold text-white">Rp128.450.000</div>
          <div className="text-[11px] text-emerald-400 font-semibold flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" /> +24.6% bln ini
          </div>
        </div>

        <div className="p-5 bg-slate-950 rounded-none border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
            <span>Pendapatan Komisi (Take-Rate)</span>
            <DollarSign className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-extrabold text-emerald-400">Rp19.267.500</div>
          <div className="text-[11px] text-slate-400">Rata-rata take-rate 15%</div>
        </div>

        <div className="p-5 bg-slate-950 rounded-none border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
            <span>Jaringan Gerai Ritel Aktif</span>
            <Store className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-2xl font-extrabold text-white">48 Gerai</div>
          <div className="text-[11px] text-slate-400">Jabodetabek (3 Mitra Besar)</div>
        </div>

        <div className="p-5 bg-slate-950 rounded-none border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
            <span>Dispute & Fraud Alerts</span>
            <ShieldAlert className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-2xl font-extrabold text-rose-400">0 Kasus</div>
          <div className="text-[11px] text-slate-400">Semua QR token tervalidasi aman</div>
        </div>
      </div>

      {/* Real-Time Platform Oversight Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Anti-Fraud & Security Feed */}
        <div className="p-5 bg-slate-950 rounded-none border border-slate-800 space-y-4">
          <h2 className="font-bold text-sm text-white flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-amber-400" />
            Pusat Pengawasan Keamanan & Handover
          </h2>
          <div className="space-y-2.5 text-xs">
            <div className="p-3 bg-slate-900 rounded-none border border-slate-800 flex items-center justify-between">
              <div className="space-y-0.5">
                <div className="font-semibold text-slate-200">HMAC-SHA256 Token QR Handover</div>
                <div className="text-[11px] text-slate-400">Verifikasi gerai Indomaret Margonda #IND-MG01</div>
              </div>
              <span className="text-emerald-400 font-bold bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800">
                MATCHED
              </span>
            </div>
            <div className="p-3 bg-slate-900 rounded-none border border-slate-800 flex items-center justify-between">
              <div className="space-y-0.5">
                <div className="font-semibold text-slate-200">Payment Webhook Idempotency Check</div>
                <div className="text-[11px] text-slate-400">Key: #IDEM-992019-SETTLEMENT</div>
              </div>
              <span className="text-emerald-400 font-bold bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800">
                PROCESSED
              </span>
            </div>
          </div>
        </div>

        {/* Worker Cron Engine Health */}
        <div className="p-5 bg-slate-950 rounded-none border border-slate-800 space-y-4">
          <h2 className="font-bold text-sm text-white flex items-center gap-2">
            <AlertOctagon className="w-4 h-4 text-emerald-400" />
            Background Daemons & Cron Engine Health
          </h2>
          <div className="space-y-2.5 text-xs">
            <div className="p-3 bg-slate-900 rounded-none border border-slate-800 flex items-center justify-between">
              <div>
                <div className="font-semibold text-slate-200">H-0 Strict Auto-Delist Worker</div>
                <div className="text-[11px] text-slate-400">Interval evaluasi setiap 30 detik</div>
              </div>
              <span className="text-emerald-400 font-bold">100% OK (0 Lag)</span>
            </div>
            <div className="p-3 bg-slate-900 rounded-none border border-slate-800 flex items-center justify-between">
              <div>
                <div className="font-semibold text-slate-200">10-Minute Hold Stock Release Daemon</div>
                <div className="text-[11px] text-slate-400">Pelepasan stok reservasi yang tidak dibayar</div>
              </div>
              <span className="text-emerald-400 font-bold">ACTIVE</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
