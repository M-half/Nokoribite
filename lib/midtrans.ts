import crypto from "crypto";

export interface MidtransConfig {
  isProduction: boolean;
  serverKey: string;
  clientKey: string;
  snapBaseUrl: string;
  apiBaseUrl: string;
  isConfigured: boolean;
}

export function getMidtransConfig(): MidtransConfig {
  const isProduction = process.env.MIDTRANS_IS_PRODUCTION === "true";
  const serverKey = process.env.MIDTRANS_SERVER_KEY || "";
  const clientKey =
    process.env.MIDTRANS_CLIENT_KEY ||
    process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY ||
    "";

  return {
    isProduction,
    serverKey,
    clientKey,
    snapBaseUrl: isProduction
      ? "https://app.midtrans.com"
      : "https://app.sandbox.midtrans.com",
    apiBaseUrl: isProduction
      ? "https://api.midtrans.com"
      : "https://api.sandbox.midtrans.com",
    isConfigured: serverKey.trim().length > 0,
  };
}

function getAuthHeader(serverKey: string): string {
  return `Basic ${Buffer.from(`${serverKey}:`).toString("base64")}`;
}

export interface SnapItemDetail {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

export interface CreateSnapTransactionInput {
  orderNumber: string;
  grossAmount: number;
  items: SnapItemDetail[];
  customer?: {
    firstName?: string;
    email?: string;
    phone?: string;
  };
  finishRedirectUrl?: string;
}

export interface CreateSnapTransactionResult {
  token: string;
  redirect_url: string;
}

export async function createMidtransSnapTransaction(
  input: CreateSnapTransactionInput
): Promise<CreateSnapTransactionResult> {
  const config = getMidtransConfig();
  if (!config.isConfigured) {
    throw new Error("MIDTRANS_SERVER_KEY belum dikonfigurasi di .env");
  }

  const payload = {
    transaction_details: {
      order_id: input.orderNumber,
      gross_amount: Math.round(input.grossAmount),
    },
    item_details: input.items.map((item) => ({
      id: item.id.slice(0, 50),
      name: item.name.slice(0, 50),
      price: Math.round(item.price),
      quantity: item.quantity,
    })),
    customer_details: {
      first_name: input.customer?.firstName || "Konsumen Nokoribite",
      email: input.customer?.email || "konsumen@nokoribite.id",
      phone: input.customer?.phone || "081234567890",
    },
    callbacks: input.finishRedirectUrl
      ? {
          finish: input.finishRedirectUrl,
        }
      : undefined,
  };

  const response = await fetch(`${config.snapBaseUrl}/snap/v1/transactions`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      Authorization: getAuthHeader(config.serverKey),
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json();
  if (!response.ok || !data.token) {
    const errorDetail =
      Array.isArray(data.error_messages) && data.error_messages.length > 0
        ? data.error_messages.join(", ")
        : data.status_message || "Gagal membuat transaksi Midtrans Snap";
    throw new Error(errorDetail);
  }

  return {
    token: data.token,
    redirect_url: data.redirect_url,
  };
}

export async function getMidtransTransactionStatus(orderNumber: string) {
  const config = getMidtransConfig();
  if (!config.isConfigured) {
    throw new Error("MIDTRANS_SERVER_KEY belum dikonfigurasi di .env");
  }

  const response = await fetch(
    `${config.apiBaseUrl}/v2/${encodeURIComponent(orderNumber)}/status`,
    {
      method: "GET",
      headers: {
        Accept: "application/json",
        Authorization: getAuthHeader(config.serverKey),
      },
    }
  );

  if (!response.ok) {
    throw new Error("Gagal mengambil status transaksi dari Midtrans");
  }

  return response.json();
}

export function verifyMidtransSignature(params: {
  orderId: string;
  statusCode: string;
  grossAmount: string;
  signatureKey: string;
}): boolean {
  const { serverKey } = getMidtransConfig();
  if (!serverKey) return false;

  const raw = `${params.orderId}${params.statusCode}${params.grossAmount}${serverKey}`;
  const expected = crypto.createHash("sha512").update(raw).digest("hex");
  return expected === params.signatureKey;
}

export function mapMidtransStatus(
  transactionStatus: string,
  fraudStatus?: string
): {
  orderStatus: "PENDING_PAYMENT" | "PAID" | "CANCELLED";
  paymentStatus: "INITIATED" | "SETTLEMENT" | "EXPIRED" | "FAILED";
} {
  if (transactionStatus === "capture") {
    if (fraudStatus === "challenge") {
      return { orderStatus: "PENDING_PAYMENT", paymentStatus: "INITIATED" };
    }
    return { orderStatus: "PAID", paymentStatus: "SETTLEMENT" };
  }

  if (transactionStatus === "settlement") {
    return { orderStatus: "PAID", paymentStatus: "SETTLEMENT" };
  }

  if (transactionStatus === "pending") {
    return { orderStatus: "PENDING_PAYMENT", paymentStatus: "INITIATED" };
  }

  if (transactionStatus === "expire") {
    return { orderStatus: "CANCELLED", paymentStatus: "EXPIRED" };
  }

  if (transactionStatus === "cancel" || transactionStatus === "deny") {
    return { orderStatus: "CANCELLED", paymentStatus: "FAILED" };
  }

  return { orderStatus: "PENDING_PAYMENT", paymentStatus: "INITIATED" };
}
