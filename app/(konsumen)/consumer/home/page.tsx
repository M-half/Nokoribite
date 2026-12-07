"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  CheckCircle2,
  SlidersHorizontal,
  ChevronDown,
  X,
} from "lucide-react";
import { getFlashSaleCatalog, FlashSaleItemDTO } from "@/lib/actions/products";
import { useCart } from "@/lib/cart-context";
import { ProductCard } from "@/components/cards/ProductCard";
import { MarketFilter, MarketFilterValue } from "@/components/MarketFilter";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { PatternMap } from "@/components/PatternMap";
import { PickupGuideSection } from "@/components/PickupGuideSection";

const MAX_HOURS_WINDOW = 24;

const EMPTY_FILTER: MarketFilterValue = {
  categories: [],
  remainingTime: MAX_HOURS_WINDOW,
  locations: [],
  minPrice: "",
  maxPrice: "",
  sortBy: "default",
};

function extractLocationLabel(storeAddress: string, storeName: string): string {
  const parts = storeAddress
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
  if (parts.length > 0) {
    return parts[parts.length - 1];
  }
  return storeName;
}

function getRemainingHours(item: FlashSaleItemDTO): number {
  const expiryMs = new Date(item.officialExpiryTimestamp).getTime();
  if (!Number.isNaN(expiryMs)) {
    const diffHours = Math.ceil((expiryMs - Date.now()) / (1000 * 60 * 60));
    return Math.min(MAX_HOURS_WINDOW, Math.max(0, diffHours));
  }
  return MAX_HOURS_WINDOW;
}

function parseNumericPrice(raw: string): number | null {
  const digits = raw.replace(/\D/g, "");
  if (!digits) return null;
  const parsed = Number(digits);
  return Number.isFinite(parsed) ? parsed : null;
}

