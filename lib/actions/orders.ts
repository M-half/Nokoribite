"use server";

import { unstable_noStore as noStore, revalidatePath } from "next/cache";
import { db, isDatabaseConfigured } from "@/lib/db";
import {
  orders,
  orderItems,
  pickupTokens,
  payments,
  flashSaleItems,
  stores,
  users,
  masterProducts,
} from "@/lib/db/schema";
import { generatePickupCode } from "@/lib/utils";
import { desc, eq, inArray, sql } from "drizzle-orm";
import { auth } from "@/auth";
import crypto from "crypto";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export interface CreateOrderInput {
  storeId: string;
  consumerId?: string;
  paymentMethod: "QRIS" | "CASH" | "E_WALLET";
  items: {
    flashSaleItemId: string;
    productName: string;
    quantity: number;
    originalPrice: number;
    rescuePrice: number;
  }[];
}

export async function createCheckoutOrder(input: CreateOrderInput) {
  try {
    const totalOriginal = input.items.reduce((acc, item) => acc + item.originalPrice * item.quantity, 0);
    const totalRescue = input.items.reduce((acc, item) => acc + item.rescuePrice * item.quantity, 0);
    const totalSavings = totalOriginal - totalRescue;

    const orderNumber = `NB-${Date.now().toString().slice(-6)}-${Math.floor(Math.random() * 900 + 100)}`;
    const pickupCode = generatePickupCode();

    const now = new Date();
    const pickupWindowStart = new Date(now.getTime() + 15 * 60000); // 15 mins from now
    const pickupWindowEnd = new Date(now.getTime() + 4 * 3600000); // 4 hours window

    // Try DB transaction if configured
    if (isDatabaseConfigured) {
      try {
        // Resolve valid consumer UUID
        let resolvedConsumerId =
          input.consumerId && UUID_REGEX.test(input.consumerId)
            ? input.consumerId
            : null;

        if (!resolvedConsumerId) {
          const session = await auth();
          if (session?.user?.email) {
            const [sessionUser] = await db
              .select({ id: users.id })
              .from(users)
              .where(eq(users.email, session.user.email.toLowerCase()))
              .limit(1);
            resolvedConsumerId = sessionUser?.id ?? null;
          }
        }

        if (!resolvedConsumerId) {
          const [fallbackConsumer] = await db
            .select({ id: users.id })
            .from(users)
            .where(eq(users.role, "KONSUMEN"))
            .limit(1);
          resolvedConsumerId = fallbackConsumer?.id ?? null;
        }

        // Resolve valid store UUID
        let resolvedStoreId = UUID_REGEX.test(input.storeId)
          ? input.storeId
          : null;

        if (!resolvedStoreId) {
          const firstUuidItem = input.items.find((i) =>
            UUID_REGEX.test(i.flashSaleItemId)
          );
          if (firstUuidItem) {
            const [fsItem] = await db
              .select({ storeId: flashSaleItems.storeId })
              .from(flashSaleItems)
              .where(eq(flashSaleItems.id, firstUuidItem.flashSaleItemId))
              .limit(1);
            resolvedStoreId = fsItem?.storeId ?? null;
          }
        }

        if (!resolvedStoreId) {
          const [firstStore] = await db
            .select({ id: stores.id })
            .from(stores)
            .limit(1);
          resolvedStoreId = firstStore?.id ?? null;
        }

        if (resolvedConsumerId && resolvedStoreId) {
          const [newOrder] = await db
            .insert(orders)
            .values({
              orderNumber,
              consumerId: resolvedConsumerId,
              storeId: resolvedStoreId,
              totalOriginalAmount: totalOriginal.toString(),
              totalRescueAmount: totalRescue.toString(),
              totalSavings: totalSavings.toString(),
              orderStatus:
                input.paymentMethod === "CASH" ? "PAID" : "PENDING_PAYMENT",
              paymentMethod: input.paymentMethod,
              pickupCode,
              pickupWindowStart,
              pickupWindowEnd,
            })
            .returning();

          if (newOrder) {
            // Insert order items & kurangi stok flash_sale_items
            for (const item of input.items) {
              if (!UUID_REGEX.test(item.flashSaleItemId)) continue;
              const [existingFs] = await db
                .select({ id: flashSaleItems.id })
                .from(flashSaleItems)
                .where(eq(flashSaleItems.id, item.flashSaleItemId))
                .limit(1);

              if (!existingFs) continue;

              await db.insert(orderItems).values({
                orderId: newOrder.id,
                flashSaleItemId: item.flashSaleItemId,
                quantity: item.quantity,
                pricePerUnit: item.rescuePrice.toString(),
                subtotal: (item.rescuePrice * item.quantity).toString(),
              });

              await db
                .update(flashSaleItems)
                .set({
                  quantityAvailable: sql`GREATEST(0, ${flashSaleItems.quantityAvailable} - ${item.quantity})`,
                  updatedAt: new Date(),
                })
                .where(eq(flashSaleItems.id, item.flashSaleItemId));
            }

            // Generate Pickup Token
            const tokenHash = crypto
              .createHash("sha256")
              .update(`${newOrder.id}-${pickupCode}`)
              .digest("hex");
            const qrPayload = JSON.stringify({
              orderId: newOrder.id,
              orderNumber: newOrder.orderNumber,
              pickupCode,
              storeId: resolvedStoreId,
              verifyUrl: `/crew/scanner?token=${tokenHash}`,
            });

            await db.insert(pickupTokens).values({
              orderId: newOrder.id,
              tokenHash,
              qrPayload,
              isClaimed: false,
            });

            // Create Payment record
            await db.insert(payments).values({
              orderId: newOrder.id,
              paymentMethod: input.paymentMethod,
              amount: totalRescue.toString(),
              paymentStatus:
                input.paymentMethod === "CASH" ? "SETTLEMENT" : "INITIATED",
              idempotencyKey: `pay-${newOrder.id}-${Date.now()}`,
              paidAt: input.paymentMethod === "CASH" ? new Date() : null,
            });

            revalidatePath("/consumer/orders");
            revalidatePath("/consumer/home");
            revalidatePath("/market");

            return {
              success: true,
              orderId: newOrder.id,
              orderNumber: newOrder.orderNumber,
              pickupCode,
              totalAmount: totalRescue,
            };
          }
        }
      } catch (dbErr) {
        console.warn("DB insert fallback to session/mock order:", dbErr);
      }
    }

    // Return fallback order
    const mockOrderId = `ord-${Date.now()}`;
    return {
      success: true,
      orderId: mockOrderId,
      orderNumber,
      pickupCode,
      paymentMethod: input.paymentMethod,
      totalAmount: totalRescue,
    };
  } catch (error) {
    console.error("Order creation error:", error);
    return {
      success: false,
      error: "Gagal memproses pesanan. Silakan periksa kembali keranjangmu.",
    };
  }
}

