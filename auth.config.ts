import type { NextAuthConfig } from "next-auth";

export const authConfig = {
  trustHost: true,
  pages: {
    signIn: "/auth/login",
  },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const userRole = (auth?.user as { role?: string })?.role;
      const path = nextUrl.pathname;

      // Public Routes - Termasuk eksplorasi katalog, market, produk detail, edukasi, dan keranjang
      // Sesuai prinsip Nokoribite: "Lihat dulu, login nanti. Jelajah dan isi keranjang tanpa daftar."
      const isPublic =
        path === "/" ||
        path === "/market" ||
        path === "/showcase" ||
        path.startsWith("/assets") ||
        path.startsWith("/explore") ||
        path.startsWith("/auth") ||
        path.startsWith("/legal") ||
        path.startsWith("/api/auth") ||
        path.startsWith("/consumer/home") ||
        path.startsWith("/consumer/product") ||
        path.startsWith("/consumer/cart") ||
        path.startsWith("/consumer/education") ||
        path.startsWith("/consumer/orders") ||
        path.startsWith("/consumer/profile");

      // Separation of Duties: Akun operasional tidak diizinkan mengakses keranjang/checkout/pesanan/profil konsumen
      const isConsumerTransactionRoute =
        path.startsWith("/consumer/cart") ||
        path.startsWith("/consumer/checkout") ||
        path.startsWith("/consumer/orders") ||
        path.startsWith("/consumer/profile");

      if (isLoggedIn && userRole !== "KONSUMEN" && isConsumerTransactionRoute) {
        return Response.redirect(new URL("/auth/unauthorized", nextUrl));
      }

      if (isPublic) {
        return true;
      }

      if (!isLoggedIn) {
        return false; // Redirect to login
      }

      // Role-Based Route Guards
      if (path.startsWith("/platform") && userRole !== "SUPER_ADMIN_PLATFORM") {
        return Response.redirect(new URL("/auth/unauthorized", nextUrl));
      }
      if (path.startsWith("/admin") && userRole !== "ADMIN_RITEL" && userRole !== "SUPER_ADMIN_PLATFORM") {
        return Response.redirect(new URL("/auth/unauthorized", nextUrl));
      }
      if (path.startsWith("/crew") && userRole !== "CREW_STORE" && userRole !== "ADMIN_RITEL" && userRole !== "SUPER_ADMIN_PLATFORM") {
        return Response.redirect(new URL("/auth/unauthorized", nextUrl));
      }
      if (path.startsWith("/consumer") && userRole !== "KONSUMEN") {
        // Role operasional hanya boleh melihat etalase/produk/edukasi (read-only)
        return true;
      }

      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id ?? token.sub;
        token.role = (user as { role?: string }).role ?? "KONSUMEN";
        token.phoneNumber = (user as { phoneNumber?: string }).phoneNumber;
      }
      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = (token.id as string) ?? (token.sub as string);
        (session.user as { role?: string }).role = (token.role as string) ?? "KONSUMEN";
        (session.user as { phoneNumber?: string }).phoneNumber = token.phoneNumber as string | undefined;
      }
      return session;
    },
  },
  providers: [], // Configured in auth.ts
} satisfies NextAuthConfig;
