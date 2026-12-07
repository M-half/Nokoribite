import { NextRequest, NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { flashSaleItems, users } from "@/lib/db/schema";
import { z } from "zod";

const ALLOWED_ROLES = new Set([
  "CREW_STORE",
  "ADMIN_RITEL",
  "SUPER_ADMIN_PLATFORM",
]);

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const UpdateInventoryItemSchema = z.object({
  quantityAvailable: z.number().int().min(0).max(500),
  discountPercent: z.number().int().min(40).max(80),
  listingStatus: z.enum(["LISTED_H1", "EXPIRED_DELISTED", "SOLD_OUT"]),
});

async function getAuthorizedCrewScope() {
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
        { success: false, error: "Akses ditolak: khusus kru toko atau admin" },
        { status: 403 }
      ),
    };
  }

  let crewStoreId: string | null = null;
  if (role === "CREW_STORE" && session.user.email) {
    const [u] = await db
      .select({ storeId: users.storeId })
      .from(users)
      .where(eq(users.email, session.user.email.toLowerCase()))
      .limit(1);
    crewStoreId = u?.storeId ?? null;
  }

  return { crewStoreId };
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const scope = await getAuthorizedCrewScope();
  if ("error" in scope && scope.error) return scope.error;

  const { id } = await context.params;
  if (!UUID_REGEX.test(id)) {
    return NextResponse.json(
      { success: false, error: "ID listing produk tidak valid" },
      { status: 400 }
    );
  }

  try {
    const body = await req.json();
    const parsed = UpdateInventoryItemSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: parsed.error.issues[0]?.message || "Data pembaruan tidak valid",
        },
        { status: 400 }
      );
    }

    const whereCond = scope.crewStoreId
      ? and(eq(flashSaleItems.id, id), eq(flashSaleItems.storeId, scope.crewStoreId))
      : eq(flashSaleItems.id, id);

    const [existing] = await db
      .select({
        id: flashSaleItems.id,
        originalPrice: flashSaleItems.originalPrice,
      })
      .from(flashSaleItems)
      .where(whereCond)
      .limit(1);

    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Item tidak ditemukan di gerai Anda" },
        { status: 404 }
      );
    }

    const orig = Number(existing.originalPrice);
    const newRescuePrice = Math.round(
      orig * (1 - parsed.data.discountPercent / 100)
    );
    const resolvedStatus =
      parsed.data.quantityAvailable === 0
        ? "SOLD_OUT"
        : parsed.data.listingStatus;

    const [updated] = await db
      .update(flashSaleItems)
      .set({
        quantityAvailable: parsed.data.quantityAvailable,
        discountPercent: parsed.data.discountPercent,
        rescuePrice: newRescuePrice.toString(),
        listingStatus: resolvedStatus,
        updatedAt: new Date(),
      })
      .where(eq(flashSaleItems.id, id))
      .returning();

    return NextResponse.json({ success: true, item: updated });
  } catch (error) {
    console.error("PATCH /api/crew/inventory/[id] error:", error);
    return NextResponse.json(
      { success: false, error: "Gagal memperbarui produk gerai" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const scope = await getAuthorizedCrewScope();
  if ("error" in scope && scope.error) return scope.error;

  const { id } = await context.params;
  if (!UUID_REGEX.test(id)) {
    return NextResponse.json(
      { success: false, error: "ID listing produk tidak valid" },
      { status: 400 }
    );
  }

  try {
    const whereCond = scope.crewStoreId
      ? and(eq(flashSaleItems.id, id), eq(flashSaleItems.storeId, scope.crewStoreId))
      : eq(flashSaleItems.id, id);

    const [existing] = await db
      .select({ id: flashSaleItems.id })
      .from(flashSaleItems)
      .where(whereCond)
      .limit(1);

    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Item tidak ditemukan di gerai Anda" },
        { status: 404 }
      );
    }

    await db.delete(flashSaleItems).where(eq(flashSaleItems.id, id));
    return NextResponse.json({ success: true, deletedId: id });
  } catch (error) {
    console.error("DELETE /api/crew/inventory/[id] error:", error);
    return NextResponse.json(
      {
        success: false,
        error:
          "Produk sudah memiliki riwayat pesanan konsumen. Ubah status menjadi EXPIRED_DELISTED saja.",
      },
      { status: 409 }
    );
  }
}
