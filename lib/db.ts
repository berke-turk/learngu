import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "@/lib/generated/prisma/client";

// Tek bir PrismaClient: geliştirmede hot reload her seferinde yeni bağlantı açmasın.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function createClient() {
  const url = process.env.DATABASE_URL ?? "file:./prisma/dev.db";
  const adapter = new PrismaBetterSqlite3({ url });
  return new PrismaClient({ adapter });
}

export const db = globalForPrisma.prisma ?? createClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;

/** Tek satırlık Profile kaydını getirir, yoksa varsayılanlarla oluşturur. */
export function getProfile() {
  return db.profile.upsert({ where: { id: 1 }, update: {}, create: { id: 1 } });
}
