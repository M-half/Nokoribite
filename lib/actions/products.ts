"use server";

import { unstable_noStore as noStore } from "next/cache";
import { db, isDatabaseConfigured } from "@/lib/db";
import { flashSaleItems, masterProducts, categories, stores, reviews } from "@/lib/db/schema";
import { eq, desc, and, gte } from "drizzle-orm";

const DEFAULT_FOOD_IMAGE =
  "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=600";

function resolveProductPhotos(
  inspectionPhotoUrls?: string[] | null,
  masterImageUrl?: string | null
) {
  const uploaded = (inspectionPhotoUrls || []).filter(Boolean);
  const primaryImage = uploaded[0] || masterImageUrl || DEFAULT_FOOD_IMAGE;
  return {
    imageUrl: primaryImage,
    inspectionPhotoUrls: uploaded.length > 0 ? uploaded : [primaryImage],
  };
}

export interface FlashSaleItemDTO {
  id: string;
  storeId: string;
  storeName: string;
  storeAddress: string;
  storeLatitude?: number;
  storeLongitude?: number;
  h1CutoffTime: string;
  masterProductId: string;
  productName: string;
  categoryName: string;
  imageUrl: string;
  originalPrice: number;
  discountPercent: number;
  rescuePrice: number;
  quantityAvailable: number;
  officialExpiryDate: string;
  officialExpiryTimestamp: Date;
  organolepticCheckPassed: boolean;
  organolepticNotes?: string | null;
  storageConditions?: string | null;
  inspectionPhotoUrls: string[];
}

const MOCK_ITEMS: FlashSaleItemDTO[] = [
  {
    id: "f83a1c72-91e2-4b35-86a1-3e4b78901234",
    storeId: "s101-sudirman",
    storeName: "Nokoribite Bakery - Sudirman",
    storeAddress: "Jl. Jenderal Sudirman No. 45, Jakarta Pusat",
    storeLatitude: -6.2087634,
    storeLongitude: 106.8229863,
    h1CutoffTime: "21:00:00",
    masterProductId: "p101",
    productName: "Artisan Butter Croissant",
    categoryName: "Roti & Bakery",
    imageUrl: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=600&auto=format&fit=crop",
    originalPrice: 28000,
    discountPercent: 50,
    rescuePrice: 14000,
    quantityAvailable: 6,
    officialExpiryDate: "2026-11-29",
    officialExpiryTimestamp: new Date(Date.now() + 86400000),
    organolepticCheckPassed: true,
    organolepticNotes: "Tekstur renyah di luar, aroma mentega harum, segel utuh.",
    storageConditions: "Ambient Rak Khusus Bakery",
    inspectionPhotoUrls: [
      "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=600&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1586444248902-2f64eddc13df?w=600&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1549931319-a545dcf3bc73?w=600&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=600&auto=format&fit=crop",
    ],
  },
  {
    id: "f83a1c72-91e2-4b35-86a1-3e4b78901235",
    storeId: "s101-sudirman",
    storeName: "Nokoribite Bakery - Sudirman",
    storeAddress: "Jl. Jenderal Sudirman No. 45, Jakarta Pusat",
    storeLatitude: -6.2087634,
    storeLongitude: 106.8229863,
    h1CutoffTime: "21:00:00",
    masterProductId: "p102",
    productName: "Roti Gandum Utuh Soft Toast",
    categoryName: "Roti & Bakery",
    imageUrl: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&auto=format&fit=crop",
    originalPrice: 24000,
    discountPercent: 60,
    rescuePrice: 9600,
    quantityAvailable: 8,
    officialExpiryDate: "2026-11-29",
    officialExpiryTimestamp: new Date(Date.now() + 86400000),
    organolepticCheckPassed: true,
    organolepticNotes: "Roti lembut empuk, segel klip pabrik rapat.",
    storageConditions: "Ambient",
    inspectionPhotoUrls: [
      "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=600&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1586444248902-2f64eddc13df?w=600&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1549931319-a545dcf3bc73?w=600&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=600&auto=format&fit=crop",
    ],
  },
  {
    id: "f83a1c72-91e2-4b35-86a1-3e4b78901236",
    storeId: "s102-kemang",
    storeName: "Nokoribite Supermarket - Kemang",
    storeAddress: "Jl. Kemang Raya No. 12, Jakarta Selatan",
    storeLatitude: -6.2607187,
    storeLongitude: 106.8135375,
    h1CutoffTime: "21:00:00",
    masterProductId: "p103",
    productName: "Chicken Teriyaki Bento Box",
    categoryName: "Makanan Siap Santap",
    imageUrl: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop",
    originalPrice: 38000,
    discountPercent: 50,
    rescuePrice: 19000,
    quantityAvailable: 4,
    officialExpiryDate: "2026-11-29",
    officialExpiryTimestamp: new Date(Date.now() + 86400000),
    organolepticCheckPassed: true,
    organolepticNotes: "Suhu chiller 4°C terjaga, segel plastik utuh, kemasan higienis.",
    storageConditions: "Chiller 0-4°C",
    inspectionPhotoUrls: [
      "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1586444248902-2f64eddc13df?w=600&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1549931319-a545dcf3bc73?w=600&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=600&auto=format&fit=crop",
    ],
  },
];