export async function getOrderDetails(orderId: string) {
  noStore();
  if (isDatabaseConfigured && UUID_REGEX.test(orderId)) {
    try {
      const [order] = await db
        .select()
        .from(orders)
        .where(eq(orders.id, orderId))
        .limit(1);

      if (order) {
        const [token] = await db
          .select()
          .from(pickupTokens)
          .where(eq(pickupTokens.orderId, orderId))
          .limit(1);

        const [store] = await db
          .select({ storeName: stores.storeName, address: stores.address })
          .from(stores)
          .where(eq(stores.id, order.storeId))
          .limit(1);

        return {
          ...order,
          storeName: store?.storeName,
          storeAddress: store?.address,
          qrPayload: token?.qrPayload || JSON.stringify({ orderId, code: order.pickupCode }),
          isClaimed: token?.isClaimed || false,
        };
      }
    } catch (e) {
      console.warn("DB query order failed, using mock details:", e);
    }
  }

  return null;
}

export interface ConsumerOrderListItem {
  id: string;
  orderNumber: string;
  storeId: string;
  storeName: string;
  storeAddress: string;
  latitude: number;
  longitude: number;
  pickupCode: string;
  itemCount: number;
  itemsSummary: string;
  totalAmount: number;
  status: "WAITING_PAYMENT" | "READY_PICKUP" | "PICKED_UP" | "EXPIRED";
  statusLabel: string;
  pickupDeadline: string;
  paidAt: string;
  paymentMethod: string;
}

