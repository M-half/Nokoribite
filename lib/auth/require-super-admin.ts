import { NextResponse } from "next/server";
import { auth } from "@/auth";

/** Ensure the caller is an authenticated SUPER_ADMIN_PLATFORM user. */
export async function requireSuperAdmin() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json(
      { success: false, error: "Silakan login terlebih dahulu" },
      { status: 401 }
    );
  }
  const role = (session.user as { role?: string }).role;
  if (role !== "SUPER_ADMIN_PLATFORM") {
    return NextResponse.json(
      { success: false, error: "Akses ditolak: khusus Super Admin Platform" },
      { status: 403 }
    );
  }
  return null;
}
