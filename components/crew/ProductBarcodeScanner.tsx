"use client";

import { useCallback, useState } from "react";
import {
  ScanBarcode,
  Camera,
  CameraOff,
  Search,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { formatRupiah } from "@/lib/utils";
import { useCameraScanner } from "@/lib/hooks/useCameraScanner";

export interface ScannedMasterProduct {
  id: string;
  barcodeSku: string | null;
  name: string;
  standardPrice: number;
  imageUrl: string | null;
  categoryName: string | null;
  categorySlug: string | null;
}

interface ProductBarcodeScannerProps {
  onProductScanned: (product: ScannedMasterProduct) => void;
}

const DEMO_BARCODES = [
  { code: "8991234567890", label: "Croissant" },
  { code: "8991234567891", label: "Roti Gandum" },
  { code: "8991234567892", label: "Chicken Bento" },
];

const PRODUCT_BARCODE_FORMATS = ["ean_13", "ean_8", "code_128", "upc_a", "qr_code"];

export function ProductBarcodeScanner({
  onProductScanned,
}: ProductBarcodeScannerProps) {
  const [barcodeInput, setBarcodeInput] = useState("");
  const [isScanningApi, setIsScanningApi] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const [lastScanned, setLastScanned] = useState<ScannedMasterProduct | null>(
    null
  );

  const lookupBarcode = useCallback(
    async (rawCode: string) => {
      const code = rawCode.trim();
      if (!code) return;

      setScanError(null);
      setIsScanningApi(true);
      setBarcodeInput(code);

      try {
        const res = await fetch(
          `/api/crew/products/scan?barcode=${encodeURIComponent(code)}`
        );
        const data = await res.json();

        if (!res.ok || !data.success || !data.product) {
          setLastScanned(null);
          setScanError(data.error || "Barcode produk tidak ditemukan.");
          return;
        }

        const product = data.product as ScannedMasterProduct;
        setLastScanned(product);
        onProductScanned(product);
      } catch {
        setScanError("Gagal menghubungi server saat memindai barcode.");
      } finally {
        setIsScanningApi(false);
      }
    },
    [onProductScanned]
  );

  const {
    videoRef,
    isCameraActive,
    cameraError,
    setCameraError,
    startCamera,
    stopCamera,
  } = useCameraScanner({
    formats: PRODUCT_BARCODE_FORMATS,
    onDetected: lookupBarcode,
  });

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCameraError(null);
    lookupBarcode(barcodeInput);
  };

  const activeError = scanError || cameraError;

  return (
    <div className="bg-white rounded-none p-5 border border-neutral-4 space-y-3.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[#00262B] font-extrabold text-sm">
          <ScanBarcode className="w-5 h-5 text-emerald-700" />
          <span>Scan Barcode Produk (Auto-Fill SKU)</span>
        </div>
        <button
          type="button"
          onClick={isCameraActive ? stopCamera : startCamera}
          className={`px-3 py-1.5 text-xs font-bold border transition flex items-center gap-1.5 cursor-pointer ${
            isCameraActive
              ? "bg-rose-50 border-rose-200 text-rose-700 hover:bg-rose-100"
              : "bg-[#00262B] border-[#00262B] text-[#ABFFAE] hover:bg-[#003840]"
          }`}
        >
          {isCameraActive ? (
            <>
              <CameraOff className="w-3.5 h-3.5" />
              Tutup Kamera
            </>
          ) : (
            <>
              <Camera className="w-3.5 h-3.5" />
              Scan Kamera
            </>
          )}
        </button>
      </div>

      {isCameraActive && (
        <div className="relative bg-slate-950 border border-neutral-4 overflow-hidden">
          <video
            ref={videoRef}
            playsInline
            muted
            className="w-full h-48 object-cover"
          />
          <div className="pointer-events-none absolute inset-x-8 top-1/2 -translate-y-1/2 h-0.5 bg-[#ABFFAE] shadow-[0_0_8px_#ABFFAE]" />
          <div className="px-3 py-1.5 bg-black/70 text-[11px] text-[#ABFFAE] font-mono text-center">
            Arahkan kamera ke barcode kemasan produk (EAN-13 / Code-128)
          </div>
        </div>
      )}

      <form onSubmit={handleManualSubmit} className="flex gap-2 text-xs">
        <input
          type="text"
          value={barcodeInput}
          onChange={(e) => setBarcodeInput(e.target.value)}
          placeholder="Scan barcode USB atau ketik SKU (mis. 8991234567890)"
          className="flex-1 border border-neutral-4 px-3 py-2 text-[#00262B] font-mono focus:outline-none focus:border-[#00262B]"
        />
        <button
          type="submit"
          disabled={isScanningApi || !barcodeInput.trim()}
          className="px-3.5 py-2 bg-[#00262B] hover:bg-[#003840] disabled:opacity-50 text-[#ABFFAE] font-bold flex items-center gap-1.5 cursor-pointer"
        >
          {isScanningApi ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Search className="w-4 h-4" />
          )}
          Cek SKU
        </button>
      </form>

      {/* Tombol Simulasi Barcode Cepat */}
      <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
        <span className="text-[#546E71] font-medium">Simulasi Barcode:</span>
        {DEMO_BARCODES.map((item) => (
          <button
            key={item.code}
            type="button"
            onClick={() => lookupBarcode(item.code)}
            className="px-2 py-1 bg-neutral-2 hover:bg-[#ABFFAE]/40 border border-neutral-4 text-[#00262B] font-mono transition cursor-pointer"
          >
            {item.code} ({item.label})
          </button>
        ))}
      </div>

      {activeError && (
        <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
          <span>{activeError}</span>
        </div>
      )}

      {lastScanned && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-[#00262B] text-xs flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
            <div className="min-w-0">
              <div className="font-bold truncate">{lastScanned.name}</div>
              <div className="text-[11px] text-[#546E71] font-mono">
                SKU: {lastScanned.barcodeSku} • Harga Normal:{" "}
                {formatRupiah(lastScanned.standardPrice)}
              </div>
            </div>
          </div>
          <span className="px-2 py-0.5 bg-[#ABFFAE] text-[#00262B] font-bold text-[10px] shrink-0">
            AUTO-FILLED
          </span>
        </div>
      )}
    </div>
  );
}
