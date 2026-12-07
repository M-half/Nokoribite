"use server";

import { db, isDatabaseConfigured } from "@/lib/db";
import { orders, orderItems, pickupTokens, payments, flashSaleItems } from "@/lib/db/schema";
import { generatePickupCode } from "@/lib/utils";
import { eq, desc } from "drizzle-orm";
import crypto from "crypto";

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
      const [newOrder] = await db
        .insert(orders)
        .values({
          orderNumber,
          consumerId: input.consumerId || "00000000-0000-0000-0000-000000000001",
          storeId: input.storeId,
          totalOriginalAmount: totalOriginal.toString(),
          totalRescueAmount: totalRescue.toString(),
          totalSavings: totalSavings.toString(),
          orderStatus: input.paymentMethod === "CASH" ? "PAID" : "PENDING_PAYMENT",
          paymentMethod: input.paymentMethod,
          pickupCode,
          pickupWindowStart,
          pickupWindowEnd,
        })
        .returning();

      if (newOrder) {
        // Insert order items
        for (const item of input.items) {
          await db.insert(orderItems).values({
            orderId: newOrder.id,
            flashSaleItemId: item.flashSaleItemId,
            quantity: item.quantity,
            pricePerUnit: item.rescuePrice.toString(),
            subtotal: (item.rescuePrice * item.quantity).toString(),
          });
        }

        // Generate Pickup Token
        const tokenHash = crypto.createHash("sha256").update(`${newOrder.id}-${pickupCode}`).digest("hex");
        const qrPayload = JSON.stringify({
          orderId: newOrder.id,
          orderNumber: newOrder.orderNumber,
          pickupCode,
          storeId: input.storeId,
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
          paymentStatus: input.paymentMethod === "CASH" ? "SETTLEMENT" : "INITIATED",
          idempotencyKey: `pay-${newOrder.id}-${Date.now()}`,
          paidAt: input.paymentMethod === "CASH" ? new Date() : null,
        });

        return {
          success: true,
          orderId: newOrder.id,
          orderNumber: newOrder.orderNumber,
          pickupCode,
          totalAmount: totalRescue,
        };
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
  if (isDatabaseConfigured) {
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

        return {
          ...order,
          qrPayload: token?.qrPayload || JSON.stringify({ orderId, code: order.pickupCode }),
          isClaimed: token?.isClaimed || false,
        };
      }
    } catch (e) {
      console.warn("DB query order failed, using mock details:", e);
    }
  }

  // Fallback mock detail
  return {
    id: orderId,
    orderNumber: `NB-${orderId.slice(-6).toUpperCase()}`,
    storeId: "s101-sudirman",
    totalOriginalAmount: "56000.00",
    totalRescueAmount: "28000.00",
    totalSavings: "28000.00",
    orderStatus: "PAID",
    paymentMethod: "QRIS",
    pickupCode: "NB-8821",
    pickupWindowStart: new Date(),
    pickupWindowEnd: new Date(Date.now() + 4 * 3600000),
    qrPayload: JSON.stringify({
      orderId,
      pickupCode: "NB-8821",
      platform: "Nokoribite",
    }),
    isClaimed: false,
  };
}
