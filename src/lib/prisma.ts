import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | null | undefined;
  prismaInitFailed: boolean | undefined;
};

/**
 * Safely returns a PrismaClient instance if SQLite/DATABASE_URL is configured
 * and usable. Returns null on serverless environments (e.g. Vercel) where
 * local SQLite binaries or writable files are unavailable, allowing callers
 * to fall back seamlessly to seeded in-memory + localStorage data.
 */
export function getPrisma(): PrismaClient | null {
  if (globalForPrisma.prismaInitFailed) {
    return null;
  }

  // On Vercel without an external DB URL, skip SQLite initialization cleanly
  // so SSR pages and API routes never incur Prisma connection/engine errors.
  const dbUrl = process.env.DATABASE_URL;
  if (process.env.VERCEL && (!dbUrl || dbUrl.startsWith("file:"))) {
    globalForPrisma.prismaInitFailed = true;
    globalForPrisma.prisma = null;
    return null;
  }

  if (globalForPrisma.prisma !== undefined) {
    return globalForPrisma.prisma;
  }

  try {
    const client = new PrismaClient({
      log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
    });
    globalForPrisma.prisma = client;
    return client;
  } catch (err) {
    console.warn("Prisma unavailable, using in-memory fallback store:", err);
    globalForPrisma.prismaInitFailed = true;
    globalForPrisma.prisma = null;
    return null;
  }
}

export const prisma = getPrisma();
