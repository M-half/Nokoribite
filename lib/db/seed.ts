import { db, users, stores, categories, masterProducts, flashSaleItems, orders, orderItems, pickupTokens, payments, reviews, notifications } from "./index";
import bcrypt from "bcryptjs";

export async function seed() {
  console.log("🌱 Starting Nokoribite database seed...");

  const passwordHash = await bcrypt.hash("password123", 10);

  // 1. Users
  const [consumerUser] = await db
    .insert(users)
    .values({
      email: "consumer@nokoribite.com",
      phoneNumber: "081234567890",
      fullName: "Budi Santoso",
      passwordHash,
      role: "KONSUMEN",
    })
    .onConflictDoNothing()
    .returning();

  const [crewUser] = await db
    .insert(users)
    .values({
      email: "crew@nokoribite.com",
      phoneNumber: "081234567891",
      fullName: "Siti Rahma (Kru Toko)",
      passwordHash,
      role: "CREW_STORE",
    })
    .onConflictDoNothing()
    .returning();

  const [adminUser] = await db
    .insert(users)
    .values({
      email: "admin@nokoribite.com",
      phoneNumber: "081234567892",
      fullName: "Hendro Wijaya (Store Manager)",
      passwordHash,
      role: "ADMIN_RITEL",
    })
    .onConflictDoNothing()
    .returning();

  const [superAdminUser] = await db
    .insert(users)
    .values({
      email: "superadmin@nokoribite.com",
      phoneNumber: "081234567893",
      fullName: "Platform Admin Nokoribite",
      passwordHash,
      role: "SUPER_ADMIN_PLATFORM",
    })
    .onConflictDoNothing()
    .returning();

  console.log("✓ Users seeded");

  // 2. Stores
  const adminId = adminUser?.id;
  const [storeA] = await db
    .insert(stores)
    .values({
      adminId,
      storeName: "Nokoribite Bakery & Fresh - Sudirman",
      branchCode: "SDR-001",
      address: "Jl. Jenderal Sudirman No. 45, Jakarta Pusat",
      latitude: "-6.20876340",
      longitude: "106.82298630",
      openingHour: "07:00:00",
      closingHour: "22:00:00",
      h1CutoffTime: "21:00:00",
      isActive: true,
    })
    .onConflictDoNothing()
    .returning();

  const [storeB] = await db
    .insert(stores)
    .values({
      adminId,
      storeName: "Nokoribite Supermarket - Kemang",
      branchCode: "KMG-002",
      address: "Jl. Kemang Raya No. 12, Jakarta Selatan",
      latitude: "-6.26084120",
      longitude: "106.81423450",
      openingHour: "08:00:00",
      closingHour: "22:00:00",
      h1CutoffTime: "21:00:00",
      isActive: true,
    })
    .onConflictDoNothing()
    .returning();

  console.log("✓ Stores seeded");

  // 3. Categories
  const [catBakery] = await db
    .insert(categories)
    .values({
      slug: "roti-bakery",
      name: "Roti & Bakery",
      description: "Aneka roti tawar, roti manis, dan pastry siap santap yang kedaluwarsa besok",
    })
    .onConflictDoNothing()
    .returning();

  const [catMeal] = await db
    .insert(categories)
    .values({
      slug: "siap-santap",
      name: "Makanan Siap Santap",
      description: "Bento box, onigiri, salad, dan sandwich segar",
    })
    .onConflictDoNothing()
    .returning();

  console.log("✓ Categories seeded");

  // 4. Master Products
  const [product1] = await db
    .insert(masterProducts)
    .values({
      categoryId: catBakery?.id,
      barcodeSku: "8991234567890",
      name: "Artisan Butter Croissant",
      standardPrice: "28000.00",
      imageUrl: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=600&auto=format&fit=crop",
    })
    .onConflictDoNothing()
    .returning();

  const [product2] = await db
    .insert(masterProducts)
    .values({
      categoryId: catBakery?.id,
      barcodeSku: "8991234567891",
      name: "Roti Gandum Utuh Soft Toast",
      standardPrice: "24000.00",
      imageUrl: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&auto=format&fit=crop",
    })
    .onConflictDoNothing()
    .returning();

  const [product3] = await db
    .insert(masterProducts)
    .values({
      categoryId: catMeal?.id,
      barcodeSku: "8991234567892",
      name: "Chicken Teriyaki Bento Box",
      standardPrice: "38000.00",
      imageUrl: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop",
    })
    .onConflictDoNothing()
    .returning();

  console.log("✓ Master products seeded");

  // 5. Flash Sale Items (dengan 5 foto panduan QC)
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = tomorrow.toISOString().split("T")[0];

  if (storeA && product1 && crewUser) {
    await db
      .insert(flashSaleItems)
      .values({
        storeId: storeA.id,
        masterProductId: product1.id,
        inspectorCrewId: crewUser.id,
        originalPrice: "28000.00",
        discountPercent: 50,
        rescuePrice: "14000.00",
        quantityInitial: 8,
        quantityAvailable: 6,
        quantityReserved: 0,
        officialExpiryDate: tomorrowStr,
        officialExpiryTimestamp: new Date(Date.now() + 86400000),
        listingStatus: "LISTED_H1",
        organolepticCheckPassed: true,
        organolepticNotes: "Aroma mentega harum, tekstur renyah di luar lembut di dalam, segel plastik utuh.",
        storageConditions: "Ambient Rak Khusus Bakery",
        inspectionPhotoUrls: [
          "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=600&auto=format&fit=crop", // 1. Produk Utuh
          "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&auto=format&fit=crop", // 2. Label & Tanggal H-1
          "https://images.unsplash.com/photo-1586444248902-2f64eddc13df?w=600&auto=format&fit=crop", // 3. Kemasan Segel
          "https://images.unsplash.com/photo-1549931319-a545dcf3bc73?w=600&auto=format&fit=crop", // 4. Fisik Jarak Dekat
          "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=600&auto=format&fit=crop", // 5. Rak Penyimpanan
        ],
      })
      .onConflictDoNothing();
  }

  if (storeA && product2 && crewUser) {
    await db
      .insert(flashSaleItems)
      .values({
        storeId: storeA.id,
        masterProductId: product2.id,
        inspectorCrewId: crewUser.id,
        originalPrice: "24000.00",
        discountPercent: 60,
        rescuePrice: "9600.00",
        quantityInitial: 10,
        quantityAvailable: 8,
        quantityReserved: 0,
        officialExpiryDate: tomorrowStr,
        officialExpiryTimestamp: new Date(Date.now() + 86400000),
        listingStatus: "LISTED_H1",
        organolepticCheckPassed: true,
        organolepticNotes: "Roti gandum empuk, kemasan klip rapat kedap udara.",
        storageConditions: "Ambient",
        inspectionPhotoUrls: [
          "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&auto=format&fit=crop",
          "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=600&auto=format&fit=crop",
          "https://images.unsplash.com/photo-1586444248902-2f64eddc13df?w=600&auto=format&fit=crop",
          "https://images.unsplash.com/photo-1549931319-a545dcf3bc73?w=600&auto=format&fit=crop",
          "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=600&auto=format&fit=crop",
        ],
      })
      .onConflictDoNothing();
  }

  if (storeB && product3 && crewUser) {
    await db
      .insert(flashSaleItems)
      .values({
        storeId: storeB.id,
        masterProductId: product3.id,
        inspectorCrewId: crewUser.id,
        originalPrice: "38000.00",
        discountPercent: 50,
        rescuePrice: "19000.00",
        quantityInitial: 5,
        quantityAvailable: 4,
        quantityReserved: 0,
        officialExpiryDate: tomorrowStr,
        officialExpiryTimestamp: new Date(Date.now() + 86400000),
        listingStatus: "LISTED_H1",
        organolepticCheckPassed: true,
        organolepticNotes: "Bento chiller suhu 4 derajat celcius, segel tamper-evident utuh.",
        storageConditions: "Chiller 0-4°C",
        inspectionPhotoUrls: [
          "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop",
          "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&auto=format&fit=crop",
          "https://images.unsplash.com/photo-1586444248902-2f64eddc13df?w=600&auto=format&fit=crop",
          "https://images.unsplash.com/photo-1549931319-a545dcf3bc73?w=600&auto=format&fit=crop",
          "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=600&auto=format&fit=crop",
        ],
      })
      .onConflictDoNothing();
  }

  console.log("✓ Flash sale items seeded with 5-photo QC array");

  // 6. Sample Notifications
  if (consumerUser) {
    await db
      .insert(notifications)
      .values({
        userId: consumerUser.id,
        title: "Pengingat: Konsumsi Hari Ini",
        message: "Croissant pesananmu dari Nokoribite Bakery Sudirman kedaluwarsa besok. Konsumsi hari ini untuk kualitas yang terjaga.",
        type: "CONSUMPTION_REMINDER",
        linkUrl: "/consumer/home",
        isRead: false,
      })
      .onConflictDoNothing();
  }

  if (crewUser) {
    await db
      .insert(notifications)
      .values({
        userId: crewUser.id,
        title: "Waktu Sortir H-1 Dimulai (21.00 WIB)",
        message: "Silakan periksa rak produk H-1, yaitu satu hari sebelum tanggal kedaluwarsa, dan lakukan listing QC organoleptik 5-foto sebelum toko tutup.",
        type: "SORT_REMINDER",
        linkUrl: "/crew/dashboard",
        isRead: false,
      })
      .onConflictDoNothing();
  }

  console.log("✓ Notifications seeded");
  console.log("🎉 Nokoribite database seed complete!");
}

if (process.argv[1]?.endsWith("seed.ts")) {
  seed()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error("Seed error:", err);
      process.exit(1);
    });
}
