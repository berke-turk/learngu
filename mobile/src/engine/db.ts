import type { PrismaClient } from "@/lib/generated/prisma/client";
import { createStore } from "./store";
import { idbStorage } from "./storage";

/**
 * lib/db.ts'in telefondaki karşılığı: aynı arayüz (Prisma'nın uygulamada kullanılan kısmı), veriler
 * telefonda IndexedDB'de. Gerçek Prisma + SQLite ile aynı sonucu verdiği tests/mobile-db.test.ts ile denetlenir.
 */
export const store = createStore(idbStorage);
export const db = store.db as unknown as PrismaClient;
