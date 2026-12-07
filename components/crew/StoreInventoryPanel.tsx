"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Package,
  RefreshCw,
  Loader2,
  AlertCircle,
  Store,
  Pencil,
  Trash2,
  Check,
  X,
} from "lucide-react";
import { formatRupiah } from "@/lib/utils";

export interface CrewStoreInfo {
  id: string;
  storeName: string;
  branchCode: string;
  h1CutoffTime: string;
}

export interface CrewInventorySummary {
  totalProducts: number;
  totalInitial: number;
  totalAvailable: number;
  totalSold: number;
  pickedUpOrdersCount: number;
  pendingPickupCount: number;
}

export interface CrewMasterProductOption {
  id: string;
  name: string;
  barcodeSku: string | null;
  standardPrice: number;
  categorySlug: string | null;
}

interface CrewInventoryItem {
  id: string;
  productName: string;
  barcodeSku: string | null;
  originalPrice: number;
  discountPercent: number;
  rescuePrice: number;
  quantityInitial: number;
  quantityAvailable: number;
  soldCount: number;
  listingStatus: string;
}

interface StoreInventoryPanelProps {
  refreshKey?: number;
  onStoreResolved?: (store: CrewStoreInfo | null) => void;
  onInventoryLoaded?: (payload: {
    store: CrewStoreInfo | null;
    summary: CrewInventorySummary;
    masterProducts: CrewMasterProductOption[];
  }) => void;
}

