import { PrismaClientKnownRequestError } from "../shims/prisma-client";
import type { Storage } from "./storage";

/**
 * Prisma'nın uygulamada kullanılan kısmını bellekte çalıştıran küçük veritabanı; her değişiklik tek
 * parça olarak kalıcı depoya yazılır (bir kişinin yıllarca verisi birkaç MB'tır).
 * Yaklaşım korayaclan'ın Android sürümünden: https://github.com/korayaclan/learngu
 * Desteklenmeyen bir sorgu sessizce yanlış sonuç vermez, hata fırlatır.
 */
type Row = Record<string, unknown>;
type Where = Record<string, unknown>;
type Args = {
  where?: Where;
  data?: Row | Row[];
  select?: Row;
  include?: Row;
  orderBy?: Row | Row[];
  take?: number;
  by?: string[];
  create?: Row;
  update?: Row;
  _count?: unknown;
};

/** Alan varsayılanları (prisma/schema.prisma). `now`: oluşturma anı. */
const NOW = Symbol("now");
const child = { profileId: "profile" };
const MODELS: Record<string, { defaults: Row; dates: string[]; unique: string[][]; parents?: Record<string, string>; touch?: boolean }> = {
  profile: {
    defaults: {
      name: "", avatar: "🙂", nativeLanguage: null, targetLanguage: "en", cefrLevel: "A2", levelProgress: 0, dailyGoalMinutes: 180,
      streakDays: 0, lastStudyDate: null, placementDone: false, placementAt: null, placementResult: null, lastUsedAt: NOW,
    },
    dates: ["lastStudyDate", "placementAt", "lastUsedAt"],
    unique: [],
    touch: true,
  },
  studySession: { defaults: { minutes: 0, completed: false }, dates: [], unique: [["profileId", "date", "block"]], parents: child },
  mistake: {
    defaults: { flaggedWrong: false, conversationId: null, aiCallId: null, reviewStage: 0, reviewDue: null, reviewedAt: null },
    dates: ["reviewDue", "reviewedAt"],
    unique: [],
    parents: child,
  },
  card: {
    defaults: {
      example: "", exampleTr: null, emoji: null, due: NOW, stability: 0, difficulty: 0, elapsedDays: 0, scheduledDays: 0,
      learningSteps: 0, reps: 0, lapses: 0, state: 0, lastReview: null, firstReviewedAt: null,
    },
    dates: ["due", "lastReview", "firstReviewedAt"],
    unique: [["profileId", "front"]],
    parents: child,
  },
  conversation: { defaults: { kind: "chat", messages: "[]", score: null, feedbackSummary: null }, dates: [], unique: [], parents: child, touch: true },
  lesson: { defaults: { score: null, aiCallId: null }, dates: [], unique: [], parents: child },
  reading: { defaults: { score: null, aiCallId: null }, dates: [], unique: [], parents: child },
  writing: { defaults: {}, dates: [], unique: [], parents: child },
  weeklyTest: {
    defaults: { answers: null, score: null, levelAfter: null, counted: false, finishedAt: null },
    dates: ["finishedAt"],
    unique: [],
    parents: child,
  },
  aiCall: { defaults: { system: "", history: "[]", output: null, error: null }, dates: [], unique: [] },
  aiLabel: {
    defaults: { corrected: null },
    dates: [],
    unique: [["callId", "source", "reason"]],
    parents: { callId: "aiCall" },
    touch: true,
  },
};
export const MODEL_NAMES = Object.keys(MODELS);
/** `_count` için ilişki adları */
const RELATIONS: Record<string, string> = { cards: "card", lessons: "lesson", conversations: "conversation" };
/** Eğitim kayıtları telefonda sınırsız büyümesin: etiketsiz en eski çağrılar silinir. */
const MAX_AI_CALLS = 300;

const raw = (v: unknown) => (v instanceof Date ? v.getTime() : v === undefined ? null : v) as number | string | boolean | null;

function matchValue(value: unknown, cond: unknown): boolean {
  if (cond === undefined) return true;
  if (cond === null || cond instanceof Date || typeof cond !== "object") return raw(value) === raw(cond);
  const v = raw(value);
  return Object.entries(cond as Row).every(([op, arg]) => {
    if (arg === undefined) return true;
    const a = raw(arg);
    switch (op) {
      case "equals": return v === a;
      // SQL gibi: null hiçbir karşılaştırmaya girmez
      case "not": return a === null ? v !== null : v !== null && v !== a;
      case "in": return v !== null && (arg as unknown[]).some((x) => raw(x) === v);
      case "contains": return typeof v === "string" && v.toLowerCase().includes(String(a).toLowerCase());
      case "lt": return v !== null && a !== null && v < a;
      case "lte": return v !== null && a !== null && v <= a;
      case "gt": return v !== null && a !== null && v > a;
      case "gte": return v !== null && a !== null && v >= a;
      default: throw new Error(`Desteklenmeyen koşul: ${op}`);
    }
  });
}

