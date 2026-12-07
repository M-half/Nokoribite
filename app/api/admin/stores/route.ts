import { NextRequest, NextResponse } from "next/server";
import { asc, eq } from "drizzle-orm";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { flashSaleItems, orders, stores, users } from "@/lib/db/schema";
import { z } from "zod";

const ALLOWED_ROLES = new Set(["ADMIN_RITEL", "SUPER_ADMIN_PLATFORM"]);

const CreateBranchSchema = z.object({
  storeName: z.string().min(3, { message: "Nama gerai minimal 3 karakter" }),
  branchCode: z.string().min(2, { message: "Kode cabang minimal 2 karakter" }),
  address: z.string().min(5, { message: "Alamat gerai wajib diisi" }),
  h1CutoffTime: z
    .string()
    .regex(/^([01]\d|2[0-3]):([0-5]\d)$/, { message: "Format jam HH:MM" })
    .default("21:00"),
});

async function requireAdmin() {
  const session = await auth();
  if (!session?.user) {
    return {
      error: NextResponse.json(
        { success: false, error: "Silakan login terlebih dahulu" },
        { status: 401 }
      ),
    };
  }
  const role = (session.user as { role?: string }).role ?? "";
  if (!ALLOWED_ROLES.has(role)) {
    return {
      error: NextResponse.json(
        { success: false, error: "Akses ditolak: khusus Admin Ritel" },
        { status: 403 }
      ),
    };
  }

  let userId: string | null = null;
  if (session.user.email) {
    const [u] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, session.user.email.toLowerCase()))
      .limit(1);
    userId = u?.id ?? null;
  }

  return { role, userId };
}

export async function GET() {
  const authRes = await requireAdmin();
  if ("error" in authRes && authRes.error) return authRes.error;

  try {
    const storeRows = await db
      .select()
      .from(stores)
      .orderBy(asc(stores.storeName));

    const allListings = await db
      .select({
        storeId: flashSaleItems.storeId,
        quantityInitial: flashSaleItems.quantityInitial,
        quantityAvailable: flashSaleItems.quantityAvailable,
      })
      .from(flashSaleItems);

    const allOrders = await db
      .select({
        storeId: orders.storeId,
        paymentMethod: orders.paymentMethod,
        totalRescueAmount: orders.totalRescueAmount,
        orderStatus: orders.orderStatus,
      })
      .from(orders);

    const branches = storeRows.map((s) => {
      const storeListings = allListings.filter((l) => l.storeId === s.id);
      const storeOrders = allOrders.filter(
        (o) => o.storeId === s.id && o.orderStatus !== "CANCELLED"
      );

      const qrisRevenue = storeOrders
        .filter((o) => o.paymentMethod !== "CASH")
        .reduce((acc, o) => acc + Number(o.totalRescueAmount), 0);
      const cashRevenue = storeOrders
        .filter((o) => o.paymentMethod === "CASH")
        .reduce((acc, o) => acc + Number(o.totalRescueAmount), 0);

      const itemsSold = storeListings.reduce(
        (acc, l) => acc + Math.max(0, l.quantityInitial - l.quantityAvailable),
        0
      );

      return {
        id: s.id,
        name: s.storeName,
        code: s.branchCode,
        address: s.address,
        cutoff: s.h1CutoffTime.slice(0, 5),
        isActive: s.isActive,
        itemsToday: storeListings.length,
        qcPassedCount: storeListings.length > 0 ? 5 : 0,
        status: s.isActive ? "Operasional Aktif" : "Nonaktif",
        statusColor: s.isActive
          ? "text-emerald-800 bg-emerald-50 border border-emerald-200"
          : "text-slate-700 bg-slate-100 border border-slate-200",
        qrisRevenue,
        cashRevenue,
        wasteSavedKg: Number((itemsSold * 0.4).toFixed(1)),
      };
    });

    return NextResponse.json({ success: true, branches });
  } catch (error) {
    console.error("GET /api/admin/stores error:", error);
    return NextResponse.json(
      { success: false, error: "Gagal memuat daftar gerai" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const authRes = await requireAdmin();
  if ("error" in authRes && authRes.error) return authRes.error;

  try {
    const body = await req.json();
    const parsed = CreateBranchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: parsed.error.issues[0]?.message || "Data gerai tidak valid",
        },
        { status: 400 }
      );
    }

    const { storeName, branchCode, address, h1CutoffTime } = parsed.data;
    const normalizedCode = branchCode.trim().toUpperCase();

    const [dup] = await db
      .select({ id: stores.id })
      .from(stores)
      .where(eq(stores.branchCode, normalizedCode))
      .limit(1);

    if (dup) {
      return NextResponse.json(
        { success: false, error: "Kode cabang sudah terdaftar" },
        { status: 409 }
      );
    }

    const [created] = await db
      .insert(stores)
      .values({
        adminId: authRes.userId,
        storeName: storeName.trim(),
        branchCode: normalizedCode,
        address: address.trim(),
        latitude: "-6.20876340",
        longitude: "106.82298630",
        openingHour: "08:00:00",
        closingHour: "22:00:00",
        h1CutoffTime: `${h1CutoffTime}:00`,
        isActive: true,
      })
      .returning();

    return NextResponse.json({ success: true, store: created }, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/stores error:", error);
    return NextResponse.json(
      { success: false, error: "Gagal menambahkan gerai baru" },
      { status: 500 }
    );
  }
}
