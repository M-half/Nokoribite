import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { orders, payments } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import {
  getMidtransTransactionStatus,
  mapMidtransStatus,
} from "@/lib/midtrans";

export async function POST(req: NextRequest) {
  try {
    const { orderId, orderNumber } = (await req.json()) as {
      orderId: string;
      orderNumber: string;
    };

    if (!orderId || !orderNumber) {
      return NextResponse.json(
        { success: false, error: "orderId dan orderNumber wajib diisi" },
        { status: 400 }
      );
    }

    const statusData = await getMidtransTransactionStatus(orderNumber);
    const { orderStatus, paymentStatus } = mapMidtransStatus(
      statusData.transaction_status,
      statusData.fraud_status
    );

    try {
      await db
        .update(orders)
        .set({
          orderStatus,
          paymentMethod:
            statusData.payment_type?.toUpperCase() || "MIDTRANS",
          updatedAt: new Date(),
        })
        .where(eq(orders.id, orderId));

      await db
        .update(payments)
        .set({
          paymentStatus,
          paymentMethod:
            statusData.payment_type?.toUpperCase() || "MIDTRANS",
          paymentGatewayRef: statusData.transaction_id || orderNumber,
          paidAt: paymentStatus === "SETTLEMENT" ? new Date() : null,
        })
        .where(eq(payments.orderId, orderId));
    } catch {
      // Abaikan jika order menggunakan mode fallback
    }

    return NextResponse.json({
      success: true,
      orderStatus,
      paymentStatus,
      transactionStatus: statusData.transaction_status,
    });
  } catch (error) {
    console.error("Midtrans verify error:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Gagal memverifikasi status pembayaran Midtrans",
      },
      { status: 500 }
    );
  }
}
