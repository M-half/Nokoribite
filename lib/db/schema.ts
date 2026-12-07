import {
  pgTable,
  uuid,
  varchar,
  text,
  pgEnum,
  timestamp,
  numeric,
  integer,
  boolean,
  date,
  time,
  serial,
  bigserial,
  jsonb,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// ==========================================
// 1. ENUM DEFINITIONS (SESUAI DOKUMEN SRS)
// ==========================================
export const userRoleEnum = pgEnum("user_role", [
  "SUPER_ADMIN_PLATFORM",
  "ADMIN_RITEL",
  "CREW_STORE",
  "KONSUMEN",
]);

export const listingStatusEnum = pgEnum("listing_status", [
  "DRAFT",
  "INSPECTED",
  "LISTED_H1",
  "EXPIRED_DELISTED",
  "SOLD_OUT",
  "DISPOSED",
]);

export const orderStatusEnum = pgEnum("order_status", [
  "PENDING_PAYMENT",
  "PAID",
  "PICKED_UP",
  "CANCELLED",
  "EXPIRED_UNCLAIMED",
]);

export const paymentStatusEnum = pgEnum("payment_status", [
  "INITIATED",
  "SETTLEMENT",
  "EXPIRED",
  "FAILED",
]);

// ==========================================
// 2. ENTITY SCHEMAS (10 ENTITAS DARI SRS)
// ==========================================

// 1. Users
export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  phoneNumber: varchar("phone_number", { length: 20 }).unique(),
  passwordHash: text("password_hash"),
  role: userRoleEnum("role").notNull(),
  fullName: varchar("full_name", { length: 150 }).notNull(),
  storeId: uuid("store_id"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

// 2. Stores
export const stores = pgTable("stores", {
  id: uuid("id").primaryKey().defaultRandom(),
  adminId: uuid("admin_id").references(() => users.id, { onDelete: "set null" }),
  storeName: varchar("store_name", { length: 150 }).notNull(),
  branchCode: varchar("branch_code", { length: 50 }).notNull().unique(),
  address: text("address").notNull(),
  latitude: numeric("latitude", { precision: 10, scale: 8 }).notNull(),
  longitude: numeric("longitude", { precision: 11, scale: 8 }).notNull(),
  openingHour: time("opening_hour").notNull(),
  closingHour: time("closing_hour").notNull(),
  h1CutoffTime: time("h1_cutoff_time").default("21:00:00").notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

// 3. Categories
export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  slug: varchar("slug", { length: 50 }).notNull().unique(),
  name: varchar("name", { length: 100 }).notNull(),
  description: text("description"),
});

// 4. Master Products
export const masterProducts = pgTable("master_products", {
  id: uuid("id").primaryKey().defaultRandom(),
  categoryId: integer("category_id").references(() => categories.id, { onDelete: "restrict" }),
  barcodeSku: varchar("barcode_sku", { length: 100 }),
  name: varchar("name", { length: 200 }).notNull(),
  standardPrice: numeric("standard_price", { precision: 12, scale: 2 }).notNull(),
  imageUrl: text("image_url"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

// 5. Flash Sale Items
export const flashSaleItems = pgTable("flash_sale_items", {
  id: uuid("id").primaryKey().defaultRandom(),
  storeId: uuid("store_id")
    .references(() => stores.id, { onDelete: "cascade" })
    .notNull(),
  masterProductId: uuid("master_product_id")
    .references(() => masterProducts.id, { onDelete: "restrict" })
    .notNull(),
  inspectorCrewId: uuid("inspector_crew_id")
    .references(() => users.id, { onDelete: "restrict" })
    .notNull(),
  originalPrice: numeric("original_price", { precision: 12, scale: 2 }).notNull(),
  discountPercent: integer("discount_percent").notNull(),
  rescuePrice: numeric("rescue_price", { precision: 12, scale: 2 }).notNull(),
  quantityInitial: integer("quantity_initial").notNull(),
  quantityAvailable: integer("quantity_available").notNull(),
  quantityReserved: integer("quantity_reserved").default(0).notNull(),
  officialExpiryDate: date("official_expiry_date").notNull(),
  officialExpiryTimestamp: timestamp("official_expiry_timestamp", { withTimezone: true }).notNull(),
  listingStatus: listingStatusEnum("listing_status").default("DRAFT").notNull(),
  organolepticCheckPassed: boolean("organoleptic_check_passed").default(false).notNull(),
  organolepticNotes: text("organoleptic_notes"),
  storageConditions: varchar("storage_conditions", { length: 100 }).default("Ambient"),
  inspectionPhotoUrls: jsonb("inspection_photo_urls").$type<string[]>().default([]).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

// 6. Orders
export const orders = pgTable("orders", {
  id: uuid("id").primaryKey().defaultRandom(),
  orderNumber: varchar("order_number", { length: 30 }).notNull().unique(),
  consumerId: uuid("consumer_id")
    .references(() => users.id, { onDelete: "restrict" })
    .notNull(),
  storeId: uuid("store_id")
    .references(() => stores.id, { onDelete: "restrict" })
    .notNull(),
  totalOriginalAmount: numeric("total_original_amount", { precision: 12, scale: 2 }).notNull(),
  totalRescueAmount: numeric("total_rescue_amount", { precision: 12, scale: 2 }).notNull(),
  totalSavings: numeric("total_savings", { precision: 12, scale: 2 }).notNull(),
  orderStatus: orderStatusEnum("order_status").default("PENDING_PAYMENT").notNull(),
  paymentMethod: varchar("payment_method", { length: 50 }).default("QRIS").notNull(),
  pickupCode: varchar("pickup_code", { length: 10 }),
  cancellationReason: text("cancellation_reason"),
  pickupWindowStart: timestamp("pickup_window_start", { withTimezone: true }).notNull(),
  pickupWindowEnd: timestamp("pickup_window_end", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

// 7. Order Items
export const orderItems = pgTable("order_items", {
  id: uuid("id").primaryKey().defaultRandom(),
  orderId: uuid("order_id")
    .references(() => orders.id, { onDelete: "cascade" })
    .notNull(),
  flashSaleItemId: uuid("flash_sale_item_id")
    .references(() => flashSaleItems.id, { onDelete: "restrict" })
    .notNull(),
  quantity: integer("quantity").notNull(),
  pricePerUnit: numeric("price_per_unit", { precision: 12, scale: 2 }).notNull(),
  subtotal: numeric("subtotal", { precision: 12, scale: 2 }).notNull(),
});

// 8. Payments
export const payments = pgTable("payments", {
  id: uuid("id").primaryKey().defaultRandom(),
  orderId: uuid("order_id")
    .references(() => orders.id, { onDelete: "cascade" })
    .notNull()
    .unique(),
  paymentGatewayRef: varchar("payment_gateway_ref", { length: 100 }).unique(),
  paymentMethod: varchar("payment_method", { length: 50 }),
  amount: numeric("amount", { precision: 12, scale: 2 }).notNull(),
  paymentStatus: paymentStatusEnum("payment_status").default("INITIATED").notNull(),
  idempotencyKey: varchar("idempotency_key", { length: 100 }).notNull().unique(),
  paidAt: timestamp("paid_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

// 9. Pickup Tokens
export const pickupTokens = pgTable("pickup_tokens", {
  id: uuid("id").primaryKey().defaultRandom(),
  orderId: uuid("order_id")
    .references(() => orders.id, { onDelete: "cascade" })
    .notNull()
    .unique(),
  tokenHash: text("token_hash").notNull().unique(),
  qrPayload: text("qr_payload").notNull(),
  verifiedByCrewId: uuid("verified_by_crew_id").references(() => users.id, { onDelete: "set null" }),
  isClaimed: boolean("is_claimed").default(false).notNull(),
  claimedAt: timestamp("claimed_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

// 10. Audit Logs
export const auditLogs = pgTable("audit_logs", {
  id: bigserial("id", { mode: "number" }).primaryKey(),
  storeId: uuid("store_id").references(() => stores.id, { onDelete: "set null" }),
  entityName: varchar("entity_name", { length: 50 }).notNull(),
  entityId: uuid("entity_id").notNull(),
  action: varchar("action", { length: 50 }).notNull(),
  actorId: uuid("actor_id").references(() => users.id, { onDelete: "set null" }),
  metadata: jsonb("metadata"),
  timestamp: timestamp("timestamp", { withTimezone: true }).defaultNow().notNull(),
});

// 11. Reviews (Rating & Ulasan Pembeli Terverifikasi)
export const reviews = pgTable("reviews", {
  id: uuid("id").primaryKey().defaultRandom(),
  orderId: uuid("order_id")
    .references(() => orders.id, { onDelete: "cascade" })
    .notNull()
    .unique(),
  storeId: uuid("store_id")
    .references(() => stores.id, { onDelete: "cascade" })
    .notNull(),
  consumerId: uuid("consumer_id")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull(),
  rating: integer("rating").notNull(), // 1 to 5
  comment: text("comment"),
  photoUrls: jsonb("photo_urls").$type<string[]>().default([]),
  replyText: text("reply_text"),
  repliedAt: timestamp("replied_at", { withTimezone: true }),
  isModerated: boolean("is_moderated").default(false).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

// 12. Notifications (Sistem Pengingat Sortir & Konsumsi)
export const notifications = pgTable("notifications", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  message: text("message").notNull(),
  type: varchar("type", { length: 50 }).notNull(), // SORT_REMINDER | CONSUMPTION_REMINDER | ORDER_READY | SYSTEM
  linkUrl: text("link_url"),
  isRead: boolean("is_read").default(false).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

// ==========================================
// 3. DRIZZLE RELATIONS
// ==========================================
export const usersRelations = relations(users, ({ many }) => ({
  managedStores: many(stores),
  inspectedItems: many(flashSaleItems),
  orders: many(orders),
  reviews: many(reviews),
  notifications: many(notifications),
  auditLogs: many(auditLogs),
}));

export const storesRelations = relations(stores, ({ one, many }) => ({
  admin: one(users, { fields: [stores.adminId], references: [users.id] }),
  flashSaleItems: many(flashSaleItems),
  orders: many(orders),
  reviews: many(reviews),
  auditLogs: many(auditLogs),
}));

export const categoriesRelations = relations(categories, ({ many }) => ({
  masterProducts: many(masterProducts),
}));

export const masterProductsRelations = relations(masterProducts, ({ one, many }) => ({
  category: one(categories, { fields: [masterProducts.categoryId], references: [categories.id] }),
  flashSaleItems: many(flashSaleItems),
}));

export const flashSaleItemsRelations = relations(flashSaleItems, ({ one, many }) => ({
  store: one(stores, { fields: [flashSaleItems.storeId], references: [stores.id] }),
  masterProduct: one(masterProducts, { fields: [flashSaleItems.masterProductId], references: [masterProducts.id] }),
  inspectorCrew: one(users, { fields: [flashSaleItems.inspectorCrewId], references: [users.id] }),
  orderItems: many(orderItems),
}));

export const ordersRelations = relations(orders, ({ one, many }) => ({
  consumer: one(users, { fields: [orders.consumerId], references: [users.id] }),
  store: one(stores, { fields: [orders.storeId], references: [stores.id] }),
  orderItems: many(orderItems),
  payment: one(payments, { fields: [orders.id], references: [payments.orderId] }),
  pickupToken: one(pickupTokens, { fields: [orders.id], references: [pickupTokens.orderId] }),
  review: one(reviews, { fields: [orders.id], references: [reviews.orderId] }),
}));

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, { fields: [orderItems.orderId], references: [orders.id] }),
  flashSaleItem: one(flashSaleItems, { fields: [orderItems.flashSaleItemId], references: [flashSaleItems.id] }),
}));

export const paymentsRelations = relations(payments, ({ one }) => ({
  order: one(orders, { fields: [payments.orderId], references: [orders.id] }),
}));

export const pickupTokensRelations = relations(pickupTokens, ({ one }) => ({
  order: one(orders, { fields: [pickupTokens.orderId], references: [orders.id] }),
  verifiedByCrew: one(users, { fields: [pickupTokens.verifiedByCrewId], references: [users.id] }),
}));

export const reviewsRelations = relations(reviews, ({ one }) => ({
  order: one(orders, { fields: [reviews.orderId], references: [orders.id] }),
  store: one(stores, { fields: [reviews.storeId], references: [stores.id] }),
  consumer: one(users, { fields: [reviews.consumerId], references: [users.id] }),
}));

export const notificationsRelations = relations(notifications, ({ one }) => ({
  user: one(users, { fields: [notifications.userId], references: [users.id] }),
}));

export const auditLogsRelations = relations(auditLogs, ({ one }) => ({
  store: one(stores, { fields: [auditLogs.storeId], references: [stores.id] }),
  actor: one(users, { fields: [auditLogs.actorId], references: [users.id] }),
}));
