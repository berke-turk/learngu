import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import { createRequire } from "node:module";
import path from "node:path";
import { after, before, test } from "node:test";
import type { PrismaClient } from "@/lib/generated/prisma/client";
import { createStore, MODEL_NAMES } from "../mobile/src/engine/store";

/**
 * Telefondaki veritabanı (mobile/src/engine/store.ts) gerçek Prisma + SQLite ile aynı sonucu vermeli:
 * aynı işlemler ikisinde de çalıştırılır, dönen kayıtlar karşılaştırılır.
 */
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "learngu-test-"));
let real: PrismaClient;
const memory = { data: null as string | null };
const storage = { read: async () => memory.data, write: async (d: string) => void (memory.data = d) };
const store = createStore(storage);
const phone = store.db as unknown as PrismaClient;

before(async () => {
  const file = path.join(dir, "test.db");
  // Tür dosyası olmayan yerel paket: yalnızca geçişleri uygulamak için
  const Database = createRequire(path.resolve("package.json"))("better-sqlite3") as new (f: string) => { exec(sql: string): void; close(): void };
  const sqlite = new Database(file);
  const migrations = path.join("prisma", "migrations");
  for (const m of fs.readdirSync(migrations).sort()) {
    const sql = path.join(migrations, m, "migration.sql");
    if (fs.existsSync(sql)) sqlite.exec(fs.readFileSync(sql, "utf8"));
  }
  sqlite.close();
  process.env.DATABASE_URL = `file:${file}`;
  real = (await import("@/lib/db")).db;
});
after(async () => {
  await real.$disconnect();
  fs.rmSync(dir, { recursive: true, force: true });
});

/** Oluşturma anı iki tarafta milisaniye farklıdır; geri kalan her alan eşit olmalı. */
const clean = (v: unknown): unknown =>
  Array.isArray(v)
    ? v.map(clean)
    : v instanceof Date
      ? v.toISOString()
      : v && typeof v === "object"
        ? Object.fromEntries(
            Object.entries(v)
              .filter(([k]) => !["createdAt", "updatedAt", "lastUsedAt"].includes(k))
              .sort(([a], [b]) => a.localeCompare(b))
              .map(([k, x]) => [k, clean(x)]),
          )
        : v;

async function same(name: string, run: (db: PrismaClient) => Promise<unknown>) {
  const result = async (db: PrismaClient) => {
    try {
      return clean(await run(db));
    } catch (e) {
      const code = (e as { code?: string }).code;
      if (!code) throw e;
      return `hata ${code}`;
    }
  };
  assert.deepEqual(await result(phone), await result(real), name);
}

const day = (n: number) => new Date(Date.UTC(2026, 0, n));

