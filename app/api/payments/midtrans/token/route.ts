import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { createCheckoutOrder } from "@/lib/actions/orders";
import {
  createMidtransSnapTransaction,
  getMidtransConfig,
} from "@/lib/midtrans";
import { db } from "@/lib/db";
import { payments } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { storeId, items } = body as {
      storeId: string;
      items: {
        flashSaleItemId: string;
        productName: string;
        quantity: number;
        originalPrice: number;
        rescuePrice: number;
      }[];
    };

    if (!storeId || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { success: false, error: "Data keranjang tidak valid" },
        { status: 400 }
      );
    }

    const session = await auth();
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

    const config = getMidtransConfig();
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

    const origin =
      process.env.NEXT_PUBLIC_APP_URL || req.nextUrl.origin || "http://localhost:3000";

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
