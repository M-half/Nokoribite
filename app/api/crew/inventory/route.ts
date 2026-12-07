import { NextResponse } from "next/server";
import { asc, desc, eq } from "drizzle-orm";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { categories, flashSaleItems, masterProducts, orders, stores, users } from "@/lib/db/schema";

const ALLOWED_ROLES = new Set([
  "CREW_STORE",
  "ADMIN_RITEL",
  "SUPER_ADMIN_PLATFORM",
]);

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json(
      { success: false, error: "Silakan login terlebih dahulu" },
      { status: 401 }
    );
  }

  const role = (session.user as { role?: string }).role ?? "";
  if (!ALLOWED_ROLES.has(role)) {
    return NextResponse.json(
      { success: false, error: "Akses ditolak: khusus kru toko atau admin" },
      { status: 403 }
    );
  }

  try {
    const email = session.user.email?.toLowerCase();
    const [currentUser] = email
      ? await db
          .select({ id: users.id, storeId: users.storeId, role: users.role })
          .from(users)
          .where(eq(users.email, email))
          .limit(1)
      : [];

    let targetStore:
      | {
          id: string;
          storeName: string;
          branchCode: string;
          h1CutoffTime: string;
        }
      | undefined;

    if (currentUser?.storeId) {
      const [assignedStore] = await db
        .select({
          id: stores.id,
          storeName: stores.storeName,
          branchCode: stores.branchCode,
          h1CutoffTime: stores.h1CutoffTime,
        })
        .from(stores)
        .where(eq(stores.id, currentUser.storeId))
        .limit(1);
      targetStore = assignedStore;
    }

    if (!targetStore && currentUser?.id) {
      const [managedStore] = await db
        .select({
          id: stores.id,
          storeName: stores.storeName,
          branchCode: stores.branchCode,
          h1CutoffTime: stores.h1CutoffTime,
        })
        .from(stores)
        .where(eq(stores.adminId, currentUser.id))
        .limit(1);
      targetStore = managedStore;
    }

    if (!targetStore) {
      const [firstStore] = await db
        .select({
          id: stores.id,
          storeName: stores.storeName,
          branchCode: stores.branchCode,
          h1CutoffTime: stores.h1CutoffTime,
        })
        .from(stores)
        .limit(1);
      targetStore = firstStore;
    }

    if (!targetStore) {
      return NextResponse.json({
        success: true,
        store: null,
        summary: {
          totalProducts: 0,
          totalInitial: 0,
          totalAvailable: 0,
          totalSold: 0,
          pickedUpOrdersCount: 0,
          pendingPickupCount: 0,
        },
        items: [],
      });
    }

    const rawItems = await db
      .select({
        id: flashSaleItems.id,
        productName: masterProducts.name,
        barcodeSku: masterProducts.barcodeSku,
        originalPrice: flashSaleItems.originalPrice,
        discountPercent: flashSaleItems.discountPercent,
        rescuePrice: flashSaleItems.rescuePrice,
        quantityInitial: flashSaleItems.quantityInitial,
        quantityAvailable: flashSaleItems.quantityAvailable,
        listingStatus: flashSaleItems.listingStatus,
        createdAt: flashSaleItems.createdAt,
      })
      .from(flashSaleItems)
      .innerJoin(masterProducts, eq(flashSaleItems.masterProductId, masterProducts.id))
      .where(eq(flashSaleItems.storeId, targetStore.id))
      .orderBy(desc(flashSaleItems.createdAt));

    const items = rawItems.map((item) => {
      const soldCount = Math.max(0, item.quantityInitial - item.quantityAvailable);
      return {
        id: item.id,
        productName: item.productName,
        barcodeSku: item.barcodeSku,
        originalPrice: Number(item.originalPrice),
        discountPercent: item.discountPercent,
        rescuePrice: Number(item.rescuePrice),
        quantityInitial: item.quantityInitial,
        quantityAvailable: item.quantityAvailable,
        soldCount,
        listingStatus: item.listingStatus,
      };
    });

    const storeOrders = await db
      .select({ orderStatus: orders.orderStatus })
      .from(orders)
      .where(eq(orders.storeId, targetStore.id));

    const pickedUpOrdersCount = storeOrders.filter(
      (o) => o.orderStatus === "PICKED_UP"
    ).length;
    const pendingPickupCount = storeOrders.filter(
      (o) => o.orderStatus === "PAID" || o.orderStatus === "PENDING_PAYMENT"
    ).length;

    const summary = items.reduce(
      (acc, item) => {
        acc.totalInitial += item.quantityInitial;
        acc.totalAvailable += item.quantityAvailable;
        acc.totalSold += item.soldCount;
        return acc;
      },
      {
        totalProducts: items.length,
        totalInitial: 0,
        totalAvailable: 0,
        totalSold: 0,
        pickedUpOrdersCount,
        pendingPickupCount,
      }
    );

    const catalogProducts = await db
      .select({
        id: masterProducts.id,
        name: masterProducts.name,
        barcodeSku: masterProducts.barcodeSku,
        standardPrice: masterProducts.standardPrice,
        categorySlug: categories.slug,
      })
      .from(masterProducts)
      .leftJoin(categories, eq(masterProducts.categoryId, categories.id))
      .orderBy(asc(masterProducts.name));

    return NextResponse.json({
      success: true,
      store: targetStore,
      summary,
      items,
      masterProducts: catalogProducts.map((p) => ({
        ...p,
        standardPrice: Number(p.standardPrice),
      })),
    });
  } catch (error) {
    console.error("GET /api/crew/inventory error:", error);
    return NextResponse.json(
      { success: false, error: "Gagal memuat stok produk gerai" },
      { status: 500 }
    );
  }
}