test("aynı işlemler aynı sonucu verir", async () => {
  await same("profil", (db) => db.profile.create({ data: { name: "A", targetLanguage: "de", nativeLanguage: "tr" } }));
  await same("ikinci profil", (db) => db.profile.create({ data: { name: "B" } }));
  for (const [i, front] of ["der Hund", "die Katze", "gehen", "gut"].entries()) {
    await same(front, (db) =>
      db.card.create({ data: { profileId: 1, front, back: `b${i}`, source: "manual", due: day(i + 1), state: i % 3, reps: i, lapses: 3 - i, stability: i * 10 } }),
    );
  }
  await same("tekrar eden kart", (db) => db.card.create({ data: { profileId: 1, front: "gut", back: "x", source: "manual" } }));
  await same("öteki profilde aynı kart", (db) => db.card.create({ data: { profileId: 2, front: "gut", back: "x", source: "manual", due: day(1) } }));
  await same("bileşik anahtar", (db) => db.card.findUnique({ where: { profileId_front: { profileId: 1, front: "gut" } } }));
  await same("yok", (db) => db.card.findUnique({ where: { id: 99 } }));
  await same("başka profilin kartı", (db) => db.card.findUniqueOrThrow({ where: { id: 1, profileId: 2 } }));
  await same("süzme + sıralama + sınır", (db) =>
    db.card.findMany({ where: { profileId: 1, state: { in: [0, 1] }, due: { lte: day(3) } }, orderBy: [{ lapses: "desc" }, { due: "asc" }], take: 2 }),
  );
  await same("not / gt / lt", (db) => db.card.findMany({ where: { profileId: 1, state: { not: 0 }, reps: { gt: 0 }, stability: { lt: 25 } }, orderBy: { id: "asc" }, select: { front: true } }));
  await same("null ile sıralama", async (db) => {
    await db.card.update({ where: { id: 2 }, data: { lastReview: day(5) } });
    return db.card.findMany({ where: { profileId: 1 }, orderBy: [{ lastReview: "desc" }, { id: "asc" }], select: { id: true } });
  });
  await same("OR + null", (db) => db.card.findMany({ where: { profileId: 1, OR: [{ emoji: null }, { exampleTr: null }] }, orderBy: { id: "asc" }, select: { id: true } }));
  await same("null'a göre karşılaştırma", (db) => db.card.count({ where: { lastReview: { lt: day(9) } } }));
  await same("null alanda not", (db) => db.card.count({ where: { emoji: { not: "🐶" } } }));
  await same("toplu güncelleme", (db) => db.card.updateMany({ where: { profileId: 1, id: { in: [1, 2] } }, data: { due: day(9) } }));
  await same("grupla", async (db) => {
    const g = await db.card.groupBy({ by: ["state"], where: { profileId: 1 }, _count: { _all: true } });
    return g.sort((a, b) => a.state - b.state);
  });
  const key = { profileId_date_block: { profileId: 1, date: "2026-01-01", block: "vocab" } };
  for (const round of [1, 2]) {
    await same(`upsert + increment ${round}`, (db) =>
      db.studySession.upsert({ where: key, create: { profileId: 1, date: "2026-01-01", block: "vocab", minutes: 1 }, update: { minutes: { increment: 2 } } }),
    );
  }
  await same("çoklu ekleme", (db) =>
    db.mistake.createMany({
      data: ["a", "b", "b"].map((type) => ({ profileId: 1, original: "x", corrected: "y", type, explanationTr: "", source: "lesson" })),
    }),
  );
  await same("en sık hatalar", (db) =>
    db.mistake.groupBy({ by: ["type"], where: { profileId: 1, flaggedWrong: false }, _count: { _all: true }, orderBy: { _count: { type: "desc" } }, take: 1 }),
  );
  await same("tekrar zamanı", async (db) => {
    await db.mistake.update({ where: { id: 1 }, data: { reviewDue: day(1), reviewStage: 2 } });
    return db.mistake.findMany({ where: { profileId: 1, reviewStage: { lt: 5 }, OR: [{ reviewDue: { lte: day(2) } }, { reviewDue: null, createdAt: { lt: day(1) } }] } });
  });
  await same("metin arama", async (db) => {
    await db.conversation.create({ data: { profileId: 1, scenario: "s", messages: '[{"role":"user"}]' } });
    await db.conversation.create({ data: { profileId: 1, scenario: "s" } });
    return db.conversation.findMany({ where: { profileId: 1, messages: { contains: '"role":"user"' } } });
  });
  await same("etiket", async (db) => {
    const call = await db.aiCall.create({ data: { task: "other", provider: "openai", model: "m", prompt: "p", latencyMs: 1 }, select: { id: true } });
    const where = { callId_source_reason: { callId: call.id, source: "user", reason: "rating" } };
    const create = { callId: call.id, source: "user", reason: "rating", verdict: "good" };
    await db.aiLabel.upsert({ where, create, update: { verdict: "bad" } });
    await db.aiLabel.upsert({ where, create, update: { verdict: "bad" } });
    return db.aiLabel.findMany();
  });
  await same("işlem içinde oku ve yaz", (db) =>
    db.$transaction(async (tx) => {
      const p = await tx.profile.findUniqueOrThrow({ where: { id: 1 } });
      return tx.profile.update({ where: { id: 1 }, data: { levelProgress: p.levelProgress + 5 } });
    }),
  );
  await same("profil sayıları", (db) =>
    db.profile.findMany({ orderBy: { id: "asc" }, include: { _count: { select: { cards: true, lessons: true, conversations: true } } } }),
  );
  await same("olmayanı silme", (db) => db.card.delete({ where: { id: 77 } }));
  await same("profil silinince verisi de silinir", async (db) => {
    await db.profile.delete({ where: { id: 1 } });
    return [await db.card.count(), await db.mistake.count(), await db.studySession.count(), await db.conversation.count(), await db.aiCall.count()];
  });
});

test("veriler kapatıp açınca durur, tarihler tarih kalır", async () => {
  await store.flush();
  const again = createStore(storage).db as unknown as PrismaClient;
  const card = await again.card.findFirst({ where: { profileId: 2 } });
  assert.equal(card?.front, "gut");
  assert.ok(card?.due instanceof Date);
  const next = await again.card.create({ data: { profileId: 2, front: "neu", back: "yeni", source: "manual" } });
  assert.ok(next.id > card!.id, "silinen numaralar yeniden kullanılmaz");
});

test("telefondaki tablolar şemayla aynı", () => {
  const schema = fs.readFileSync("prisma/schema.prisma", "utf8");
  const models = [...schema.matchAll(/^model (\w+)/gm)].map((m) => m[1][0].toLowerCase() + m[1].slice(1));
  assert.deepEqual([...MODEL_NAMES].sort(), models.sort());
});

test("aynı anda gelen işlemler birbirini ezmez", async () => {
  const p = await phone.profile.create({ data: { name: "C" } });
  await Promise.all(
    Array.from({ length: 20 }, () =>
      phone.$transaction(async (tx) => {
        const now = await tx.profile.findUniqueOrThrow({ where: { id: p.id } });
        await tx.profile.update({ where: { id: p.id }, data: { levelProgress: now.levelProgress + 1 } });
      }),
    ),
  );
  assert.equal((await phone.profile.findUniqueOrThrow({ where: { id: p.id } })).levelProgress, 20);
});

test("yazma bitmeden gelen değişiklik kaybolmaz, yazılamazsa hata gizlenmez", async () => {
  const saved: string[] = [];
  let fail = false;
  const slow = createStore({
    read: async () => null,
    write: async (d) => {
      await new Promise((r) => setTimeout(r, 5));
      if (fail) throw new Error("depo dolu");
      saved.push(d);
    },
  });
  const db = slow.db as unknown as PrismaClient;
  await slow.flush(); // değişiklik yokken çağrılması sonraki yazmaları kilitlememeli
  assert.equal(saved.length, 0);
  await db.profile.create({ data: { name: "ilk" } });
  const first = slow.flush();
  await db.profile.create({ data: { name: "arada" } });
  await first;
  assert.match(saved.at(-1)!, /arada/);
  fail = true;
  await db.profile.create({ data: { name: "son" } });
  await assert.rejects(slow.flush(), /depo dolu/);
  fail = false;
  await slow.flush();
  assert.match(saved.at(-1)!, /son/);
});
