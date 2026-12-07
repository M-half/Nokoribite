import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { categories, masterProducts } from "@/lib/db/schema";

const ALLOWED_ROLES = new Set([
  "CREW_STORE",
  "ADMIN_RITEL",
  "SUPER_ADMIN_PLATFORM",
]);

export async function GET(req: NextRequest) {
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
      { success: false, error: "Akses ditolak: khusus kru toko atau admin" },
      { status: 403 }
    );
  }

  const barcode = req.nextUrl.searchParams.get("barcode")?.trim();
  if (!barcode) {
    return NextResponse.json(
      { success: false, error: "Parameter barcode wajib diisi" },
      { status: 400 }
    );
  }

  try {
    const [product] = await db
      .select({
        id: masterProducts.id,
        barcodeSku: masterProducts.barcodeSku,
        name: masterProducts.name,
        standardPrice: masterProducts.standardPrice,
        imageUrl: masterProducts.imageUrl,
        categoryName: categories.name,
        categorySlug: categories.slug,
      })
      .from(masterProducts)
      .leftJoin(categories, eq(masterProducts.categoryId, categories.id))
      .where(eq(masterProducts.barcodeSku, barcode))
      .limit(1);

    if (!product) {
      return NextResponse.json(
        {
          success: false,
          error: `Produk dengan barcode "${barcode}" tidak ditemukan di master SKU.`,
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      product: {
        ...product,
        standardPrice: Number(product.standardPrice),
      },
    });
  } catch (error) {
    console.error("GET /api/crew/products/scan error:", error);
    return NextResponse.json(
      { success: false, error: "Gagal mencari barcode produk di database" },
      { status: 500 }
    );
  }
}
