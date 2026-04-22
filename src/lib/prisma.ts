/**
 * Prisma Client Instance (Optimized with Connection Pooling)
 * Singleton pattern to prevent multiple instances.
 * Handles "Connection closed" from poolers (e.g. Supabase) by reconnecting and retrying.
 */

import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function isConnectionError(e: unknown): boolean {
  const err = e as { kind?: string; code?: string; message?: string };
  return (
    err?.kind === "Closed" ||
    err?.code === "P1001" ||
    err?.code === "P1017" ||
    (typeof err?.message === "string" && /connection|closed|terminated/i.test(err.message))
  );
}

// Connection pool configuration for better performance
export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

// Reconnect on connection closed (e.g. Supabase pooler closed idle connection)
prisma.$use(async (params, next) => {
  try {
    return await next(params);
  } catch (e) {
    if (isConnectionError(e)) {
      console.error(`🔌 [PRISMA_CONN_ERROR] Failed with URL: ${process.env.DATABASE_URL?.replace(/:[^:@]+@/, ":****@")}`);
      await prisma.$disconnect();
      return next(params);
    }
    throw e;
  }
});

// Query performance monitoring in development
if (process.env.NODE_ENV === "development") {
  prisma.$use(async (params, next) => {
    const before = Date.now();
    const result = await next(params);
    const duration = Date.now() - before;
    if (duration > 100) {
      console.warn(`⚠️  Slow query: ${params.model}.${params.action} took ${duration}ms`);
    }
    return result;
  });
}

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

export default prisma;
