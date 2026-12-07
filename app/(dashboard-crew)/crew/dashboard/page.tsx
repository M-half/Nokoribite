"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ClipboardCheck,
  QrCode,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Package,
  Camera,
  Info,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import { submitBatchListingH1 } from "@/lib/actions/crew";

export default function CrewDashboardPage() {
  const [selectedProduct, setSelectedProduct] = useState("Artisan Butter Croissant");
  const [quantity, setQuantity] = useState(5);
  const [discountPercent, setDiscountPercent] = useState(50);
  const [originalPrice, setOriginalPrice] = useState(28000);
  const [notes, setNotes] = useState("");
  const [storage, setStorage] = useState("Ambient Rak Khusus Bakery");

  // 5 photo checklist
  const [uploadedPhotos, setUploadedPhotos] = useState<string[]>([
    "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=600",
    "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600",
    "https://images.unsplash.com/photo-1586444248902-2f64eddc13df?w=600",
    "https://images.unsplash.com/photo-1549931319-a545dcf3bc73?w=600",
    "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=600",
  ]);

  const [qcChecklist, setQcChecklist] = useState({
    packagingIntact: true,
    aromaTextureGood: true,
    noMold: true,
    labelLegible: true,
  });

  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const photoSlotLabels = [
    "Foto 1: Produk Utuh",
    "Foto 2: Label & Tanggal Kedaluwarsa",
    "Foto 3: Segel Kemasan",
    "Foto 4: Fisik Jarak Dekat",
    "Foto 5: Rak / Chiller",
  ];

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSuccessMsg(null);

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);

    const res = await submitBatchListingH1({
      storeId: "s101-sudirman",
      masterProductId: "p101",
      originalPrice,
      discountPercent,
      quantityInitial: quantity,
      officialExpiryDate: tomorrow.toISOString().split("T")[0],
      organolepticNotes: notes || "Lolos uji organoleptik QC 4 pilar",
      storageConditions: storage,
      inspectionPhotoUrls: uploadedPhotos,
    });

    setSubmitting(false);
    setSuccessMsg(res.message);
  };

  return (
    <div className="space-y-4 pb-20">
      {/* Shift Status & Cut-Off Timer Card */}
      <div className="bg-[#00262B] text-white rounded-none p-4.5 border border-emerald-800 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold text-[#ABFFAE] uppercase tracking-wider bg-[#ABFFAE]/15 px-2.5 py-0.5 rounded-full">
            Shift Sortir Surplus
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-amber-300 bg-black/30 px-2.5 py-1 rounded-none">
            <Clock className="w-3.5 h-3.5" />
            Cut-Off: 21:00 WIB
          </span>
        </div>

        <div className="space-y-1">
          <h2 className="text-base font-extrabold text-white">SOP Sortir Produk Layak Santap Gerai</h2>
          <p className="text-xs text-slate-300">
            Periksa rak makanan siap santap &amp; bakery untuk produk berkualitas yang mendekati masa kedaluwarsa. Lakukan listing dengan 5 foto QC sebelum jam cut-off toko.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 pt-1 text-center">
          <div className="bg-white/10 rounded-none p-2.5 backdrop-blur-xs">
            <div className="text-xl font-black text-[#ABFFAE]">12 Item</div>
            <div className="text-[10px] text-slate-300">Terlisting Hari Ini</div>
          </div>
          <div className="bg-white/10 rounded-none p-2.5 backdrop-blur-xs">
            <div className="text-xl font-black text-amber-300">8 Porsi</div>
            <div className="text-[10px] text-slate-300">Telah Diserahterimakan</div>
          </div>
        </div>
      </div>

      {/* QC Organoleptik & 5-Foto Upload Form (UC-12 / FR-16, FR-17) */}
      <form onSubmit={handlePublish} className="bg-white rounded-none p-5 border border-neutral-4 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-slate-900 font-extrabold text-sm">
            <ClipboardCheck className="w-5 h-5 text-emerald-600" />
            <span>Formulir Listing Batch Surplus (5 Foto QC)</span>
          </div>
        </div>

        {successMsg && (
          <div className="bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs p-3.5 rounded-none flex items-center gap-2 font-medium">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        <div className="space-y-3 text-xs">
          <div>
            <label className="block text-slate-700 font-bold mb-1">Pilih Produk SKU Master</label>
            <select
              value={selectedProduct}
              onChange={(e) => {
                setSelectedProduct(e.target.value);
                if (e.target.value.includes("Bento")) {
                  setOriginalPrice(38000);
                  setStorage("Chiller 0-4°C");
                } else {
                  setOriginalPrice(28000);
                  setStorage("Ambient Rak Khusus Bakery");
                }
              }}
              className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-none text-slate-900 font-medium focus:ring-2 focus:ring-emerald-500"
            >
              <option value="Artisan Butter Croissant">Artisan Butter Croissant (Rp28.000)</option>
              <option value="Roti Gandum Utuh Soft Toast">Roti Gandum Utuh Soft Toast (Rp24.000)</option>
              <option value="Chicken Teriyaki Bento Box">Chicken Teriyaki Bento Box (Rp38.000)</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-slate-700 font-bold mb-1">Jumlah Fisik (Porsi)</label>
              <input
                type="number"
                min={1}
                max={50}
                value={quantity}
                onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-none text-slate-900 font-bold"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-bold mb-1">Diskon Hemat Hari Ini</label>
              <select
                value={discountPercent}
                onChange={(e) => setDiscountPercent(parseInt(e.target.value))}
                className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-none text-slate-900 font-bold text-emerald-700"
              >
                <option value={50}>50% (Harga: Rp{Math.round(originalPrice * 0.5).toLocaleString()})</option>
                <option value={60}>60% (Harga: Rp{Math.round(originalPrice * 0.4).toLocaleString()})</option>
                <option value={70}>70% (Harga: Rp{Math.round(originalPrice * 0.3).toLocaleString()})</option>
              </select>
            </div>
          </div>

          {/* 5-Photo Upload Slot Matrix */}
          <div className="space-y-2 pt-1">
            <div className="flex items-center justify-between text-slate-800 font-bold">
              <span className="flex items-center gap-1.5">
                <Camera className="w-4 h-4 text-emerald-600" />
                <span>Unggah 5 Bukti Foto QC (Wajib Dokumen Revisi)</span>
              </span>
              <span className="text-[10px] text-emerald-700 font-mono bg-emerald-50 px-2 py-0.5 rounded">
                5 / 5 Lengkap
              </span>
            </div>

            <div className="grid grid-cols-5 gap-1.5">
              {photoSlotLabels.map((label, idx) => (
                <div key={idx} className="space-y-1 text-center">
                  <div className="w-full aspect-square rounded-none overflow-hidden border-2 border-emerald-500 bg-slate-100 relative">
                    <img
                      src={uploadedPhotos[idx]}
                      alt={label}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-1 right-1 bg-emerald-600 text-white p-0.5 rounded-full">
                      <CheckCircle2 className="w-2.5 h-2.5" />
                    </div>
                  </div>
                  <div className="text-[9px] font-semibold text-slate-600 line-clamp-2 leading-tight">
                    {label.split(":")[1]}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* QC 4-Pilar Checklist */}
          <div className="p-3 bg-amber-50/80 rounded-none border border-amber-200/80 space-y-2">
            <div className="font-extrabold text-amber-950 flex items-center gap-1.5 text-xs">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              <span>Verifikasi 4 Pilar Organoleptik:</span>
            </div>
            <div className="space-y-1.5 text-[11px] text-slate-700">
              <label className="flex items-center gap-2 cursor-pointer font-medium">
                <input
                  type="checkbox"
                  checked={qcChecklist.packagingIntact}
                  onChange={(e) => setQcChecklist({ ...qcChecklist, packagingIntact: e.target.checked })}
                  className="rounded text-emerald-600 accent-emerald-600 w-3.5 h-3.5"
                />
                <span>1. Kemasan primer utuh (tanpa robek/kembung)</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer font-medium">
                <input
                  type="checkbox"
                  checked={qcChecklist.aromaTextureGood}
                  onChange={(e) => setQcChecklist({ ...qcChecklist, aromaTextureGood: e.target.checked })}
                  className="rounded text-emerald-600 accent-emerald-600 w-3.5 h-3.5"
                />
                <span>2. Aroma &amp; tekstur normal (tidak asam/tengik)</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer font-medium">
                <input
                  type="checkbox"
                  checked={qcChecklist.noMold}
                  onChange={(e) => setQcChecklist({ ...qcChecklist, noMold: e.target.checked })}
                  className="rounded text-emerald-600 accent-emerald-600 w-3.5 h-3.5"
                />
                <span>3. Bebas jamur &amp; kontaminasi fisik</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer font-medium">
                <input
                  type="checkbox"
                  checked={qcChecklist.labelLegible}
                  onChange={(e) => setQcChecklist({ ...qcChecklist, labelLegible: e.target.checked })}
                  className="rounded text-emerald-600 accent-emerald-600 w-3.5 h-3.5"
                />
                <span>4. Label tanggal masa simpan terbaca jelas</span>
              </label>
            </div>
          </div>

          <div>
            <label className="block text-slate-700 font-bold mb-1">Catatan Organoleptik Kasir / Kru</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Contoh: Aroma wangi, tekstur renyah, disimpan di rak kering"
              className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-none text-slate-900 text-xs"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 bg-[#00262B] hover:bg-[#00383F] text-[#ABFFAE] font-black rounded-none transition text-xs flex items-center justify-center gap-2 active:scale-95"
          >
            <Sparkles className="w-4 h-4" />
            <span>{submitting ? "Memproses Listing..." : "Publikasikan Batch ke Flash Sale"}</span>
          </button>
        </div>
      </form>

      {/* Quick Access to Scanner */}
      <div className="bg-white rounded-none p-4.5 border border-neutral-4 flex items-center justify-between">
        <div className="space-y-0.5">
          <div className="font-extrabold text-sm text-slate-900">Validasi Penyerahan di Kasir</div>
          <p className="text-xs text-slate-500">Scan QR atau masukkan PIN klaim konsumen</p>
        </div>
        <Link
          href="/crew/scanner"
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-none flex items-center gap-1.5 transition active:scale-95"
        >
          <QrCode className="w-4 h-4" />
          <span>Buka Scanner</span>
        </Link>
      </div>
    </div>
  );
}
