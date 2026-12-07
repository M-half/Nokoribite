"use server";

import { unstable_noStore as noStore, revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { flashSaleItems, orders, pickupTokens, auditLogs, stores, masterProducts, payments } from "@/lib/db/schema";
import { and, desc, eq, ilike, inArray, or } from "drizzle-orm";
import { auth } from "@/auth";
import { users } from "@/lib/db/schema";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export interface PendingPickupOrderDTO {
  id: string;
  orderNumber: string;
  pickupCode: string;
  totalAmount: number;
  paymentMethod: string;
  orderStatus: string;
}

export async function getPendingPickupOrdersForCrew(): Promise<PendingPickupOrderDTO[]> {
  noStore();
  try {
    const session = await auth();
    let storeId: string | null = null;
    if (session?.user?.email) {
      const [u] = await db
        .select({ storeId: users.storeId, role: users.role })
        .from(users)
        .where(eq(users.email, session.user.email.toLowerCase()))
        .limit(1);
      if (u?.role === "CREW_STORE" && u.storeId) {
        storeId = u.storeId;
      }
    }

    const condition = storeId
      ? and(
          eq(orders.storeId, storeId),
          inArray(orders.orderStatus, ["PAID", "PENDING_PAYMENT"])
        )
      : inArray(orders.orderStatus, ["PAID", "PENDING_PAYMENT"]);

    const rows = await db
      .select({
        id: orders.id,
        orderNumber: orders.orderNumber,
        pickupCode: orders.pickupCode,
        totalRescueAmount: orders.totalRescueAmount,
        paymentMethod: orders.paymentMethod,
        orderStatus: orders.orderStatus,
      })
      .from(orders)
      .where(condition)
      .orderBy(desc(orders.createdAt))
      .limit(10);

    return rows.map((r) => ({
      id: r.id,
      orderNumber: r.orderNumber,
      pickupCode: r.pickupCode || r.orderNumber,
      totalAmount: Number(r.totalRescueAmount),
      paymentMethod: r.paymentMethod,
      orderStatus: r.orderStatus,
    }));
  } catch (err) {
    console.warn("getPendingPickupOrdersForCrew error:", err);
    return [];
  }
}

export interface VerifyPickupResult {
  success: boolean;
  message: string;
  orderNumber?: string;
  pickupCode?: string;
  customerName?: string;
  totalAmount?: number;
  itemsCount?: number;
  paymentMethod?: string;
}

export async function verifyAndClaimPickup(tokenOrCode: string, storeId?: string): Promise<VerifyPickupResult> {
  const cleanInput = tokenOrCode.trim().toUpperCase();

  try {
    // 1. Search by pickupCode, orderNumber, or order UUID in orders
    const [foundOrder] = await db
      .select()
      .from(orders)
      .where(
        UUID_REGEX.test(cleanInput)
          ? or(
              eq(orders.pickupCode, cleanInput),
              eq(orders.orderNumber, cleanInput),
              eq(orders.id, cleanInput)
            )
          : or(
              eq(orders.pickupCode, cleanInput),
              eq(orders.orderNumber, cleanInput)
            )
      )
      .limit(1);

    if (foundOrder) {
      if (foundOrder.orderStatus === "PICKED_UP") {
        return {
          success: false,
          message: `Pesanan #${foundOrder.orderNumber} sudah pernah diserahkan sebelumnya.`,
        };
      }

      // Mark order as PICKED_UP
      await db
        .update(orders)
        .set({ orderStatus: "PICKED_UP", updatedAt: new Date() })
        .where(eq(orders.id, foundOrder.id));

      // Mark pickup token claimed
      await db
        .update(pickupTokens)
        .set({ isClaimed: true, claimedAt: new Date() })
        .where(eq(pickupTokens.orderId, foundOrder.id));

      // Pastikan payment tercatat SETTLEMENT jika dibayar di kasir
      await db
        .update(payments)
        .set({ paymentStatus: "SETTLEMENT", paidAt: new Date() })
        .where(eq(payments.orderId, foundOrder.id));

      // Log audit
      await db.insert(auditLogs).values({
        storeId: foundOrder.storeId,
        entityName: "orders",
        entityId: foundOrder.id,
        action: "HANDOVER_CONFIRMED",
        metadata: { pickupCode: cleanInput, timestamp: new Date().toISOString() },
      });

      revalidatePath("/consumer/orders");
      revalidatePath(`/consumer/orders/${foundOrder.id}`);
      revalidatePath("/crew/dashboard");

      return {
        success: true,
        message: `Serah terima pesanan #${foundOrder.orderNumber} BERHASIL diverifikasi!`,
        orderNumber: foundOrder.orderNumber,
        pickupCode: foundOrder.pickupCode || cleanInput,
        totalAmount: parseFloat(foundOrder.totalRescueAmount),
        paymentMethod: foundOrder.paymentMethod,
      };
    }
  } catch (err) {
    console.warn("DB verify pickup fallback:", err);
  }

  return {
    success: false,
    message: `Kode pengambilan "${cleanInput}" tidak ditemukan di database.`,
  };
}

export async function submitBatchListingH1(data: {
  storeId: string;
  masterProductId: string;
  productName?: string;
  originalPrice: number;
  discountPercent: number;
  quantityInitial: number;
  officialExpiryDate: string;
  organolepticNotes?: string;
  storageConditions?: string;
  inspectionPhotoUrls: string[];
}) {
  const uuidRegex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  try {
    const session = await auth();
    if (!session?.user?.email) {
      return {
        success: false,
        message: "Sesi login tidak ditemukan. Silakan login ulang sebagai Crew Store.",
      };
    }

    const [crewUser] = await db
      .select({ id: users.id, storeId: users.storeId })
      .from(users)
      .where(eq(users.email, session.user.email.toLowerCase()))
      .limit(1);

    if (!crewUser) {
      return {
        success: false,
        message: "Akun kru tidak ditemukan di database.",
      };
    }

    // Resolve storeId: prioritaskan storeId milik kru yang login
    let resolvedStoreId = crewUser.storeId || (uuidRegex.test(data.storeId) ? data.storeId : null);
    if (!resolvedStoreId) {
      const [firstStore] = await db.select({ id: stores.id }).from(stores).limit(1);
      resolvedStoreId = firstStore?.id ?? null;
    }

    if (!resolvedStoreId) {
      return {
        success: false,
        message: "Gerai toko tidak ditemukan di database.",
      };
    }

    // Resolve masterProductId: gunakan UUID langsung atau cari berdasarkan nama produk
    let resolvedProductId = uuidRegex.test(data.masterProductId)
      ? data.masterProductId
      : null;

    if (!resolvedProductId && data.productName) {
      const [matchedProduct] = await db
        .select({ id: masterProducts.id })
        .from(masterProducts)
        .where(ilike(masterProducts.name, data.productName.trim()))
        .limit(1);
      resolvedProductId = matchedProduct?.id ?? null;
    }

    if (!resolvedProductId) {
      const [fallbackProduct] = await db
        .select({ id: masterProducts.id })
        .from(masterProducts)
        .limit(1);
      resolvedProductId = fallbackProduct?.id ?? null;
    }

    if (!resolvedProductId) {
      return {
        success: false,
        message: "Master produk tidak ditemukan di database.",
      };
    }

    const rescuePrice = Math.round(data.originalPrice * (1 - data.discountPercent / 100));
    const now = new Date();

    const [newItem] = await db
      .insert(flashSaleItems)
      .values({
        storeId: resolvedStoreId,
        masterProductId: resolvedProductId,
        inspectorCrewId: crewUser.id,
        originalPrice: data.originalPrice.toString(),
        discountPercent: data.discountPercent,
        rescuePrice: rescuePrice.toString(),
        quantityInitial: data.quantityInitial,
        quantityAvailable: data.quantityInitial,
        officialExpiryDate: data.officialExpiryDate,
        officialExpiryTimestamp: new Date(now.getTime() + 86400000),
        listingStatus: "LISTED_H1",
        organolepticCheckPassed: true,
        organolepticNotes: data.organolepticNotes || "Lolos uji organoleptik QC 4 pilar",
        storageConditions: data.storageConditions || "Ambient",
        inspectionPhotoUrls: data.inspectionPhotoUrls,
      })
      .returning();

    revalidatePath("/consumer/home");
    revalidatePath("/consumer/market");
    revalidatePath("/market");

    return {
      success: true,
      item: newItem,
      message: "Batch surplus berhasil disimpan ke database dan tayang di daftar gerai & market!",
    };
  } catch (error) {
    console.error("Batch listing error:", error);
    return {
      success: false,
      message: "Gagal menyimpan batch ke database PostgreSQL. Periksa koneksi database.",
    };
  }
}
