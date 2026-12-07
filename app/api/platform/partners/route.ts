import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { desc, eq, inArray, or } from "drizzle-orm";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { CreatePartnerUserSchema } from "@/lib/validations";
import { requireSuperAdmin } from "@/lib/auth/require-super-admin";

export async function GET() {
  const authError = await requireSuperAdmin();
  if (authError) return authError;

  try {
    const partners = await db
      .select({
        id: users.id,
        fullName: users.fullName,
        email: users.email,
        phoneNumber: users.phoneNumber,
        role: users.role,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(inArray(users.role, ["ADMIN_RITEL", "CREW_STORE"]))
      .orderBy(desc(users.createdAt));

    return NextResponse.json({ success: true, partners });
  } catch (error) {
    console.error("GET /api/platform/partners error:", error);
    return NextResponse.json(
      { success: false, error: "Gagal memuat daftar akun mitra" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const authError = await requireSuperAdmin();
  if (authError) return authError;

  try {
    const body = await req.json();
    const parsed = CreatePartnerUserSchema.safeParse(body);

    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return NextResponse.json(
        {
          success: false,
          error: firstIssue?.message || "Data akun mitra tidak valid",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { fullName, email, phoneNumber, password, role } = parsed.data;
    const normalizedEmail = email.trim().toLowerCase();
    const normalizedPhone = phoneNumber?.trim() || null;

    const existing = await db
      .select({ id: users.id, email: users.email, phoneNumber: users.phoneNumber })
      .from(users)
      .where(
        normalizedPhone
          ? or(eq(users.email, normalizedEmail), eq(users.phoneNumber, normalizedPhone))
          : eq(users.email, normalizedEmail)
      )
      .limit(1);

    if (existing.length > 0) {
      const conflictMessage =
        existing[0].email === normalizedEmail
          ? "Email sudah terdaftar"
          : "Nomor telepon sudah terdaftar";
      return NextResponse.json(
        { success: false, error: conflictMessage },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const [createdUser] = await db
      .insert(users)
      .values({
        fullName: fullName.trim(),
        email: normalizedEmail,
        phoneNumber: normalizedPhone,
        passwordHash,
        role,
      })
      .returning({
        id: users.id,
        fullName: users.fullName,
        email: users.email,
        phoneNumber: users.phoneNumber,
        role: users.role,
        createdAt: users.createdAt,
      });

    return NextResponse.json(
      { success: true, partner: createdUser },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/platform/partners error:", error);
    return NextResponse.json(
      { success: false, error: "Gagal menambahkan akun mitra ke database" },
      { status: 500 }
    );
  }
}