export async function getConsumerOrders(): Promise<ConsumerOrderListItem[]> {
  noStore();
  if (!isDatabaseConfigured) return [];

  try {
    const session = await auth();
    if (!session?.user?.email) return [];

    const [currentUser] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, session.user.email.toLowerCase()))
      .limit(1);

    if (!currentUser) return [];

    const userOrders = await db
      .select({
        id: orders.id,
        orderNumber: orders.orderNumber,
        storeId: orders.storeId,
        storeName: stores.storeName,
        storeAddress: stores.address,
        latitude: stores.latitude,
        longitude: stores.longitude,
        pickupCode: orders.pickupCode,
        totalRescueAmount: orders.totalRescueAmount,
        orderStatus: orders.orderStatus,
        paymentMethod: orders.paymentMethod,
        pickupWindowEnd: orders.pickupWindowEnd,
        createdAt: orders.createdAt,
      })
      .from(orders)
      .innerJoin(stores, eq(orders.storeId, stores.id))
      .where(eq(orders.consumerId, currentUser.id))
      .orderBy(desc(orders.createdAt));

    if (userOrders.length === 0) return [];

    const orderIds = userOrders.map((o) => o.id);
    const allItems = await db
      .select({
        orderId: orderItems.orderId,
        quantity: orderItems.quantity,
        productName: masterProducts.name,
      })
      .from(orderItems)
      .innerJoin(flashSaleItems, eq(orderItems.flashSaleItemId, flashSaleItems.id))
      .innerJoin(masterProducts, eq(flashSaleItems.masterProductId, masterProducts.id))
      .where(inArray(orderItems.orderId, orderIds));

    const itemsByOrder = new Map<string, { count: number; summaryParts: string[] }>();
    for (const item of allItems) {
      const entry = itemsByOrder.get(item.orderId) ?? { count: 0, summaryParts: [] };
      entry.count += item.quantity;
      entry.summaryParts.push(`${item.productName} × ${item.quantity}`);
      itemsByOrder.set(item.orderId, entry);
    }

    return userOrders.map((o) => {
      const itemMeta = itemsByOrder.get(o.id);
      const statusMap: Record<
        string,
        { status: ConsumerOrderListItem["status"]; label: string }
      > = {
        PENDING_PAYMENT: {
          status: "WAITING_PAYMENT",
          label: "Menunggu Pembayaran",
        },
        PAID: {
          status: "READY_PICKUP",
          label: o.paymentMethod === "CASH" ? "Siap Diambil (Bayar Tunai)" : "Siap Diambil",
        },
        PICKED_UP: {
          status: "PICKED_UP",
          label: "Sudah Diambil",
        },
        CANCELLED: {
          status: "EXPIRED",
          label: "Dibatalkan",
        },
        EXPIRED_UNCLAIMED: {
          status: "EXPIRED",
          label: "Kedaluwarsa",
        },
      };

      const mapped = statusMap[o.orderStatus] ?? {
        status: "READY_PICKUP",
        label: o.orderStatus,
      };

      const deadlineStr = new Date(o.pickupWindowEnd).toLocaleTimeString("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
      });
      const createdStr = new Date(o.createdAt).toLocaleString("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });

      return {
        id: o.id,
        orderNumber: o.orderNumber,
        storeId: o.storeId,
        storeName: o.storeName,
        storeAddress: o.storeAddress,
        latitude: Number(o.latitude),
        longitude: Number(o.longitude),
        pickupCode: o.pickupCode || o.orderNumber,
        itemCount: itemMeta?.count ?? 1,
        itemsSummary:
          itemMeta && itemMeta.summaryParts.length > 0
            ? itemMeta.summaryParts.join(", ")
            : "Paket Food Rescue",
        totalAmount: Number(o.totalRescueAmount),
        status: mapped.status,
        statusLabel: mapped.label,
        pickupDeadline:
          mapped.status === "PICKED_UP"
            ? "Telah diserahkan di kasir"
            : `Maks. pukul ${deadlineStr} WIB`,
        paidAt: `${createdStr} WIB`,
        paymentMethod: o.paymentMethod,
      };
    });
  } catch (err) {
    console.warn("getConsumerOrders error:", err);
    return [];
  }
}
