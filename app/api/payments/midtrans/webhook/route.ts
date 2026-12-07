import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { orders, payments } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import {
  mapMidtransStatus,
  verifyMidtransSignature,
} from "@/lib/midtrans";

export async function POST(req: NextRequest) {
  try {
    const payload = await req.json();
    const {
      order_id,
      status_code,
      gross_amount,
      signature_key,
      transaction_status,
      fraud_status,
      payment_type,
      transaction_id,
    } = payload as {
      order_id: string;
      status_code: string;
      gross_amount: string;
      signature_key: string;
      transaction_status: string;
      fraud_status?: string;
      payment_type?: string;
      transaction_id?: string;
    };

    if (!order_id || !status_code || !gross_amount || !signature_key) {
      return NextResponse.json(
        { error: "Payload webhook Midtrans tidak lengkap" },
        { status: 400 }
      );
    }

    const isValid = verifyMidtransSignature({
      orderId: order_id,
      statusCode: status_code,
      grossAmount: gross_amount,
      signatureKey: signature_key,
    });

    if (!isValid) {
      return NextResponse.json(
        { error: "Signature key tidak valid" },
        { status: 403 }
      );
    }

    const { orderStatus, paymentStatus } = mapMidtransStatus(
      transaction_status,
      fraud_status
    );

    const [order] = await db
      .select()
      .from(orders)
      .where(eq(orders.orderNumber, order_id))
      .limit(1);

    if (!order) {
      return NextResponse.json(
        { error: "Order tidak ditemukan" },
        { status: 404 }
      );
    }

    await db
      .update(orders)
      .set({
        orderStatus,
        paymentMethod: payment_type?.toUpperCase() || order.paymentMethod,
        updatedAt: new Date(),
      })
      .where(eq(orders.id, order.id));

    await db
      .update(payments)
      .set({
        paymentStatus,
        paymentMethod: payment_type?.toUpperCase() || "MIDTRANS",
        paymentGatewayRef: transaction_id || order_id,
        paidAt: paymentStatus === "SETTLEMENT" ? new Date() : null,
      })
      .where(eq(payments.orderId, order.id));

    return NextResponse.json({ received: true, orderStatus, paymentStatus });
  } catch (error) {
    console.error("Midtrans webhook error:", error);
    return NextResponse.json(
      { error: "Gagal memproses webhook Midtrans" },
      { status: 500 }
    );
  }
}
