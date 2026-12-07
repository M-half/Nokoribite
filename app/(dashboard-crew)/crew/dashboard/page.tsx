"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import {
  ClipboardCheck,
  QrCode,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Camera,
  Sparkles,
  Loader2,
  Upload,
} from "lucide-react";
import { submitBatchListingH1 } from "@/lib/actions/crew";
import {
  ProductBarcodeScanner,
  type ScannedMasterProduct,
} from "@/components/crew/ProductBarcodeScanner";
import {
  StoreInventoryPanel,
  type CrewInventorySummary,
  type CrewMasterProductOption,
  type CrewStoreInfo,
} from "@/components/crew/StoreInventoryPanel";

export default function CrewDashboardPage() {
  const [selectedMasterProductId, setSelectedMasterProductId] = useState("");
  const [selectedProduct, setSelectedProduct] = useState("Artisan Butter Croissant");
  const [masterProductsList, setMasterProductsList] = useState<
    CrewMasterProductOption[]
  >([]);
  const [scannedOptions, setScannedOptions] = useState<string[]>([]);
  const [quantityInput, setQuantityInput] = useState("5");
  const [discountPercent, setDiscountPercent] = useState(50);
  const [originalPrice, setOriginalPrice] = useState(28000);
  const [notes, setNotes] = useState("");
  const [storage, setStorage] = useState("Ambient Rak Khusus Bakery");

  // 5 photo checklist — mulai kosong agar kasir tahu wajib upload 5 foto QC
  const [uploadedPhotos, setUploadedPhotos] = useState<(string | null)[]>([
    null,
    null,
    null,
    null,
    null,
  ]);
  const uploadedPhotoCount = uploadedPhotos.filter(Boolean).length;
  const isAllPhotosUploaded = uploadedPhotoCount === 5;

  const [qcChecklist, setQcChecklist] = useState({
    packagingIntact: true,
    aromaTextureGood: true,
    noMold: true,
    labelLegible: true,
  });

  const [submitting, setSubmitting] = useState(false);
  const [submitFeedback, setSubmitFeedback] = useState<{
    success: boolean;
    message: string;
  } | null>(null);
  const [uploadingSlot, setUploadingSlot] = useState<number | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [activeStore, setActiveStore] = useState<CrewStoreInfo | null>(null);
  const [liveSummary, setLiveSummary] = useState<CrewInventorySummary>({
    totalProducts: 0,
    totalInitial: 0,
    totalAvailable: 0,
    totalSold: 0,
    pickedUpOrdersCount: 0,
    pendingPickupCount: 0,
  });
  const [inventoryRefreshKey, setInventoryRefreshKey] = useState(0);

  const handleStoreResolved = useCallback((store: CrewStoreInfo | null) => {
    setActiveStore(store);
  }, []);

  const handleInventoryLoaded = useCallback(
    (payload: {
      store: CrewStoreInfo | null;
      summary: CrewInventorySummary;
      masterProducts: CrewMasterProductOption[];
    }) => {
      setLiveSummary(payload.summary);
      if (payload.masterProducts.length > 0) {
        setMasterProductsList(payload.masterProducts);
        setSelectedMasterProductId((prev) => prev || payload.masterProducts[0].id);
      }
    },
    []
  );

  const handlePhotoUpload = async (slotIndex: number, file?: File | null) => {
    if (!file) return;
    setUploadError(null);
    setUploadingSlot(slotIndex);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "qc-photos");

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (!res.ok || !data.success || !data.url) {
        setUploadError(data.error || "Gagal mengunggah foto QC.");
        return;
      }

      setUploadedPhotos((prev) =>
        prev.map((existingUrl, idx) => (idx === slotIndex ? data.url : existingUrl))
      );
    } catch {
      setUploadError("Terjadi kesalahan jaringan saat mengunggah foto.");
    } finally {
      setUploadingSlot(null);
    }
  };

  const photoSlotLabels = [
    "Foto 1: Produk Utuh",
    "Foto 2: Label & Tanggal Kedaluwarsa",
    "Foto 3: Segel Kemasan",
    "Foto 4: Fisik Jarak Dekat",
    "Foto 5: Rak / Chiller",
  ];

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitFeedback(null);

    const validPhotos = uploadedPhotos.filter((url): url is string => Boolean(url));
    if (validPhotos.length < 5) {
      setSubmitFeedback({
        success: false,
        message: `Wajib unggah 5 foto bukti QC terlebih dahulu (baru terunggah ${validPhotos.length} dari 5 foto).`,
      });
      return;
    }

    setSubmitting(true);

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);

    const safeQuantity = Math.max(1, Math.min(50, parseInt(quantityInput, 10) || 1));
    setQuantityInput(String(safeQuantity));

    const res = await submitBatchListingH1({
      storeId: activeStore?.id || "",
      masterProductId: selectedMasterProductId,
      productName: selectedProduct,
      originalPrice,
      discountPercent,
      quantityInitial: safeQuantity,
      officialExpiryDate: tomorrow.toISOString().split("T")[0],
      organolepticNotes: notes || "Lolos uji organoleptik QC 4 pilar",
      storageConditions: storage,
      inspectionPhotoUrls: validPhotos,
    });

    setSubmitting(false);
    setSubmitFeedback({ success: res.success, message: res.message });
    if (res.success) {
      setInventoryRefreshKey((prev) => prev + 1);
      setUploadedPhotos([null, null, null, null, null]);
    }
  };

  const handleProductScanned = (product: ScannedMasterProduct) => {
    setSelectedMasterProductId(product.id);
    setSelectedProduct(product.name);
    setOriginalPrice(product.standardPrice);

    const isChilled =
      product.categorySlug === "ready-to-eat" ||
      product.name.toLowerCase().includes("bento") ||
      product.name.toLowerCase().includes("salad");
    setStorage(isChilled ? "Chiller 0-4°C" : "Ambient Rak Khusus Bakery");

    setScannedOptions((prev) =>
      prev.includes(product.name) ? prev : [...prev, product.name]
    );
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
            <div className="text-xl font-black text-[#ABFFAE]">
              {liveSummary.totalProducts} Item
            </div>
            <div className="text-[10px] text-slate-300">Terlisting di Gerai</div>
          </div>
          <div className="bg-white/10 rounded-none p-2.5 backdrop-blur-xs">
            <div className="text-xl font-black text-amber-300">
              {liveSummary.pickedUpOrdersCount} Order
            </div>
            <div className="text-[10px] text-slate-300">Telah Diserahterimakan</div>
          </div>
        </div>
      </div>

      {/* Produk & Penjualan Khusus Gerai Crew Ini */}
      <StoreInventoryPanel
        refreshKey={inventoryRefreshKey}
        onStoreResolved={handleStoreResolved}
        onInventoryLoaded={handleInventoryLoaded}
      />

      {/* Scan Barcode Produk untuk Auto-Fill Form */}
      <ProductBarcodeScanner onProductScanned={handleProductScanned} />

      {/* QC Organoleptik & 5-Foto Upload Form (UC-12 / FR-16, FR-17) */}
      <form onSubmit={handlePublish} className="bg-white rounded-none p-5 border border-neutral-4 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-slate-900 font-extrabold text-sm">
            <ClipboardCheck className="w-5 h-5 text-emerald-600" />
            <span>Formulir Listing Batch Surplus (5 Foto QC)</span>
          </div>
        </div>

        {submitFeedback && (
          <div
            className={`text-xs p-3.5 rounded-none flex items-center gap-2 font-medium border ${
              submitFeedback.success
                ? "bg-emerald-50 border-emerald-300 text-emerald-900"
                : "bg-rose-50 border-rose-300 text-rose-900"
            }`}
          >
            {submitFeedback.success ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-rose-600 flex-shrink-0" />
            )}
            <span>{submitFeedback.message}</span>
          </div>
        )}

        <div className="space-y-3 text-xs">
          <div>
            <label className="block text-slate-700 font-bold mb-1">Pilih Produk SKU Master</label>
            <select
              value={selectedProduct}
              onChange={(e) => {
                const chosenName = e.target.value;
                setSelectedProduct(chosenName);
                const dbMatch = masterProductsList.find((p) => p.name === chosenName);
                if (dbMatch) {
                  setSelectedMasterProductId(dbMatch.id);
                  setOriginalPrice(dbMatch.standardPrice);
                  const isChilled =
                    dbMatch.categorySlug === "ready-to-eat" ||
                    chosenName.toLowerCase().includes("bento");
                  setStorage(isChilled ? "Chiller 0-4°C" : "Ambient Rak Khusus Bakery");
                }
              }}
              className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-none text-slate-900 font-medium focus:ring-2 focus:ring-emerald-500"
            >
              {masterProductsList.map((p) => (
                <option key={p.id} value={p.name}>
                  {p.name} (Rp{p.standardPrice.toLocaleString("id-ID")})
                </option>
              ))}
              {scannedOptions
                .filter((name) => !masterProductsList.some((p) => p.name === name))
                .map((name) => (
                  <option key={name} value={name}>
                    {name} (Hasil Scan)
                  </option>
                ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-slate-700 font-bold mb-1">Jumlah Fisik (Porsi)</label>
              <input
                type="number"
                min={1}
                max={50}
                value={quantityInput}
                onChange={(e) => setQuantityInput(e.target.value)}
                onBlur={() => {
                  const clamped = Math.max(
                    1,
                    Math.min(50, parseInt(quantityInput, 10) || 1)
                  );
                  setQuantityInput(String(clamped));
                }}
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
                <option value={50}>50% (Harga: Rp{Math.round(originalPrice * 0.5).toLocaleString("id-ID")})</option>
                <option value={60}>60% (Harga: Rp{Math.round(originalPrice * 0.4).toLocaleString("id-ID")})</option>
                <option value={70}>70% (Harga: Rp{Math.round(originalPrice * 0.3).toLocaleString("id-ID")})</option>
              </select>
            </div>
          </div>

          {/* 5-Photo Upload Slot Matrix */}
          <div className="space-y-2 pt-1">
            <div className="flex flex-wrap items-center justify-between gap-2 text-slate-800 font-bold">
              <span className="flex items-center gap-1.5">
                <Camera className="w-4 h-4 text-emerald-600" />
                <span>
                  Unggah 5 Bukti Foto QC <span className="text-rose-600">*Wajib</span>
                </span>
              </span>
              <div className="flex items-center gap-2">
                <span
                  className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
                    isAllPhotosUploaded
                      ? "text-emerald-800 bg-emerald-50 border-emerald-200"
                      : "text-amber-900 bg-amber-50 border-amber-300"
                  }`}
                >
                  {uploadedPhotoCount} / 5 {isAllPhotosUploaded ? "Lengkap" : "Wajib Diunggah"}
                </span>
              </div>
            </div>

            <p className="text-[11px] text-slate-500 leading-snug">
              Klik setiap kotak (1–5) untuk mengambil/mengunggah foto produk. Batch belum dapat diterbitkan sebelum 5 foto lengkap.
            </p>

            {uploadError && (
              <div className="p-2.5 bg-rose-50 border border-rose-200 text-rose-800 text-[11px]">
                {uploadError}
              </div>
            )}

            <div className="grid grid-cols-5 gap-1.5">
              {photoSlotLabels.map((label, idx) => {
                const photoUrl = uploadedPhotos[idx];
                return (
                  <label
                    key={idx}
                    className="space-y-1 text-center cursor-pointer group block"
                    title={`Klik untuk unggah ${label}`}
                  >
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/avif"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        handlePhotoUpload(idx, file);
                        e.target.value = "";
                      }}
                    />
                    <div
                      className={`w-full aspect-square rounded-none overflow-hidden border-2 relative transition ${
                        photoUrl
                          ? "border-emerald-500 group-hover:border-[#00262B] bg-slate-100"
                          : "border-dashed border-amber-400 group-hover:border-[#00262B] bg-amber-50/40"
                      }`}
                    >
                      {photoUrl ? (
                        <img
                          src={photoUrl}
                          alt={label}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center p-1 text-amber-800 group-hover:text-[#00262B]">
                          <Upload className="w-4 h-4 mb-0.5" />
                          <span className="text-[9px] font-bold leading-tight">
                            Wajib #{idx + 1}
                          </span>
                        </div>
                      )}

                      {uploadingSlot === idx ? (
                        <div className="absolute inset-0 bg-black/60 flex items-center justify-center text-white">
                          <Loader2 className="w-4 h-4 animate-spin" />
                        </div>
                      ) : photoUrl ? (
                        <>
                          <div className="absolute top-1 right-1 bg-emerald-600 text-white p-0.5 rounded-full">
                            <CheckCircle2 className="w-2.5 h-2.5" />
                          </div>
                          <div className="absolute inset-x-0 bottom-0 bg-black/55 text-white text-[8px] py-0.5 flex items-center justify-center gap-0.5 opacity-0 group-hover:opacity-100 transition">
                            <Upload className="w-2.5 h-2.5" />
                            <span>Ganti</span>
                          </div>
                        </>
                      ) : null}
                    </div>
                    <div className="text-[9px] font-semibold text-slate-600 line-clamp-2 leading-tight">
                      {label.split(":")[1]}
                    </div>
                  </label>
                );
              })}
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
