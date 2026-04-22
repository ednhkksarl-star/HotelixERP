/**
 * NextAuth configuration
 * Credentials provider with RBAC
 */

import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { prisma } from "@/lib/prisma";
import { verifyPassword } from "@/lib/auth";

export const authOptions: NextAuthOptions = {
  debug: process.env.NODE_ENV !== "production",
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        try {
          const email = credentials?.email?.toLowerCase().trim();
          console.log(`🔐 [AUTH] Tentative de connexion (PostgreSQL) pour: ${email}`);

          if (!email || !credentials?.password) {
            throw new Error("Email et mot de passe requis");
          }

          const user = await prisma.user.findUnique({
            where: { email },
          });

          if (!user) {
            console.error(`❌ [AUTH] Utilisateur non trouvé: ${email}`);
            throw new Error("Identifiants incorrects");
          }

          if (user.status !== "ACTIVE") {
            console.error(`❌ [AUTH] Compte inactif: ${email}`);
            throw new Error("Compte inactif");
          }

          const isValid = await verifyPassword(
            credentials.password,
            user.passwordHash
          );

          if (!isValid) {
            console.error(`❌ [AUTH] Mot de passe incorrect pour: ${email}`);
            throw new Error("Identifiants incorrects");
          }

          console.log(`✅ [AUTH] Succès: ${email}`);
          return {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
          };
        } catch (error: any) {
          console.error("🚨 [AUTH] Authorize Error:", error.message || error);
          throw new Error(error.message || "Authentication failed");
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as any).role || "RECEPTIONIST";
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.id;
        (session.user as any).role = token.role;
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  secret: process.env.NEXTAUTH_SECRET || "default-secret-for-dev-only-change-in-prod",
};
