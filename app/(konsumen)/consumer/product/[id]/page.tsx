"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Clock,
  ShieldCheck,
  Store,
  MapPin,
  Sparkles,
  ShoppingBag,
  Star,
  CheckCircle2,
  Camera,
  AlertTriangle,
  Info,
  Navigation,
  Calendar,
  Layers,
  Thermometer,
} from "lucide-react";
import { getFlashSaleItemById, FlashSaleItemDTO } from "@/lib/actions/products";
import { getStoreReviews, ReviewDTO } from "@/lib/actions/reviews";
import { formatRupiah } from "@/lib/utils";
import { useCart } from "@/lib/cart-context";
import { MitraLocationMap } from "@/components/MitraLocationMap";

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = use(params);
  const router = useRouter();
  const [product, setProduct] = useState<FlashSaleItemDTO | null>(null);
  const [reviews, setReviews] = useState<ReviewDTO[]>([]);
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const { addToCart } = useCart();

  useEffect(() => {
    async function loadItem() {
      setLoading(true);
      const item = await getFlashSaleItemById(resolvedParams.id);
      setProduct(item);
      const revs = await getStoreReviews();
      setReviews(revs);
      setLoading(false);
    }
    loadItem();
  }, [resolvedParams.id]);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse py-8">
        <div className="h-10 bg-neutral-3 rounded-none w-1/4" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 h-96 bg-neutral-3 rounded-none" />
          <div className="lg:col-span-5 h-96 bg-neutral-3 rounded-none" />
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="text-center py-24 space-y-4 max-w-md mx-auto">
        <p className="text-base font-bold text-neutral-10">Produk tidak ditemukan</p>
        <Link href="/consumer/home" className="text-sm font-bold text-dark-green-6 underline">
          Kembali ke Katalog Market
        </Link>
      </div>
    );
  }

  // 5 Foto Wajib QC (UC-03 & FR-03)
  const defaultInspectionPhotos = [
    {
      title: "Foto Produk Utuh",
      desc: "Kondisi keseluruhan produk tanpa cacat visual",
      url: product.imageUrl,
    },
    {
      title: "Foto Label & Tanggal Kedaluwarsa",
      desc: "Bukti cap tanggal kedaluwarsa pada label kemasan",
      url: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80",
    },
    {
      title: "Foto Kemasan & Segel Kedap",
      desc: "Kemasan kedap udara, segel tidak terbuka",
      url: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=800&q=80",
    },
    {
      title: "Foto Fisik Jarak Dekat",
      desc: "Tekstur, aroma alami, bebas jamur",
      url: "https://images.unsplash.com/photo-1549931319-a545dcf3bc73?auto=format&fit=crop&w=800&q=80",
    },
    {
      title: "Foto Rak Penyimpanan / Chiller",
      desc: "Suhu penyimpanan terpantau sesuai SOP ritel",
      url: "https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&w=800&q=80",
    },
  ];

  const galleryPhotos = product.inspectionPhotoUrls && product.inspectionPhotoUrls.length >= 5
    ? product.inspectionPhotoUrls.map((url, i) => ({
        url,
        title: defaultInspectionPhotos[i]?.title || `Foto QC #${i + 1}`,
        desc: defaultInspectionPhotos[i]?.desc || "Pemeriksaan visual staf gerai",
      }))
    : defaultInspectionPhotos;

  const handleAddToCart = () => {
    addToCart({
      id: product.id,
      storeId: product.storeId,
      storeName: product.storeName,
      storeAddress: product.storeAddress,
      productName: product.productName,
      imageUrl: product.imageUrl,
      originalPrice: product.originalPrice,
      rescuePrice: product.rescuePrice,
      maxStock: product.quantityAvailable,
      expiryDate: product.officialExpiryDate,
      h1CutoffTime: product.h1CutoffTime,
    });
    setToastMsg(`${product.productName} berhasil dimasukkan ke keranjang`);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handleBuyNow = () => {
    handleAddToCart();
    router.push("/consumer/cart");
  };

  return (
    <div className="space-y-8">
      {/* Breadcrumb Navigation */}
      <div className="flex items-center justify-between">
        <Link
          href="/consumer/home"
          className="inline-flex items-center gap-2 text-body-s-medium text-dark-green-6 hover:text-dark-green-7 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Katalog Market</span>
        </Link>
        <span className="text-body-s-bold bg-[#ABFFAE] text-dark-green-7 px-3.5 py-1 rounded-full">
          Hemat {product.discountPercent}%
        </span>
      </div>

      {toastMsg && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-50 bg-[#00262B] text-[#ABFFAE] text-xs font-semibold px-6 py-3 rounded-full flex items-center gap-2.5 animate-in fade-in slide-in-from-top-4">
          <CheckCircle2 className="w-4 h-4 text-[#ABFFAE]" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Main Desktop Grid: 7 cols (Gallery QC) vs 5 cols (Product Details & Sticky Action) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left Column: 1. Galeri 5 Foto Wajib QC (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          {/* Main Inspection Photo Viewport */}
          <div className="relative h-96 lg:h-[460px] w-full rounded-none overflow-hidden bg-neutral-12 border border-neutral-4">
            <img
              src={galleryPhotos[activePhotoIdx].url}
              alt={galleryPhotos[activePhotoIdx].title}
              className="w-full h-full object-cover transition-opacity duration-300"
            />
            {/* Overlay Info Header */}
            <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
              <div className="bg-black/80 backdrop-blur-md text-white text-xs font-bold px-3.5 py-2 rounded-none flex items-center gap-2 border border-white/10 max-w-[80%] truncate">
                <Camera className="w-4 h-4 text-[#ABFFAE] shrink-0" />
                <span className="truncate">{galleryPhotos[activePhotoIdx].title}</span>
              </div>
              <div className="bg-black/80 backdrop-blur-md text-white text-xs font-mono font-bold px-3 py-1.5 rounded-none border border-white/10">
                {activePhotoIdx + 1} / 5 QC
              </div>
            </div>

            {/* Microcopy Deskripsi QC */}
            <div className="absolute bottom-4 left-4 right-4 bg-black/80 backdrop-blur-md text-slate-200 text-xs px-4 py-2.5 rounded-none border border-white/10">
              {galleryPhotos[activePhotoIdx].desc}
            </div>
          </div>

          {/* 5 Thumbnails Selector */}
          <div className="grid grid-cols-5 gap-3">
            {galleryPhotos.map((photo, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setActivePhotoIdx(idx)}
                className={`relative h-20 rounded-none overflow-hidden border-2 transition ${
                  activePhotoIdx === idx
                    ? "border-dark-green-6 ring-2 ring-emerald-500 scale-95"
                    : "border-neutral-4 opacity-70 hover:opacity-100"
                }`}
                title={photo.title}
              >
                <img src={photo.url} alt={photo.title} className="w-full h-full object-cover" />
                <div className="absolute bottom-0 inset-x-0 bg-black/70 text-white text-[10px] font-mono text-center py-0.5">
                  #{idx + 1} QC
                </div>
              </button>
            ))}
          </div>

          {/* Ulasan Terverifikasi Gerai (Desktop Bottom of Gallery) */}
          <div className="bg-white rounded-none p-6 lg:p-8 border border-neutral-4 space-y-5 mt-6">
            <div className="flex items-center justify-between border-b border-neutral-3 pb-4">
              <div>
                <h3 className="font-bold text-neutral-12 text-base font-satoshi flex items-center gap-2">
                  <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                  <span>Rating & Ulasan Gerai Terverifikasi</span>
                </h3>
                <p className="text-xs text-neutral-7">Ulasan terverifikasi dari konsumen food rescue</p>
              </div>
              <div className="text-right">
                <div className="text-lg font-black text-neutral-12">4.9 / 5.0</div>
                <div className="text-xs text-neutral-6">124 transaksi sukses</div>
              </div>
            </div>

            <div className="space-y-4">
              {reviews.length > 0 ? (
                reviews.slice(0, 3).map((rev) => (
                  <div key={rev.id} className="border-b border-neutral-3 pb-4 last:border-none space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-neutral-12">{rev.consumerName}</span>
                        <span className="text-[11px] bg-emerald-50 text-emerald-800 font-bold px-2 py-0.5 rounded-full border border-emerald-200">
                          Terverifikasi
                        </span>
                      </div>
                      <div className="flex text-amber-500">
                        {Array.from({ length: rev.rating }).map((_, i) => (
                          <Star key={i} className="w-3.5 h-3.5 fill-amber-500" />
                        ))}
                      </div>
                    </div>
                    <p className="text-neutral-8 leading-relaxed text-xs">{rev.comment}</p>
                    {rev.replyText && (
                      <div className="bg-neutral-2 p-3 rounded-none text-xs text-neutral-8 border-l-2 border-dark-green-6">
                        <strong className="text-neutral-12">Tanggapan Toko: </strong>
                        {rev.replyText}
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <div className="text-center py-6 text-neutral-6 text-xs">
                  Belum ada ulasan untuk gerai ini.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: 2. Transparansi & Action Checkout Card (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Main Info Card */}
          <div className="bg-white rounded-none p-6 lg:p-8 border border-neutral-4 space-y-5">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-neutral-7">
                <span className="flex items-center gap-1.5 font-medium">
                  <Store className="w-4 h-4 text-dark-green-6" />
                  <span>{product.storeName}</span>
                </span>
                <span className="flex items-center gap-1 text-amber-600 font-bold">
                  <Star className="w-3.5 h-3.5 fill-amber-400 stroke-amber-400" />
                  4.9 (48 Ulasan)
                </span>
              </div>
              <h1 className="text-headline-h3 font-satoshi font-bold text-neutral-12">
                {product.productName}
              </h1>
            </div>

            {/* Price Row */}
            <div className="flex items-baseline gap-3 pt-3 border-t border-neutral-3">
              <span className="text-3xl font-black text-dark-green-6">
                {formatRupiah(product.rescuePrice)}
              </span>
              <span className="text-base text-neutral-6 line-through">
                {formatRupiah(product.originalPrice)}
              </span>
              <span className="text-xs font-bold text-rose-600 bg-rose-50 px-2.5 py-1 rounded-none">
                Hemat {formatRupiah(product.originalPrice - product.rescuePrice)}
              </span>
            </div>

            {/* Desktop Action Buttons inside Web Panel */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={handleAddToCart}
                className="py-3.5 bg-white text-dark-green-6 hover:bg-neutral-2 text-body-button font-bold rounded-none shadow-none transition flex items-center justify-center gap-2 active:scale-[0.98]"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>+ Keranjang</span>
              </button>
              <button
                type="button"
                onClick={handleBuyNow}
                className="py-3.5 bg-dark-green-6 hover:bg-dark-green-7 text-white text-body-button font-bold rounded-none transition flex items-center justify-center gap-2 active:scale-[0.98]"
              >
                <span>Beli Sekarang</span>
              </button>
            </div>
          </div>

          {/* Transparency Hub Card */}
          <div className="bg-white rounded-none p-6 lg:p-8 border border-neutral-4 space-y-4">
            <div className="flex items-center gap-2.5 border-b border-neutral-3 pb-3">
              <ShieldCheck className="w-5 h-5 text-dark-green-6" />
              <h2 className="text-base font-bold text-neutral-12 font-satoshi">
                Transparansi Tanggal Kedaluwarsa & Penjemputan
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {/* Tanggal Kedaluwarsa pada Label */}
              <div className="p-3.5 rounded-none bg-amber-50/70 border border-amber-200/70 space-y-1">
                <span className="text-[10px] font-bold text-amber-800 uppercase flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-amber-700" />
                  Kedaluwarsa besok
                </span>
                <div className="font-extrabold text-neutral-12 text-xs">
                  Tanggal pada label: {product.officialExpiryDate}
                </div>
                <p className="text-[11px] text-amber-900">Belum kedaluwarsa • Konsumsi hari ini</p>
              </div>

              {/* Sisa Stok Aktual */}
              <div className="p-3.5 rounded-none bg-emerald-50/70 border border-emerald-200/70 space-y-1">
                <span className="text-[10px] font-bold text-emerald-800 uppercase flex items-center gap-1">
                  <Layers className="w-3.5 h-3.5 text-emerald-700" />
                  Sisa Stok Aktual
                </span>
                <div className="font-extrabold text-neutral-12 text-sm">
                  {product.quantityAvailable} Porsi Fisik
                </div>
                <p className="text-[11px] text-emerald-900">Siapa cepat dia dapat</p>
              </div>

              {/* Batas Waktu Cut-Off */}
              <div className="p-3.5 rounded-none bg-neutral-2 border border-neutral-4 space-y-1">
                <span className="text-[10px] font-bold text-neutral-7 uppercase flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-neutral-6" />
                  Batas Cut-Off
                </span>
                <div className="font-extrabold text-neutral-12 text-sm">
                  Pukul {product.h1CutoffTime ? product.h1CutoffTime.slice(0, 5) : "21:00"} WIB
                </div>
                <p className="text-[11px] text-neutral-6">Toko tutup setelahnya</p>
              </div>

              {/* Jam Jendela Pengambilan */}
              <div className="p-3.5 rounded-none bg-neutral-2 border border-neutral-4 space-y-1">
                <span className="text-[10px] font-bold text-neutral-7 uppercase flex items-center gap-1">
                  <Thermometer className="w-3.5 h-3.5 text-neutral-6" />
                  Jendela Pick-Up
                </span>
                <div className="font-extrabold text-neutral-12 text-sm">
                  18.00 - 20.30 WIB
                </div>
                <p className="text-[11px] text-neutral-6">Ambil di kasir resmi</p>
              </div>
            </div>

            {/* Lokasi Gerai di Peta (OpenStreetMap Gratis + Rute Google Maps) */}
            <MitraLocationMap
              storeName={product.storeName}
              storeAddress={product.storeAddress}
              latitude={product.storeLatitude}
              longitude={product.storeLongitude}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
