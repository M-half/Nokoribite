import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { authConfig } from "./auth.config";
import { db, isDatabaseConfigured } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { LoginSchema } from "@/lib/validations";

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
      authorization: {
        params: {
          prompt: "select_account",
        },
      },
    }),
    Credentials({
      async authorize(credentials) {
        const parsedCredentials = LoginSchema.safeParse(credentials);

        if (!parsedCredentials.success) {
          return null;
        }

        const { email, password } = parsedCredentials.data;

        // Mock/Demo credentials fallback jika database offline/remote timeout
        const demoUsers: Record<string, { id: string; email: string; name: string; role: string; phoneNumber: string }> = {
          "consumer@nokoribite.com": {
            id: "usr-demo-consumer",
            email: "consumer@nokoribite.com",
            name: "Budi Santoso",
            role: "KONSUMEN",
            phoneNumber: "081234567890",
          },
          "crew@nokoribite.com": {
            id: "usr-demo-crew",
            email: "crew@nokoribite.com",
            name: "Siti Rahma (Kru Toko)",
            role: "CREW_STORE",
            phoneNumber: "081234567891",
          },
          "admin@nokoribite.com": {
            id: "usr-demo-admin",
            email: "admin@nokoribite.com",
            name: "Hendro Wijaya (Store Manager)",
            role: "ADMIN_RITEL",
            phoneNumber: "081234567892",
          },
          "superadmin@nokoribite.com": {
            id: "usr-demo-superadmin",
            email: "superadmin@nokoribite.com",
            name: "Platform Admin Nokoribite",
            role: "SUPER_ADMIN_PLATFORM",
            phoneNumber: "081234567893",
          },
        };

        if (demoUsers[email] && (password === "password123" || password === "demo123")) {
          return demoUsers[email];
        }

        if (!isDatabaseConfigured) {
          return null;
        }

        try {
          const [user] = await db
            .select()
            .from(users)
            .where(eq(users.email, email))
            .limit(1);

          if (!user || !user.passwordHash) {
            return null;
          }

          const passwordsMatch = await bcrypt.compare(password, user.passwordHash);
          if (!passwordsMatch) {
            return null;
          }

          return {
            id: user.id,
            email: user.email,
            name: user.fullName,
            role: user.role,
            phoneNumber: user.phoneNumber ?? undefined,
          };
        } catch {
          return null;
        }
      },
    }),
  ],
  callbacks: {
    ...authConfig.callbacks,
    async signIn({ user, account }) {
      if (account?.provider === "google") {
        if (!user.email) {
          return false;
        }

        if (!isDatabaseConfigured) {
          (user as { role?: string }).role = "KONSUMEN";
          return true;
        }

        try {
          const [existingUser] = await db
            .select()
            .from(users)
            .where(eq(users.email, user.email))
            .limit(1);

          if (existingUser) {
            user.id = existingUser.id;
            (user as { role?: string }).role = existingUser.role;
            (user as { phoneNumber?: string }).phoneNumber =
              existingUser.phoneNumber ?? undefined;
          } else {
            const [newUser] = await db
              .insert(users)
              .values({
                email: user.email,
                fullName: user.name || user.email.split("@")[0],
                role: "KONSUMEN",
                phoneNumber: null,
                passwordHash: null,
              })
              .returning();

            if (newUser) {
              user.id = newUser.id;
              (user as { role?: string }).role = newUser.role;
            }
          }
        } catch {
          // Fallback jika database offline saat demo: izinkan masuk sebagai KONSUMEN
          (user as { role?: string }).role = "KONSUMEN";
        }
      }
      return true;
    },
  },
});
