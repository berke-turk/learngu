import "server-only";
import { createEmptyCard, fsrs, generatorParameters, Rating, type Card as FsrsCard, type Grade } from "ts-fsrs";
import { callAI } from "@/lib/ai";
import type { Card } from "@/lib/generated/prisma/client";
import { db, getProfile } from "@/lib/db";
import type { CardDTO, QueueDTO } from "@/lib/card-types";
import { buildCardPrompt, CardSchema } from "@/lib/prompts/card";
import { markBlockCompleted } from "@/lib/study";
import { getLanguage } from "@/lib/languages";
import type { Messages } from "@/lib/i18n";
import { getT } from "@/lib/i18n/server";

/** Günde en fazla bu kadar yeni kart (PLAN.md "Öğrenme motoru" 4). */
export const DAILY_NEW_LIMIT = 30;
/** Başka kart kalmayınca, birkaç dakika sonra sırası gelecek öğrenme kartlarını öne al. */
const LEARN_AHEAD_MS = 20 * 60 * 1000;

const scheduler = fsrs(generatorParameters({ enable_fuzz: true, request_retention: 0.9 }));

const State = { New: 0, Learning: 1, Review: 2, Relearning: 3 } as const;

function startOfToday(now = new Date()) {
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  return d;
}

function toFsrs(c: Card): FsrsCard {
  return {
    due: c.due,
    stability: c.stability,
    difficulty: c.difficulty,
    scheduled_days: c.scheduledDays,
    learning_steps: c.learningSteps,
    reps: c.reps,
    lapses: c.lapses,
    state: c.state as FsrsCard["state"],
    last_review: c.lastReview ?? undefined,
  };
}

function formatInterval(from: Date, to: Date, u: Messages["interval"]) {
  const min = Math.max(1, Math.round((to.getTime() - from.getTime()) / 60000));
  if (min < 60) return `${min} ${u.min}`;
  const hours = Math.round(min / 60);
  if (hours < 24) return `${hours} ${u.h}`;
  const days = Math.round(hours / 24);
  if (days < 31) return `${days} ${u.day}`;
  const months = Math.round(days / 30);
  if (months < 12) return `${months} ${u.month}`;
  return `${(days / 365).toFixed(1)} ${u.year}`;
}

function toDTO(c: Card, now: Date, u: Messages["interval"]): CardDTO {
  const preview = scheduler.repeat(toFsrs(c), now);
  const grades = [Rating.Again, Rating.Hard, Rating.Good, Rating.Easy] as Grade[];
  const intervals = Object.fromEntries(
    grades.map((g) => [g, formatInterval(now, preview[g].card.due, u)]),
  ) as CardDTO["intervals"];
  return { id: c.id, front: c.front, back: c.back, example: c.example, source: c.source, state: c.state, intervals };
}

/** Sıradaki kart ve sayaçlar. Öncelik: öğrenme → tekrar → yeni → (öne alınan) öğrenme. */
export async function getQueue(now = new Date()): Promise<QueueDTO> {
  const today = startOfToday(now);
  const [learningDue, reviewDue, newToday, newAvailable, totalCards] = await Promise.all([
    db.card.findMany({
      where: { state: { in: [State.Learning, State.Relearning] }, due: { lte: now } },
      orderBy: { due: "asc" },
    }),
    db.card.findMany({ where: { state: State.Review, due: { lte: now } }, orderBy: { due: "asc" } }),
    db.card.count({ where: { firstReviewedAt: { gte: today } } }),
    db.card.count({ where: { state: State.New } }),
    db.card.count(),
  ]);

  const newBudget = Math.max(0, DAILY_NEW_LIMIT - newToday);
  const newCount = Math.min(newBudget, newAvailable);

  let next: Card | null = learningDue[0] ?? reviewDue[0] ?? null;
  if (!next && newCount > 0) {
    next = await db.card.findFirst({ where: { state: State.New }, orderBy: { createdAt: "asc" } });
  }
  if (!next) {
    next = await db.card.findFirst({
      where: {
        state: { in: [State.Learning, State.Relearning] },
        due: { lte: new Date(now.getTime() + LEARN_AHEAD_MS) },
      },
      orderBy: { due: "asc" },
    });
  }

  let nextDueAt: string | null = null;
  if (!next) {
    const upcoming = await db.card.findFirst({
      where: { state: { not: State.New } },
      orderBy: { due: "asc" },
      select: { due: true },
    });
    nextDueAt = upcoming?.due.toISOString() ?? null;
  }

  return {
    card: next ? toDTO(next, now, (await getT()).interval) : null,
    counts: { learning: learningDue.length, review: reviewDue.length, new: newCount },
    newToday,
    newLimit: DAILY_NEW_LIMIT,
    nextDueAt,
    totalCards,
  };
}

/** Kartı puanla (1 Tekrar, 2 Zor, 3 İyi, 4 Kolay) ve bir sonraki tekrarı planla. */
export async function reviewCard(id: number, rating: 1 | 2 | 3 | 4, now = new Date()) {
  const card = await db.card.findUniqueOrThrow({ where: { id } });
  const { card: next } = scheduler.next(toFsrs(card), now, rating as Grade);
  await db.card.update({
    where: { id },
    data: {
      due: next.due,
      stability: next.stability,
      difficulty: next.difficulty,
      scheduledDays: next.scheduled_days,
      learningSteps: next.learning_steps,
      reps: next.reps,
      lapses: next.lapses,
      state: next.state,
      lastReview: now,
      firstReviewedAt: card.firstReviewedAt ?? now,
    },
  });
  const queue = await getQueue(now);
  // Bugünlük kart kalmadıysa kelime bloğu tamamlandı
  if (!queue.card) await markBlockCompleted("vocab", now);
  return queue;
}

/**
 * Kelime ekle. Anlam (back) verilmezse yapay zekâ Türkçe anlamı ve örnek cümleyi doldurur;
 * verilirse (ör. okuma metnindeki anahtar kelime) model çağrılmaz.
 */
export async function addCard(word: string, opts: { source?: string; back?: string; example?: string } = {}) {
  let front = word.trim();
  let back = opts.back?.trim() ?? "";
  let example = opts.example?.trim() ?? "";
  if (!back) {
    const profile = await getProfile();
    const { system, prompt } = buildCardPrompt(word, profile.cefrLevel, getLanguage(profile.nativeLanguage));
    const draft = await callAI(prompt, CardSchema, { model: "fast", maxTokens: 800, system, task: "cards.draft" });
    front = draft.front.trim() || front;
    back = draft.back.trim();
    example = example || draft.example.trim();
  }

  const existing = await db.card.findUnique({ where: { front } });
  if (existing) return { card: existing, created: false };

  const fresh = createEmptyCard(new Date());
  const card = await db.card.create({
    data: { front, back, example, source: opts.source ?? "manual", due: fresh.due },
  });
  return { card, created: true };
}

export async function deleteCard(id: number) {
  await db.card.delete({ where: { id } });
}