export default function ConsumerHomePage() {
  const [items, setItems] = useState<FlashSaleItemDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [draftFilter, setDraftFilter] = useState<MarketFilterValue>(EMPTY_FILTER);
  const [appliedFilter, setAppliedFilter] = useState<MarketFilterValue>(EMPTY_FILTER);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState<number>(12);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const router = useRouter();
  const { addToCart } = useCart();

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      const data = await getFlashSaleCatalog();
      setItems(data);
      setLoading(false);
    }
    loadData();
  }, []);

  const availableCategories = useMemo(() => {
    return Array.from(
      new Set(items.map((item) => item.categoryName.trim()).filter(Boolean))
    );
  }, [items]);

  const availableLocations = useMemo(() => {
    return Array.from(
      new Set(
        items
          .map((item) => extractLocationLabel(item.storeAddress, item.storeName))
          .filter(Boolean)
      )
    );
  }, [items]);

  const minPriceValue = parseNumericPrice(appliedFilter.minPrice);
  const maxPriceValue = parseNumericPrice(appliedFilter.maxPrice);

  const filteredItems = items
    .filter((item) => {
      const matchCategory =
        appliedFilter.categories.length === 0 ||
        appliedFilter.categories.some(
          (cat) => item.categoryName.trim().toLowerCase() === cat.toLowerCase()
        );

      const itemLocation = extractLocationLabel(item.storeAddress, item.storeName);
      const matchLocation =
        appliedFilter.locations.length === 0 ||
        appliedFilter.locations.some(
          (loc) =>
            itemLocation.toLowerCase() === loc.toLowerCase() ||
            item.storeAddress.toLowerCase().includes(loc.toLowerCase())
        );

      const matchRemainingTime =
        appliedFilter.remainingTime >= MAX_HOURS_WINDOW ||
        getRemainingHours(item) <= appliedFilter.remainingTime;

      const matchMinPrice = minPriceValue === null || item.rescuePrice >= minPriceValue;
      const matchMaxPrice = maxPriceValue === null || item.rescuePrice <= maxPriceValue;

      const matchSearch =
        !searchQuery.trim() ||
        item.productName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.storeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.categoryName.toLowerCase().includes(searchQuery.toLowerCase());

      return (
        matchCategory &&
        matchLocation &&
        matchRemainingTime &&
        matchMinPrice &&
        matchMaxPrice &&
        matchSearch
      );
    })
    .sort((a, b) => {
      if (appliedFilter.sortBy === "harga-termurah") return a.rescuePrice - b.rescuePrice;
      if (appliedFilter.sortBy === "sisa-waktu") return a.h1CutoffTime.localeCompare(b.h1CutoffTime);
      return 0;
    });

  const displayedItems = filteredItems.slice(0, visibleCount);

  const addItemToCart = (item: FlashSaleItemDTO) => {
    if (item.quantityAvailable <= 0) return false;

    addToCart({
      id: item.id,
      storeId: item.storeId,
      storeName: item.storeName,
      storeAddress: item.storeAddress,
      productName: item.productName,
      imageUrl: item.imageUrl,
      originalPrice: item.originalPrice,
      rescuePrice: item.rescuePrice,
      maxStock: item.quantityAvailable,
      expiryDate: item.officialExpiryDate,
      h1CutoffTime: item.h1CutoffTime,
    });
    return true;
  };

  const handleQuickAdd = (item: FlashSaleItemDTO) => {
    if (!addItemToCart(item)) return;
    setToastMessage(`${item.productName} dimasukkan ke keranjang`);
    setTimeout(() => setToastMessage(null), 2500);
  };

  const handleBuyNow = (item: FlashSaleItemDTO) => {
    if (!addItemToCart(item)) return;
    router.push("/consumer/checkout");
  };

  const handleResetAll = () => {
    setDraftFilter(EMPTY_FILTER);
    setAppliedFilter(EMPTY_FILTER);
    setSearchQuery("");
  };

  const activeFilterCount =
    appliedFilter.categories.length +
    appliedFilter.locations.length +
    (appliedFilter.remainingTime < MAX_HOURS_WINDOW ? 1 : 0) +
    (minPriceValue !== null ? 1 : 0) +
    (maxPriceValue !== null ? 1 : 0) +
    (appliedFilter.sortBy && appliedFilter.sortBy !== "default" ? 1 : 0);

  return (
    <div className="font-satoshi space-y-12">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-50 bg-[#00262B] text-[#ABFFAE] text-xs font-semibold px-6 py-3 rounded-none flex items-center gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-[#ABFFAE]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 1. Header Section sesuai Market.svg (Centered Eyebrow + Headline + Subcopy + Search + PatternMap Backdrop) */}
      <section className="relative overflow-hidden pt-8 pb-12 text-center">
        {/* Decorative PatternMap Backdrop (1036x395) */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-x-0 top-4 flex justify-center opacity-70"
        >
          <PatternMap overlayPins={false} />
        </div>

        <div className="relative z-10 space-y-5">
          <div className="flex justify-center">
            <Eyebrow>Market</Eyebrow>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-[56px] font-medium text-[#00262B] leading-[1.1] tracking-[-1.5px]">
            Cepat. Cepat. Dapat.
          </h1>

          <p className="text-sm sm:text-base text-[#546E71] max-w-xl mx-auto leading-relaxed">
            Stok terbatas, siapa cepat dia dapat. Makanan layak santap dari gerai mitra siap diambil hari ini.
          </p>

          {/* Search Bar + Mobile Filter Trigger */}
          <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 max-w-[600px] mx-auto">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#546E71] absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari roti, bento, sandwich, atau nama gerai..."
                className="w-full h-11 bg-white/95 border border-neutral-4 rounded-none pl-11 pr-4 text-sm text-[#00262B] placeholder-[#546E71] focus:outline-none focus:border-[#00262B] focus:bg-white transition-colors"
              />
            </div>

            <button
              type="button"
              onClick={() => setMobileFilterOpen((prev) => !prev)}
              className="lg:hidden h-11 px-4 bg-white border border-neutral-4 text-[#00262B] text-xs font-bold inline-flex items-center justify-center gap-2 rounded-none"
            >
              {mobileFilterOpen ? (
                <X className="w-4 h-4" />
              ) : (
                <SlidersHorizontal className="w-4 h-4" />
              )}
              <span>
                Filter{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* 2. Catalog Area sesuai Market.svg (Full-bleed #FAFAFA + 277px Sidebar + 3-Col ProductCard) */}
      <section
        className="py-8 bg-[#FAFAFA] border-y border-neutral-4"
        style={{
          boxShadow: "0 0 0 100vmax #FAFAFA",
          clipPath: "inset(0 -100vmax)",
        }}
      >
        <div className="grid grid-cols-1 lg:grid-cols-[277px_1fr] gap-[25px] items-start">
          {/* Sidebar Filter (277px) */}
          <div
            className={`${
              mobileFilterOpen ? "block" : "hidden"
            } lg:block lg:sticky lg:top-24 w-full lg:w-[277px] border border-neutral-4 bg-white`}
          >
            <MarketFilter
              categories={availableCategories}
              locations={availableLocations}
              minTime={0}
              maxTime={MAX_HOURS_WINDOW}
              timeUnit=" Jam"
              value={draftFilter}
              onChange={setDraftFilter}
              onApply={(val) => {
                setAppliedFilter(val);
                setMobileFilterOpen(false);
              }}
              className="max-w-full lg:max-w-[277px]"
            />
          </div>

          {/* Product Grid Column (3x278px = 882px) */}
          <div className="space-y-6 min-w-0">
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <div
                    key={n}
                    className="bg-white border border-neutral-4 animate-pulse h-[434px] w-full max-w-[278px]"
                  />
                ))}
              </div>
            ) : filteredItems.length === 0 ? (
              <div className="bg-white p-14 border border-neutral-4 text-center space-y-4">
                <h3 className="text-base font-bold text-[#00262B]">
                  Belum ada yang cocok. Coba ubah filter.
                </h3>
                <p className="text-xs text-[#546E71]">
                  Atau cari produk dan toko lain di sekitar lokasimu.
                </p>
                <button
                  type="button"
                  onClick={handleResetAll}
                  className="px-5 py-2.5 rounded-none bg-[#00262B] text-white text-xs font-bold hover:bg-[#00383F] transition cursor-pointer"
                >
                  Reset Semua Filter
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 justify-items-center sm:justify-items-start">
                {displayedItems.map((item) => {
                  const cutoffHour = item.h1CutoffTime
                    ? item.h1CutoffTime.slice(0, 5)
                    : "20.00";

                  return (
                    <ProductCard
                      key={item.id}
                      title={item.productName}
                      price={item.rescuePrice}
                      imageUrl={item.imageUrl}
                      storeName={item.storeName}
                      expiryLabel={`Ambil sebelum ${cutoffHour}`}
                      stockCount={item.quantityAvailable}
                      isOutOfStock={item.quantityAvailable <= 0}
                      detailHref={`/consumer/product/${item.id}`}
                      onBuyNow={() => handleBuyNow(item)}
                      onAddToCart={() => handleQuickAdd(item)}
                      className="max-w-full sm:max-w-[278px]"
                    />
                  );
                })}
              </div>
            )}

            {/* CTA: Lihat Lebih Banyak */}
            {!loading && filteredItems.length > visibleCount && (
              <div className="pt-2 text-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + 6)}
                  className="px-8 py-3.5 rounded-none border border-neutral-4 bg-white text-[#00262B] text-xs font-bold hover:bg-neutral-50 transition inline-flex items-center gap-2 cursor-pointer"
                >
                  <span>Lihat Lebih Banyak</span>
                  <ChevronDown className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 3. Pick Up Guide Section sesuai components/Pickup guide.svg */}
      <PickupGuideSection className="pb-6" />
    </div>
  );
}
