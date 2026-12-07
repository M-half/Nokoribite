import { S3Client, PutObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";

const R2_ACCOUNT_ID = process.env.R2_ACCOUNT_ID;
const R2_ACCESS_KEY_ID = process.env.R2_ACCESS_KEY_ID;
const R2_SECRET_ACCESS_KEY = process.env.R2_SECRET_ACCESS_KEY;
const R2_BUCKET_NAME = process.env.R2_BUCKET_NAME || "nokoribite-assets";
const R2_PUBLIC_URL = process.env.NEXT_PUBLIC_R2_PUBLIC_URL || "";

/**
 * Cek apakah konfigurasi Cloudflare R2 sudah lengkap di environment variables.
 */
export function isR2Configured(): boolean {
  return Boolean(R2_ACCOUNT_ID && R2_ACCESS_KEY_ID && R2_SECRET_ACCESS_KEY && R2_BUCKET_NAME);
}

/**
 * Membuat instance S3Client yang mengarah ke endpoint S3-compatible Cloudflare R2.
 */
export function getR2Client(): S3Client {
  if (!isR2Configured()) {
    throw new Error(
      "Konfigurasi Cloudflare R2 belum lengkap. Pastikan R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, dan R2_BUCKET_NAME sudah diisi."
    );
  }

  return new S3Client({
    region: "auto",
    endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: R2_ACCESS_KEY_ID!,
      secretAccessKey: R2_SECRET_ACCESS_KEY!,
    },
  });
}

/**
 * Mengembalikan public URL untuk object key di Cloudflare R2.
 */
export function getR2PublicUrl(key: string): string {
  const cleanBase = R2_PUBLIC_URL.replace(/\/+$/, "");
  const cleanKey = key.replace(/^\/+/, "");
  return cleanBase ? `${cleanBase}/${cleanKey}` : `/${cleanKey}`;
}

/**
 * Mengunggah buffer file ke Cloudflare R2 dan mengembalikan key beserta public URL.
 */
export async function uploadToR2(params: {
  key: string;
  body: Buffer | Uint8Array;
  contentType: string;
}): Promise<{ key: string; url: string }> {
  const client = getR2Client();

  await client.send(
    new PutObjectCommand({
      Bucket: R2_BUCKET_NAME,
      Key: params.key,
      Body: params.body,
      ContentType: params.contentType,
      CacheControl: "public, max-age=31536000, immutable",
    })
  );

  return {
    key: params.key,
    url: getR2PublicUrl(params.key),
  };
}

/**
 * Menghapus objek dari Cloudflare R2 berdasarkan key.
 */
export async function deleteFromR2(key: string): Promise<void> {
  const client = getR2Client();

  await client.send(
    new DeleteObjectCommand({
      Bucket: R2_BUCKET_NAME,
      Key: key,
    })
  );
}