export function StoreInventoryPanel({
  refreshKey = 0,
  onStoreResolved,
  onInventoryLoaded,
}: StoreInventoryPanelProps) {
  const [store, setStore] = useState<CrewStoreInfo | null>(null);
  const [summary, setSummary] = useState<CrewInventorySummary>({
    totalProducts: 0,
    totalInitial: 0,
    totalAvailable: 0,
    totalSold: 0,
    pickedUpOrdersCount: 0,
    pendingPickupCount: 0,
  });
  const [items, setItems] = useState<CrewInventoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editQty, setEditQty] = useState("0");
  const [editDiscount, setEditDiscount] = useState(50);
  const [editStatus, setEditStatus] = useState<
    "LISTED_H1" | "EXPIRED_DELISTED" | "SOLD_OUT"
  >("LISTED_H1");
  const [savingId, setSavingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchInventory = useCallback(async () => {
    const res = await fetch("/api/crew/inventory");
    const contentType = res.headers.get("content-type") || "";
    if (!contentType.includes("application/json")) {
      throw new Error("Gagal memuat data inventaris gerai.");
    }
    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.error || "Gagal memuat data inventaris gerai.");
    }
    return data as {
      store: CrewStoreInfo | null;
      summary: CrewInventorySummary;
      items: CrewInventoryItem[];
      masterProducts?: CrewMasterProductOption[];
    };
  }, []);

  const applyPayload = useCallback(
    (data: {
      store: CrewStoreInfo | null;
      summary: CrewInventorySummary;
      items: CrewInventoryItem[];
      masterProducts?: CrewMasterProductOption[];
    }) => {
      setStore(data.store);
      setSummary(data.summary);
      setItems(data.items || []);
      onStoreResolved?.(data.store);
      onInventoryLoaded?.({
        store: data.store,
        summary: data.summary,
        masterProducts: data.masterProducts || [],
      });
    },
    [onStoreResolved, onInventoryLoaded]
  );

  useEffect(() => {
    let cancelled = false;
    fetchInventory()
      .then((data) => {
        if (!cancelled) applyPayload(data);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setErrorMsg(
            err instanceof Error ? err.message : "Gagal memuat stok gerai."
          );
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [fetchInventory, refreshKey, applyPayload]);

  const handleManualRefresh = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const data = await fetchInventory();
      applyPayload(data);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Gagal memuat stok gerai."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const startEdit = (item: CrewInventoryItem) => {
    setErrorMsg(null);
    setEditingId(item.id);
    setEditQty(String(item.quantityAvailable));
    setEditDiscount(item.discountPercent);
    setEditStatus(
      item.listingStatus === "EXPIRED_DELISTED" ||
        item.listingStatus === "SOLD_OUT"
        ? item.listingStatus
        : "LISTED_H1"
    );
  };

  const handleSaveEdit = async (itemId: string) => {
    setErrorMsg(null);
    setSavingId(itemId);
    try {
      const qty = Math.max(0, parseInt(editQty, 10) || 0);
      const res = await fetch(`/api/crew/inventory/${itemId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          quantityAvailable: qty,
          discountPercent: editDiscount,
          listingStatus: editStatus,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setErrorMsg(data.error || "Gagal memperbarui produk.");
        return;
      }
      setEditingId(null);
      await handleManualRefresh();
    } catch {
      setErrorMsg("Terjadi kesalahan saat menyimpan perubahan.");
    } finally {
      setSavingId(null);
    }
  };

  const handleDelete = async (item: CrewInventoryItem) => {
    const confirmed = window.confirm(
      `Hapus listing "${item.productName}" dari gerai ini?`
    );
    if (!confirmed) return;

    setErrorMsg(null);
    setDeletingId(item.id);
    try {
      const res = await fetch(`/api/crew/inventory/${item.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setErrorMsg(data.error || "Gagal menghapus listing produk.");
        return;
      }
      await handleManualRefresh();
    } catch {
      setErrorMsg("Terjadi kesalahan saat menghapus listing.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="bg-white rounded-none p-5 border border-neutral-4 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-[#00262B] font-extrabold text-sm">
            <Package className="w-5 h-5 text-emerald-700 shrink-0" />
            <span>Produk &amp; Penjualan Gerai Anda (CRUD)</span>
          </div>
          {store && (
            <div className="text-[11px] text-[#546E71] flex items-center gap-1 mt-0.5 truncate">
              <Store className="w-3 h-3 shrink-0" />
              <span className="truncate">
                {store.storeName} (#{store.branchCode})
              </span>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={handleManualRefresh}
          disabled={isLoading}
          title="Muat ulang stok gerai"
          className="p-1.5 bg-slate-50 border border-slate-200 text-[#546E71] hover:text-[#00262B] transition cursor-pointer shrink-0"
        >
          <RefreshCw
            className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`}
          />
        </button>
      </div>

      {/* Ringkasan Angka Real-Time Gerai */}
      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="p-2.5 bg-slate-50 border border-slate-200">
          <div className="text-lg font-black text-[#00262B]">
            {summary.totalProducts}
          </div>
          <div className="text-[10px] text-[#546E71]">Produk Dijual</div>
        </div>
        <div className="p-2.5 bg-emerald-50 border border-emerald-200">
          <div className="text-lg font-black text-emerald-800">
            {summary.totalAvailable}
          </div>
          <div className="text-[10px] text-emerald-700">Sisa Stok (Porsi)</div>
        </div>
        <div className="p-2.5 bg-amber-50 border border-amber-200">
          <div className="text-lg font-black text-amber-800">
            {summary.totalSold}
          </div>
          <div className="text-[10px] text-amber-800">Sudah Terbeli</div>
        </div>
      </div>

      {errorMsg && (
        <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {isLoading ? (
        <div className="py-6 flex items-center justify-center text-xs text-[#546E71] gap-2">
          <Loader2 className="w-4 h-4 animate-spin" />
          Memuat daftar produk gerai...
        </div>
      ) : items.length === 0 ? (
        <div className="py-6 text-center text-xs text-[#546E71] border border-dashed border-slate-200">
          Belum ada produk yang di-listing di gerai ini.
        </div>
      ) : (
        <div className="space-y-2 max-h-80 overflow-y-auto pr-0.5">
          {items.map((item) => {
            const isEditing = editingId === item.id;
            return (
              <div
                key={item.id}
                className="p-3 bg-slate-50 border border-slate-200 text-xs space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-bold text-[#00262B] truncate">
                      {item.productName}
                    </div>
                    <div className="text-[11px] text-[#546E71]">
                      {formatRupiah(item.rescuePrice)} (-{item.discountPercent}%)
                      {item.barcodeSku ? ` • SKU ${item.barcodeSku}` : ""}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 border ${
                        item.quantityAvailable > 0 &&
                        item.listingStatus === "LISTED_H1"
                          ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                          : "bg-slate-200 text-slate-700 border-slate-300"
                      }`}
                    >
                      {item.quantityAvailable === 0
                        ? "HABIS"
                        : item.listingStatus}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        isEditing ? setEditingId(null) : startEdit(item)
                      }
                      title="Edit stok / diskon / status"
                      className="p-1 bg-white border border-slate-200 text-[#00262B] hover:bg-[#ABFFAE]/40 cursor-pointer"
                    >
                      {isEditing ? (
                        <X className="w-3.5 h-3.5" />
                      ) : (
                        <Pencil className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item)}
                      disabled={deletingId === item.id}
                      title="Hapus listing"
                      className="p-1 bg-white border border-slate-200 text-rose-700 hover:bg-rose-50 disabled:opacity-50 cursor-pointer"
                    >
                      {deletingId === item.id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                {isEditing ? (
                  <div className="pt-2 border-t border-slate-200 grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-[10px] text-[#546E71] font-semibold mb-0.5">
                        Sisa Stok
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={500}
                        value={editQty}
                        onChange={(e) => setEditQty(e.target.value)}
                        className="w-full px-2 py-1 bg-white border border-slate-300 text-xs font-bold text-[#00262B]"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-[#546E71] font-semibold mb-0.5">
                        Diskon %
                      </label>
                      <select
                        value={editDiscount}
                        onChange={(e) =>
                          setEditDiscount(parseInt(e.target.value, 10))
                        }
                        className="w-full px-2 py-1 bg-white border border-slate-300 text-xs font-bold text-[#00262B]"
                      >
                        <option value={50}>50%</option>
                        <option value={60}>60%</option>
                        <option value={70}>70%</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] text-[#546E71] font-semibold mb-0.5">
                        Status
                      </label>
                      <select
                        value={editStatus}
                        onChange={(e) =>
                          setEditStatus(
                            e.target.value as
                              | "LISTED_H1"
                              | "EXPIRED_DELISTED"
                              | "SOLD_OUT"
                          )
                        }
                        className="w-full px-2 py-1 bg-white border border-slate-300 text-xs font-bold text-[#00262B]"
                      >
                        <option value="LISTED_H1">LISTED_H1</option>
                        <option value="EXPIRED_DELISTED">EXPIRED_DELISTED</option>
                        <option value="SOLD_OUT">SOLD_OUT</option>
                      </select>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleSaveEdit(item.id)}
                      disabled={savingId === item.id}
                      className="col-span-3 py-1.5 bg-[#00262B] text-[#ABFFAE] font-bold text-[11px] flex items-center justify-center gap-1 cursor-pointer"
                    >
                      {savingId === item.id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Check className="w-3.5 h-3.5" />
                      )}
                      <span>Simpan Perubahan</span>
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-3 gap-2 pt-1 border-t border-slate-200/80 text-[11px]">
                    <div>
                      <span className="text-[#546E71]">Stok Awal: </span>
                      <span className="font-bold text-[#00262B]">
                        {item.quantityInitial}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#546E71]">Sisa: </span>
                      <span className="font-bold text-emerald-700">
                        {item.quantityAvailable}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#546E71]">Terbeli: </span>
                      <span className="font-bold text-amber-700">
                        {item.soldCount}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
