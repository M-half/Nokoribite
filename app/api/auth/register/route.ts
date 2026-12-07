import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { eq, or } from "drizzle-orm";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { RegisterSchema } from "@/lib/validations";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = RegisterSchema.safeParse({
      ...body,
      role: "KONSUMEN",
    });

    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return NextResponse.json(
        {
          success: false,
          error: firstIssue?.message || "Data pendaftaran tidak valid",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { fullName, email, phoneNumber, password } = parsed.data;
    const normalizedEmail = email.trim().toLowerCase();
    const normalizedPhone = phoneNumber.trim();

    const existing = await db
      .select({ id: users.id, email: users.email, phoneNumber: users.phoneNumber })
      .from(users)
      .where(
        or(
          eq(users.email, normalizedEmail),
          eq(users.phoneNumber, normalizedPhone)
        )
      )
      .limit(1);

    if (existing.length > 0) {
      const conflictField =
        existing[0].email === normalizedEmail
          ? "Email sudah terdaftar"
          : "Nomor telepon sudah terdaftar";
      return NextResponse.json(
        { success: false, error: conflictField },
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
        role: "KONSUMEN",
      })
      .returning({
        id: users.id,
        email: users.email,
        fullName: users.fullName,
        role: users.role,
      });

    return NextResponse.json(
      {
        success: true,
        user: createdUser,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Register API error:", error);
    return NextResponse.json(
      {
        success: false,
        error:
          "Gagal mendaftarkan akun. Pastikan koneksi database PostgreSQL aktif.",
      },
      { status: 500 }
    );
  }
}