export async function getFlashSaleCatalog(searchQuery?: string, categorySlug?: string): Promise<FlashSaleItemDTO[]> {
  noStore();
  if (!isDatabaseConfigured) {
    return [];
  }

  try {
    const results = await db
      .select({
        id: flashSaleItems.id,
        storeId: stores.id,
        storeName: stores.storeName,
        storeAddress: stores.address,
        storeLatitude: stores.latitude,
        storeLongitude: stores.longitude,
        h1CutoffTime: stores.h1CutoffTime,
        masterProductId: masterProducts.id,
        productName: masterProducts.name,
        categoryName: categories.name,
        categorySlug: categories.slug,
        imageUrl: masterProducts.imageUrl,
        originalPrice: flashSaleItems.originalPrice,
        discountPercent: flashSaleItems.discountPercent,
        rescuePrice: flashSaleItems.rescuePrice,
        quantityAvailable: flashSaleItems.quantityAvailable,
        officialExpiryDate: flashSaleItems.officialExpiryDate,
        officialExpiryTimestamp: flashSaleItems.officialExpiryTimestamp,
        organolepticCheckPassed: flashSaleItems.organolepticCheckPassed,
        organolepticNotes: flashSaleItems.organolepticNotes,
        storageConditions: flashSaleItems.storageConditions,
        inspectionPhotoUrls: flashSaleItems.inspectionPhotoUrls,
      })
      .from(flashSaleItems)
      .innerJoin(stores, eq(flashSaleItems.storeId, stores.id))
      .innerJoin(masterProducts, eq(flashSaleItems.masterProductId, masterProducts.id))
      .innerJoin(categories, eq(masterProducts.categoryId, categories.id))
      .where(
        and(
          eq(flashSaleItems.listingStatus, "LISTED_H1"),
          gte(flashSaleItems.quantityAvailable, 1)
        )
      )
      .orderBy(desc(flashSaleItems.createdAt));

    if (results && results.length > 0) {
      return results.map((r) => {
        const photos = resolveProductPhotos(r.inspectionPhotoUrls, r.imageUrl);
        return {
          ...r,
          storeLatitude: r.storeLatitude ? parseFloat(r.storeLatitude) : undefined,
          storeLongitude: r.storeLongitude ? parseFloat(r.storeLongitude) : undefined,
          imageUrl: photos.imageUrl,
          originalPrice: parseFloat(r.originalPrice),
          rescuePrice: parseFloat(r.rescuePrice),
          inspectionPhotoUrls: photos.inspectionPhotoUrls,
        };
      });
    }
    return [];
  } catch (error) {
    console.error("Failed query flashSaleCatalog:", error);
    return [];
  }
}

export async function getFlashSaleItemById(id: string): Promise<FlashSaleItemDTO | null> {
  noStore();
  if (!isDatabaseConfigured) {
    return null;
  }

  try {
    const results = await db
      .select({
        id: flashSaleItems.id,
        storeId: stores.id,
        storeName: stores.storeName,
        storeAddress: stores.address,
        storeLatitude: stores.latitude,
        storeLongitude: stores.longitude,
        h1CutoffTime: stores.h1CutoffTime,
        masterProductId: masterProducts.id,
        productName: masterProducts.name,
        categoryName: categories.name,
        imageUrl: masterProducts.imageUrl,
        originalPrice: flashSaleItems.originalPrice,
        discountPercent: flashSaleItems.discountPercent,
        rescuePrice: flashSaleItems.rescuePrice,
        quantityAvailable: flashSaleItems.quantityAvailable,
        officialExpiryDate: flashSaleItems.officialExpiryDate,
        officialExpiryTimestamp: flashSaleItems.officialExpiryTimestamp,
        organolepticCheckPassed: flashSaleItems.organolepticCheckPassed,
        organolepticNotes: flashSaleItems.organolepticNotes,
        storageConditions: flashSaleItems.storageConditions,
        inspectionPhotoUrls: flashSaleItems.inspectionPhotoUrls,
      })
      .from(flashSaleItems)
      .innerJoin(stores, eq(flashSaleItems.storeId, stores.id))
      .innerJoin(masterProducts, eq(flashSaleItems.masterProductId, masterProducts.id))
      .innerJoin(categories, eq(masterProducts.categoryId, categories.id))
      .where(eq(flashSaleItems.id, id))
      .limit(1);

    if (results.length > 0) {
      const r = results[0];
      const photos = resolveProductPhotos(r.inspectionPhotoUrls, r.imageUrl);
      return {
        ...r,
        storeLatitude: r.storeLatitude ? parseFloat(r.storeLatitude) : undefined,
        storeLongitude: r.storeLongitude ? parseFloat(r.storeLongitude) : undefined,
        imageUrl: photos.imageUrl,
        originalPrice: parseFloat(r.originalPrice),
        rescuePrice: parseFloat(r.rescuePrice),
        inspectionPhotoUrls: photos.inspectionPhotoUrls,
      };
    }
  } catch (e) {
    console.error("DB query failed for flashSaleItemById:", e);
  }

  return null;
}
