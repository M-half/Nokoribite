import { NextRequest, NextResponse } from "next/server";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { auth } from "@/auth";
import { isR2Configured, uploadToR2 } from "@/lib/r2";

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

const ALLOWED_FOLDERS = new Set(["qc-photos", "products", "stores", "avatars"]);

/**
 * Endpoint unggah gambar ke Cloudflare R2 (S3-Compatible API).
 * Digunakan untuk 5 foto wajib QC produk H-1, foto produk, dan aset gerai.
 */
export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get("file");
    const rawFolder = (formData.get("folder") as string | null) ?? "qc-photos";
    const folder = ALLOWED_FOLDERS.has(rawFolder) ? rawFolder : "qc-photos";

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "File tidak ditemukan pada form-data." }, { status: 400 });
    }

    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: "Format file tidak didukung. Gunakan JPG, PNG, WebP, atau AVIF." },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        { error: "Ukuran file melebihi batas maksimal 5 MB." },
        { status: 400 }
      );
    }

    const ext = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "webp";
    const safeExt = ["jpg", "jpeg", "png", "webp", "avif"].includes(ext) ? ext : "webp";
    const uniqueName = `${Date.now()}-${crypto.randomUUID()}.${safeExt}`;
    const key = `${folder}/${uniqueName}`;

    const arrayBuffer = await file.arrayBuffer();
    const buffer = new Uint8Array(arrayBuffer);

    if (!isR2Configured()) {
      // Fallback penyimpanan lokal saat Cloudflare R2 belum dikonfigurasi
      const localDir = path.join(process.cwd(), "public", "uploads", folder);
      await mkdir(localDir, { recursive: true });
      await writeFile(path.join(localDir, uniqueName), buffer);

      return NextResponse.json({
        success: true,
        key,
        url: `/uploads/${folder}/${uniqueName}`,
        storage: "local",
      });
    }

    const result = await uploadToR2({
      key,
      body: buffer,
      contentType: file.type,
    });

    return NextResponse.json({
      success: true,
      key: result.key,
      url: result.url,
      storage: "r2",
    });
  } catch (error) {
    console.error("R2 upload error:", error);
    return NextResponse.json(
      { error: "Gagal mengunggah gambar ke Cloudflare R2." },
      { status: 500 }
    );
  }
}
