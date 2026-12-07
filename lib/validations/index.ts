import { z } from "zod";

// ==========================================
// 1. ROLE & AUTH VALIDATIONS
// ==========================================
export const UserRoleSchema = z.enum([
  "SUPER_ADMIN_PLATFORM",
  "ADMIN_RITEL",
  "CREW_STORE",
  "KONSUMEN",
]);
export type UserRole = z.infer<typeof UserRoleSchema>;

export const LoginSchema = z.object({
  email: z.string().email({ message: "Format email tidak valid" }),
  password: z.string().min(6, { message: "Password minimal 6 karakter" }),
});

export const RegisterSchema = z.object({
  fullName: z.string().min(3, { message: "Nama lengkap minimal 3 karakter" }),
  email: z.string().email({ message: "Format email tidak valid" }),
  phoneNumber: z
    .string()
    .min(10, { message: "Nomor telepon minimal 10 digit" })
    .max(15, { message: "Nomor telepon maksimal 15 digit" })
    .regex(/^[0-9+]+$/, { message: "Nomor telepon hanya boleh angka dan simbol +" }),
  password: z.string().min(8, { message: "Password minimal 8 karakter" }),
  role: UserRoleSchema.default("KONSUMEN"),
});

export const PartnerRoleSchema = z.enum(["ADMIN_RITEL", "CREW_STORE"], {
  message: "Role mitra harus ADMIN_RITEL atau CREW_STORE",
});

export const CreatePartnerUserSchema = z.object({
  fullName: z.string().min(3, { message: "Nama lengkap minimal 3 karakter" }),
  email: z.string().email({ message: "Format email tidak valid" }),
  phoneNumber: z
    .string()
    .trim()
    .refine(
      (val) => val === "" || (/^[0-9+]+$/.test(val) && val.length >= 10 && val.length <= 15),
      { message: "Nomor telepon harus 10–15 digit (hanya angka dan +)" }
    )
    .optional(),
  password: z.string().min(8, { message: "Password minimal 8 karakter" }),
  role: PartnerRoleSchema,
});

export const UpdatePartnerUserSchema = z.object({
  fullName: z.string().min(3, { message: "Nama lengkap minimal 3 karakter" }),
  email: z.string().email({ message: "Format email tidak valid" }),
  phoneNumber: z
    .string()
    .trim()
    .refine(
      (val) => val === "" || (/^[0-9+]+$/.test(val) && val.length >= 10 && val.length <= 15),
      { message: "Nomor telepon harus 10–15 digit (hanya angka dan +)" }
    )
    .optional(),
  password: z
    .string()
    .refine((val) => val === "" || val.length >= 8, {
      message: "Password baru minimal 8 karakter",
    })
    .optional(),
  role: PartnerRoleSchema,
});

// ==========================================
// 2. STORE VALIDATIONS
// ==========================================
export const CreateStoreSchema = z.object({
  storeName: z.string().min(3, { message: "Nama gerai minimal 3 karakter" }),
  branchCode: z.string().min(2, { message: "Kode cabang wajib diisi" }),
  address: z.string().min(5, { message: "Alamat gerai wajib diisi lengkap" }),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  openingHour: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, { message: "Format jam HH:MM" }),
  closingHour: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, { message: "Format jam HH:MM" }),
  h1CutoffTime: z
    .string()
    .regex(/^([01]\d|2[0-3]):([0-5]\d)$/, { message: "Format cut-off HH:MM" })
    .default("21:00"),
});

// ==========================================
// 3. SORTIR H-1 & QC ORGANOLEPTIK VALIDATIONS (CREW)
// ==========================================
export const OrganolepticQCSchema = z.object({
  packagingIntact: z.boolean().refine((val) => val === true, {
    message: "Kemasan primer wajib utuh dan tidak cacat",
  }),
  aromaTextureGood: z.boolean().refine((val) => val === true, {
    message: "Aroma dan tekstur wajib normal sesuai standar mutu",
  }),
  noMoldContamination: z.boolean().refine((val) => val === true, {
    message: "Produk wajib bebas dari jamur dan kontaminasi fisik",
  }),
  labelExpiryLegible: z.boolean().refine((val) => val === true, {
    message: "Label tanggal kedaluwarsa resmi pabrik wajib terbaca jelas",
  }),
});

export const CreateBatchListingSchema = z.object({
  storeId: z.string().uuid({ message: "Store ID tidak valid" }),
  masterProductId: z.string().uuid({ message: "Master Product ID tidak valid" }),
  originalPrice: z.number().positive({ message: "Harga asli wajib lebih dari 0" }),
  discountPercent: z.number().int().min(40).max(80, { message: "Diskon rescue antara 40% - 80%" }),
  quantityInitial: z.number().int().positive({ message: "Kuantitas wajib minimal 1" }),
  officialExpiryDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, { message: "Format tanggal YYYY-MM-DD" }),
  officialExpiryTimestamp: z.string().datetime({ message: "Format timestamp ISO wajib" }),
  storageConditions: z.string().default("Ambient"),
  organolepticNotes: z.string().optional(),
  inspectionPhotoUrls: z
    .array(z.string().min(1, { message: "URL foto tidak boleh kosong" }))
    .min(5, { message: "Wajib menyertakan minimal 5 foto panduan QC organoleptik" }),
  qc: OrganolepticQCSchema,
});

// ==========================================
// 4. CHECKOUT & ORDER VALIDATIONS (KONSUMEN)
// ==========================================
export const CreateOrderSchema = z.object({
  storeId: z.string().uuid(),
  paymentMethod: z.enum(["QRIS", "CASH", "E_WALLET"]).default("QRIS"),
  items: z
    .array(
      z.object({
        flashSaleItemId: z.string().uuid(),
        quantity: z.number().int().positive(),
      })
    )
    .min(1, { message: "Keranjang minimal berisi 1 item" }),
  acceptedFoodRescueDisclaimer: z.boolean().refine((val) => val === true, {
    message: "Wajib menyetujui syarat & ketentuan konsumsi produk yang kedaluwarsa besok",
  }),
});

// ==========================================
// 5. QR TOKEN HANDOVER VALIDATIONS (CREW SCANNER)
// ==========================================
export const VerifyPickupQRSchema = z.object({
  tokenPayload: z.string().min(6, { message: "QR Token atau Kode Pick-up tidak valid" }),
  storeId: z.string().uuid({ message: "Store ID tidak valid" }),
});

// ==========================================
// 6. REVIEW & RATING VALIDATIONS
// ==========================================
export const CreateReviewSchema = z.object({
  orderId: z.string().uuid({ message: "Order ID tidak valid" }),
  storeId: z.string().uuid({ message: "Store ID tidak valid" }),
  rating: z.number().int().min(1).max(5, { message: "Rating harus antara 1 sampai 5" }),
  comment: z.string().min(3, { message: "Ulasan minimal 3 karakter" }).max(500),
  photoUrls: z.array(z.string()).optional(),
});

export const ReplyReviewSchema = z.object({
  reviewId: z.string().uuid({ message: "Review ID tidak valid" }),
  replyText: z.string().min(3, { message: "Balasan minimal 3 karakter" }).max(500),
});
