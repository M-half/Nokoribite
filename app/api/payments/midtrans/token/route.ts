import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { createCheckoutOrder } from "@/lib/actions/orders";
import {
  createMidtransSnapTransaction,
  getMidtransConfig,
  getMidtransTransactionStatus,
  mapMidtransStatus,
} from "@/lib/midtrans";
import { db } from "@/lib/db";
import { flashSaleItems, masterProducts, orderItems, orders, payments } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { orderId: resumeOrderId, storeId, items } = body as {
      orderId?: string;
      storeId?: string;
      items?: {
        flashSaleItemId: string;
        productName: string;
        quantity: number;
        originalPrice: number;
        rescuePrice: number;
      }[];
    };

    const session = await auth();
    const config = getMidtransConfig();
    const forwardedHost = req.headers.get("x-forwarded-host") || req.headers.get("host");
    const forwardedProto = req.headers.get("x-forwarded-proto") || "https";
    const requestOrigin =
      req.headers.get("origin") ||
      (forwardedHost ? `${forwardedProto}://${forwardedHost}` : null);
    const origin =
      requestOrigin ||
      req.nextUrl.origin ||
      process.env.NEXT_PUBLIC_APP_URL ||
      "http://localhost:3000";

    // Mode Lanjutkan Pembayaran untuk order PENDING_PAYMENT yang sudah ada
    if (resumeOrderId && UUID_REGEX.test(resumeOrderId)) {
      const [existingOrder] = await db
        .select()
        .from(orders)
        .where(eq(orders.id, resumeOrderId))
        .limit(1);

      if (!existingOrder) {
        return NextResponse.json(
          { success: false, error: "Pesanan tidak ditemukan" },
          { status: 404 }
        );
      }

      if (!config.isConfigured) {
        return NextResponse.json(
          {
            success: false,
            error: "MIDTRANS_SERVER_KEY belum dikonfigurasi di .env",
          },
          { status: 503 }
        );
      }

      // Cek dulu apakah di Midtrans sebenarnya sudah terbayar
      try {
        const statusData = await getMidtransTransactionStatus(
          existingOrder.orderNumber
        );
        const mapped = mapMidtransStatus(
          statusData.transaction_status,
          statusData.fraud_status
        );
        if (mapped.orderStatus === "PAID") {
          await db
            .update(orders)
            .set({ orderStatus: "PAID", updatedAt: new Date() })
            .where(eq(orders.id, existingOrder.id));
          await db
            .update(payments)
            .set({
              paymentStatus: "SETTLEMENT",
              paidAt: new Date(),
            })
            .where(eq(payments.orderId, existingOrder.id));

          return NextResponse.json({
            success: true,
            alreadyPaid: true,
            orderId: existingOrder.id,
            orderNumber: existingOrder.orderNumber,
          });
        }
      } catch {
        // Belum ada transaksi di Midtrans — lanjut buat Snap token baru
      }

      const dbItems = await db
        .select({
          flashSaleItemId: orderItems.flashSaleItemId,
          quantity: orderItems.quantity,
          pricePerUnit: orderItems.pricePerUnit,
          productName: masterProducts.name,
        })
        .from(orderItems)
        .innerJoin(flashSaleItems, eq(orderItems.flashSaleItemId, flashSaleItems.id))
        .innerJoin(masterProducts, eq(flashSaleItems.masterProductId, masterProducts.id))
        .where(eq(orderItems.orderId, existingOrder.id));

      const snapItems =
        dbItems.length > 0
          ? dbItems.map((it) => ({
              id: it.flashSaleItemId,
              name: it.productName,
              price: Math.round(Number(it.pricePerUnit)),
              quantity: it.quantity,
            }))
          : [
              {
                id: existingOrder.id,
                name: `Pesanan #${existingOrder.orderNumber}`,
                price: Math.round(Number(existingOrder.totalRescueAmount)),
                quantity: 1,
              },
            ];

      let targetOrderNumber = existingOrder.orderNumber;
      let snapResult;
      try {
        snapResult = await createMidtransSnapTransaction({
          orderNumber: targetOrderNumber,
          grossAmount: Math.round(Number(existingOrder.totalRescueAmount)),
          items: snapItems,
          customer: {
            firstName: session?.user?.name || "Konsumen Nokoribite",
            email: session?.user?.email || "konsumen@nokoribite.id",
            phone:
              (session?.user as { phoneNumber?: string } | undefined)?.phoneNumber ||
              "081234567890",
          },
          finishRedirectUrl: `${origin}/consumer/orders/${existingOrder.id}`,
        });
      } catch {
        // Jika order_id lama sudah pernah dipakai Snap dan expired/canceled, buat attempt baru
        targetOrderNumber = `${existingOrder.orderNumber}-R${Date.now().toString().slice(-3)}`;
        await db
          .update(orders)
          .set({ orderNumber: targetOrderNumber, updatedAt: new Date() })
          .where(eq(orders.id, existingOrder.id));
        await db
          .update(payments)
          .set({ paymentGatewayRef: targetOrderNumber })
          .where(eq(payments.orderId, existingOrder.id));

        snapResult = await createMidtransSnapTransaction({
          orderNumber: targetOrderNumber,
          grossAmount: Math.round(Number(existingOrder.totalRescueAmount)),
          items: snapItems,
          customer: {
            firstName: session?.user?.name || "Konsumen Nokoribite",
            email: session?.user?.email || "konsumen@nokoribite.id",
            phone:
              (session?.user as { phoneNumber?: string } | undefined)?.phoneNumber ||
              "081234567890",
          },
          finishRedirectUrl: `${origin}/consumer/orders/${existingOrder.id}`,
        });
      }

      return NextResponse.json({
        success: true,
        orderId: existingOrder.id,
        orderNumber: targetOrderNumber,
        snapToken: snapResult.token,
        redirectUrl: snapResult.redirect_url,
      });
    }

    if (!storeId || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { success: false, error: "Data keranjang tidak valid" },
        { status: 400 }
      );
    }

    const consumerId = session?.user?.id;

    // 1. Buat Order & Payment record terlebih dahulu di PostgreSQL (atau fallback)
    const orderResult = await createCheckoutOrder({
      storeId,
      consumerId,
      paymentMethod: "QRIS",
      items,
    });

    if (!orderResult.success || !orderResult.orderId || !orderResult.orderNumber) {
      return NextResponse.json(
        {
          success: false,
          error: orderResult.error || "Gagal membuat pesanan",
        },
        { status: 500 }
      );
    }

    if (!config.isConfigured) {
      return NextResponse.json({
        success: false,
        needsConfiguration: true,
        orderId: orderResult.orderId,
        orderNumber: orderResult.orderNumber,
        error:
          "MIDTRANS_SERVER_KEY belum diisi di .env. Pesanan tersimpan sebagai demo.",
      });
    }

    // 2. Request Snap Token ke Midtrans API
    const snapResult = await createMidtransSnapTransaction({
      orderNumber: orderResult.orderNumber,
      grossAmount: orderResult.totalAmount || 0,
      items: items.map((item) => ({
        id: item.flashSaleItemId,
        name: item.productName,
        price: item.rescuePrice,
        quantity: item.quantity,
      })),
      customer: {
        firstName: session?.user?.name || "Konsumen Nokoribite",
        email: session?.user?.email || "konsumen@nokoribite.id",
        phone:
          (session?.user as { phoneNumber?: string } | undefined)?.phoneNumber ||
          "081234567890",
      },
      finishRedirectUrl: `${origin}/consumer/orders/${orderResult.orderId}`,
    });

    // 3. Simpan referensi order_id Midtrans ke tabel payments
    try {
      await db
        .update(payments)
        .set({ paymentGatewayRef: orderResult.orderNumber })
        .where(eq(payments.orderId, orderResult.orderId));
    } catch {
      // Abaikan jika fallback mock orderId
    }

    return NextResponse.json({
      success: true,
      orderId: orderResult.orderId,
      orderNumber: orderResult.orderNumber,
      snapToken: snapResult.token,
      redirectUrl: snapResult.redirect_url,
    });
  } catch (error) {
    console.error("Midtrans token route error:", error);
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Terjadi kesalahan saat memproses pembayaran Midtrans",
      },
      { status: 500 }
    );
  }
}