function matches(row: Row, where: Where = {}): boolean {
  return Object.entries(where).every(([k, cond]) => {
    if (k === "OR") return (cond as Where[]).some((w) => matches(row, w));
    if (k === "AND") return (Array.isArray(cond) ? cond : [cond as Where]).every((w) => matches(row, w));
    // Bileşik tekil anahtar: { profileId_front: { profileId, front } }
    if (k.includes("_")) return matches(row, cond as Where);
    return matchValue(row[k], cond);
  });
}

function sorted(rows: Row[], orderBy?: Row | Row[]): Row[] {
  const specs = (Array.isArray(orderBy) ? orderBy : orderBy ? [orderBy] : []).flatMap((o) => Object.entries(o));
  if (!specs.length) return rows;
  return [...rows].sort((a, b) => {
    for (const [field, dir] of specs) {
      const x = raw(a[field]);
      const y = raw(b[field]);
      if (x === y) continue;
      // SQLite: null en küçüktür
      const less = x === null || (y !== null && x < y);
      return less === (dir === "asc") ? -1 : 1;
    }
    return 0;
  });
}

export function createStore(storage: Storage) {
  let tables: Record<string, Row[]> = {};
  let ids: Record<string, number> = {};
  const reset = () => {
    tables = Object.fromEntries(MODEL_NAMES.map((n) => [n, []]));
    ids = Object.fromEntries(MODEL_NAMES.map((n) => [n, 1]));
  };
  reset();

  function restore(json: string) {
    const data = JSON.parse(json) as { tables: Record<string, Row[]>; ids: Record<string, number> };
    reset();
    for (const n of MODEL_NAMES) {
      const { dates, defaults } = MODELS[n];
      tables[n] = (data.tables[n] ?? []).map((r) => {
        // Yeni sürümle gelen alanlar varsayılanla dolar
        const row: Row = { ...Object.fromEntries(Object.entries(defaults).filter(([, v]) => v !== NOW)), ...r };
        for (const d of [...dates, "createdAt", "updatedAt"]) if (typeof row[d] === "string") row[d] = new Date(row[d] as string);
        return row;
      });
      ids[n] = Math.max(data.ids[n] ?? 1, 1 + tables[n].reduce((m, r) => Math.max(m, r.id as number), 0));
    }
  }

  const ready = storage.read().then((json) => {
    if (json) restore(json);
  });

  let dirty = false;
  let writing: Promise<void> | null = null;
  /**
   * Bekleyen değişiklikleri kalıcı depoya yazar. Yazma sürerken gelen değişiklikler tek yazmada birleşir.
   * Dönen söz çözüldüğünde o ana kadarki her şey yazılmıştır; yazılamazsa hata fırlatır (veri kaybı gizlenmez).
   */
  function flush(): Promise<void> {
    if (!dirty && !writing) return Promise.resolve();
    writing ??= (async () => {
      try {
        while (dirty) {
          dirty = false;
          try {
            await storage.write(JSON.stringify({ tables, ids }));
          } catch (err) {
            dirty = true;
            throw err;
          }
        }
      } finally {
        writing = null;
      }
    })();
    return writing;
  }
  function changed() {
    dirty = true;
  }

  function pick(name: string, row: Row, args: Args): Row {
    const out: Row = {};
    for (const [k, v] of Object.entries(row)) if (!args.select || args.select[k]) out[k] = v instanceof Date ? new Date(v) : v;
    const counts = (args.include?._count as { select: Row } | undefined)?.select;
    if (counts) {
      out._count = Object.fromEntries(
        Object.keys(counts).map((rel) => [rel, tables[RELATIONS[rel]].filter((r) => r[`${name}Id`] === row.id).length]),
      );
    }
    return out;
  }

  function insert(name: string, data: Row): Row {
    const m = MODELS[name];
    const now = new Date();
    const row: Row = { id: ids[name] };
    for (const [k, v] of Object.entries(m.defaults)) row[k] = v === NOW ? now : v;
    row.createdAt = now;
    if (m.touch) row.updatedAt = now;
    for (const [k, v] of Object.entries(data)) if (v !== undefined) row[k] = v;
    for (const key of m.unique) {
      if (tables[name].some((r) => key.every((f) => raw(r[f]) === raw(row[f])))) {
        throw new PrismaClientKnownRequestError(`Unique constraint failed: ${key.join(", ")}`, "P2002");
      }
    }
    ids[name]++;
    tables[name].push(row);
    if (name === "aiCall" && tables.aiCall.length > MAX_AI_CALLS) {
      const labelled = new Set(tables.aiLabel.map((l) => l.callId));
      const i = tables.aiCall.findIndex((c) => !labelled.has(c.id));
      if (i >= 0) tables.aiCall.splice(i, 1);
    }
    changed();
    return row;
  }

  function patch(name: string, row: Row, data: Row) {
    for (const [k, v] of Object.entries(data)) {
      if (v === undefined) continue;
      const inc = v && typeof v === "object" && !(v instanceof Date) ? (v as { increment?: number }).increment : undefined;
      row[k] = inc === undefined ? v : (row[k] as number) + inc;
    }
    if (MODELS[name].touch) row.updatedAt = new Date();
    changed();
    return row;
  }

  function remove(name: string, gone: Row[]) {
    if (!gone.length) return;
    const dead = new Set(gone);
    const deadIds = new Set(gone.map((r) => r.id));
    tables[name] = tables[name].filter((r) => !dead.has(r));
    // onDelete: Cascade
    for (const other of MODEL_NAMES) {
      for (const [field, parent] of Object.entries(MODELS[other].parents ?? {})) {
        if (parent === name) remove(other, tables[other].filter((r) => deadIds.has(r[field])));
      }
    }
    changed();
  }

  function model(name: string) {
    const find = (args: Args = {}) => {
      const rows = sorted(tables[name].filter((r) => matches(r, args.where)), args.orderBy);
      return args.take === undefined ? rows : rows.slice(0, args.take);
    };
    const one = (args: Args) => {
      const row = find(args)[0];
      if (!row) throw new PrismaClientKnownRequestError(`No ${name} found`, "P2025");
      return row;
    };
    const first = async (args: Args = {}) => {
      await ready;
      const row = find(args)[0];
      return row ? pick(name, row, args) : null;
    };
    return {
      findUnique: first,
      findFirst: first,
      async findUniqueOrThrow(args: Args) {
        await ready;
        return pick(name, one(args), args);
      },
      async findMany(args: Args = {}) {
        await ready;
        return find(args).map((r) => pick(name, r, args));
      },
      async count(args: Args = {}) {
        await ready;
        return find(args).length;
      },
      async create(args: Args) {
        await ready;
        return pick(name, insert(name, args.data as Row), args);
      },
      async createMany(args: Args) {
        await ready;
        const list = args.data as Row[];
        for (const d of list) insert(name, d);
        return { count: list.length };
      },
      async update(args: Args) {
        await ready;
        return pick(name, patch(name, one(args), args.data as Row), args);
      },
      async updateMany(args: Args) {
        await ready;
        const rows = find(args);
        for (const r of rows) patch(name, r, args.data as Row);
        return { count: rows.length };
      },
      async upsert(args: Args) {
        await ready;
        const row = find(args)[0];
        return pick(name, row ? patch(name, row, args.update!) : insert(name, args.create!), args);
      },
      async delete(args: Args) {
        await ready;
        const row = one(args);
        remove(name, [row]);
        return pick(name, row, args);
      },
      async deleteMany(args: Args = {}) {
        await ready;
        const rows = find(args);
        remove(name, rows);
        return { count: rows.length };
      },
      async groupBy({ by, where, orderBy, take }: Args) {
        await ready;
        const groups = new Map<string, { key: Row; count: number }>();
        for (const r of find({ where })) {
          const key = Object.fromEntries(by!.map((f) => [f, r[f]]));
          const g = groups.get(JSON.stringify(key)) ?? { key, count: 0 };
          g.count++;
          groups.set(JSON.stringify(key), g);
        }
        const out = [...groups.values()];
        const dir = Object.values((orderBy as { _count?: Row } | undefined)?._count ?? {})[0];
        if (dir) out.sort((a, b) => (dir === "asc" ? a.count - b.count : b.count - a.count));
        return out.slice(0, take).map((g) => ({ ...g.key, _count: { _all: g.count } }));
      },
    };
  }

  const models = Object.fromEntries(MODEL_NAMES.map((n) => [n, model(n)]));
  let queue: Promise<unknown> = Promise.resolve();
  const db = {
    ...models,
    /** Fonksiyonlu işlemler sırayla çalışır: aynı anda gelen iki cevap birbirini ezmesin. */
    $transaction(arg: Promise<unknown>[] | ((tx: typeof models) => Promise<unknown>)) {
      if (Array.isArray(arg)) return Promise.all(arg);
      const run = queue.then(() => arg(models));
      queue = run.catch(() => undefined);
      return run;
    },
    async $disconnect() {
      await flush();
    },
  };
  return { db, flush, ready };
}
