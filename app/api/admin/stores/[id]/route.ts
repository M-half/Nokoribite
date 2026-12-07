import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { stores } from "@/lib/db/schema";
import { z } from "zod";

const ALLOWED_ROLES = new Set(["ADMIN_RITEL", "SUPER_ADMIN_PLATFORM"]);
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const UpdateBranchSchema = z.object({
  cutoff: z
    .string()
    .regex(/^([01]\d|2[0-3]):([0-5]\d)$/, { message: "Format jam HH:MM" })
    .optional(),
  isActive: z.boolean().optional(),
});

async function requireAdmin() {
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
      { success: false, error: "Akses ditolak: khusus Admin Ritel" },
      { status: 403 }
    );
  }
  return null;
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const authErr = await requireAdmin();
  if (authErr) return authErr;

  const { id } = await context.params;
  if (!UUID_REGEX.test(id)) {
    return NextResponse.json(
      { success: false, error: "ID gerai tidak valid" },
      { status: 400 }
    );
  }

  try {
    const body = await req.json();
    const parsed = UpdateBranchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: parsed.error.issues[0]?.message || "Data pembaruan tidak valid",
        },
        { status: 400 }
      );
    }

    const updates: {
      h1CutoffTime?: string;
      isActive?: boolean;
      updatedAt: Date;
    } = { updatedAt: new Date() };

    if (parsed.data.cutoff !== undefined) {
      updates.h1CutoffTime = `${parsed.data.cutoff}:00`;
    }
    if (parsed.data.isActive !== undefined) {
      updates.isActive = parsed.data.isActive;
    }

    const [updated] = await db
      .update(stores)
      .set(updates)
      .where(eq(stores.id, id))
      .returning();

    if (!updated) {
      return NextResponse.json(
        { success: false, error: "Gerai tidak ditemukan" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, store: updated });
  } catch (error) {
    console.error("PATCH /api/admin/stores/[id] error:", error);
    return NextResponse.json(
      { success: false, error: "Gagal memperbarui gerai" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const authErr = await requireAdmin();
  if (authErr) return authErr;

  const { id } = await context.params;
  if (!UUID_REGEX.test(id)) {
    return NextResponse.json(
      { success: false, error: "ID gerai tidak valid" },
      { status: 400 }
    );
  }

  try {
    await db.delete(stores).where(eq(stores.id, id));
    return NextResponse.json({ success: true, deletedId: id });
  } catch (error) {
    console.error("DELETE /api/admin/stores/[id] error:", error);
    return NextResponse.json(
      {
        success: false,
        error:
          "Gerai tidak dapat dihapus karena sudah memiliki listing produk atau pesanan.",
      },
      { status: 409 }
    );
  }
}
