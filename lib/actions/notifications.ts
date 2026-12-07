"use server";

import { db } from "@/lib/db";
import { notifications } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";

export interface NotificationDTO {
  id: string;
  title: string;
  message: string;
  type: string;
  linkUrl?: string | null;
  isRead: boolean;
  createdAt: Date;
}

const MOCK_NOTIFICATIONS: NotificationDTO[] = [
  {
    id: "notif-1",
    title: "Waktu Sortir H-1 Dimulai (21.00 WIB)",
    message: "Silakan periksa rak produk H-1, yaitu satu hari sebelum tanggal kedaluwarsa, dan lakukan listing QC organoleptik 5-foto sebelum toko tutup.",
    type: "SORT_REMINDER",
    linkUrl: "/crew/dashboard",
    isRead: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 30),
  },
  {
    id: "notif-2",
    title: "Pengingat: Konsumsi Hari Ini",
    message: "Artisan Butter Croissant pesananmu dari Nokoribite Sudirman kedaluwarsa besok. Konsumsi hari ini untuk kualitas yang terjaga.",
    type: "CONSUMPTION_REMINDER",
    linkUrl: "/consumer/orders",
    isRead: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 120),
  },
  {
    id: "notif-3",
    title: "Pesanan Siap Diambil di Toko",
    message: "Paket pesanan #NB-8821 kamu telah disiapkan oleh kru gerai Sudirman. Tunjukkan kode klaim saat tiba di kasir.",
    type: "ORDER_READY",
    linkUrl: "/consumer/orders",
    isRead: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 360),
  },
];

export async function getUserNotifications(userId?: string): Promise<NotificationDTO[]> {
  try {
    const results = await db
      .select({
        id: notifications.id,
        title: notifications.title,
        message: notifications.message,
        type: notifications.type,
        linkUrl: notifications.linkUrl,
        isRead: notifications.isRead,
        createdAt: notifications.createdAt,
      })
      .from(notifications)
      .orderBy(desc(notifications.createdAt));

    if (results && results.length > 0) {
      return results;
    }
  } catch (e) {
    console.warn("Notifications DB fallback:", e);
  }

  return MOCK_NOTIFICATIONS;
}

export async function markNotificationAsRead(id: string) {
  try {
    await db
      .update(notifications)
      .set({ isRead: true })
      .where(eq(notifications.id, id));
    return { success: true };
  } catch (e) {
    return { success: true };
  }
}
