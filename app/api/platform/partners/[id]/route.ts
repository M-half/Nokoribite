import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { and, eq, ne, or } from "drizzle-orm";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { UpdatePartnerUserSchema } from "@/lib/validations";
import { requireSuperAdmin } from "@/lib/auth/require-super-admin";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isPartnerRole(role: string) {
  return role === "ADMIN_RITEL" || role === "CREW_STORE";
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const authError = await requireSuperAdmin();
  if (authError) return authError;

  const { id } = await context.params;
  if (!UUID_REGEX.test(id)) {
    return NextResponse.json(
      { success: false, error: "ID akun mitra tidak valid" },
      { status: 400 }
    );
  }

  try {
    const [target] = await db
      .select({ id: users.id, role: users.role })
      .from(users)
      .where(eq(users.id, id))
      .limit(1);

    if (!target) {
      return NextResponse.json(
        { success: false, error: "Akun mitra tidak ditemukan" },
        { status: 404 }
      );
    }

    if (!isPartnerRole(target.role)) {
      return NextResponse.json(
        {
          success: false,
          error: "Hanya akun ADMIN_RITEL dan CREW_STORE yang dapat diubah dari panel ini",
        },
        { status: 403 }
      );
    }

    const body = await req.json();
    const parsed = UpdatePartnerUserSchema.safeParse(body);

    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return NextResponse.json(
        {
          success: false,
          error: firstIssue?.message || "Data pembaruan akun tidak valid",
        },
        { status: 400 }
      );
    }

    const { fullName, email, phoneNumber, password, role } = parsed.data;
    const normalizedEmail = email.trim().toLowerCase();
    const normalizedPhone = phoneNumber?.trim() || null;

    const duplicate = await db
      .select({ id: users.id, email: users.email })
      .from(users)
      .where(
        and(
          ne(users.id, id),
          normalizedPhone
            ? or(eq(users.email, normalizedEmail), eq(users.phoneNumber, normalizedPhone))
            : eq(users.email, normalizedEmail)
        )
      )
      .limit(1);

    if (duplicate.length > 0) {
      const msg =
        duplicate[0].email === normalizedEmail
          ? "Email sudah digunakan akun lain"
          : "Nomor telepon sudah digunakan akun lain";
      return NextResponse.json({ success: false, error: msg }, { status: 409 });
    }

    const updateValues: {
      fullName: string;
      email: string;
      phoneNumber: string | null;
      role: "ADMIN_RITEL" | "CREW_STORE";
      updatedAt: Date;
      passwordHash?: string;
    } = {
      fullName: fullName.trim(),
      email: normalizedEmail,
      phoneNumber: normalizedPhone,
      role,
      updatedAt: new Date(),
    };

    if (password && password.length >= 8) {
      updateValues.passwordHash = await bcrypt.hash(password, 10);
    }

    const [updated] = await db
      .update(users)
      .set(updateValues)
      .where(eq(users.id, id))
      .returning({
        id: users.id,
        fullName: users.fullName,
        email: users.email,
        phoneNumber: users.phoneNumber,
        role: users.role,
        createdAt: users.createdAt,
      });

    return NextResponse.json({ success: true, partner: updated });
  } catch (error) {
    console.error("PATCH /api/platform/partners/[id] error:", error);
    return NextResponse.json(
      { success: false, error: "Gagal memperbarui akun mitra" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const authError = await requireSuperAdmin();
  if (authError) return authError;

  const { id } = await context.params;
  if (!UUID_REGEX.test(id)) {
    return NextResponse.json(
      { success: false, error: "ID akun mitra tidak valid" },
      { status: 400 }
    );
  }

  try {
    const [target] = await db
      .select({ id: users.id, role: users.role })
      .from(users)
      .where(eq(users.id, id))
      .limit(1);

    if (!target) {
      return NextResponse.json(
        { success: false, error: "Akun mitra tidak ditemukan" },
        { status: 404 }
      );
    }

    if (!isPartnerRole(target.role)) {
      return NextResponse.json(
        {
          success: false,
          error: "Hanya akun ADMIN_RITEL dan CREW_STORE yang dapat dihapus dari panel ini",
        },
        { status: 403 }
      );
    }

    await db.delete(users).where(eq(users.id, id));
    return NextResponse.json({ success: true, deletedId: id });
  } catch (error) {
    console.error("DELETE /api/platform/partners/[id] error:", error);
    return NextResponse.json(
      {
        success: false,
        error:
          "Akun tidak dapat dihapus karena masih memiliki riwayat inspeksi/transaksi terkait.",
      },
      { status: 409 }
    );
  }
}
