import "server-only";
import { dayKey } from "@/lib/dates";
import { db } from "@/lib/db";
import { normalize } from "@/lib/lesson-quality";
import type { AnswerResult } from "@/lib/lesson-types";
import { applyTest } from "@/lib/level";
import { MASTERED_STAGE, nextReview } from "@/lib/mistake-review-rules";
import { getProfile } from "@/lib/profile";
import type { LessonDraft } from "@/lib/prompts/lesson";
import { markBlockCompleted } from "@/lib/study";
import { UserError } from "@/lib/user-error";
import { gradeTest, type StoredTestQuestion } from "@/lib/weekly-test-rules";
import type { TestReviewItem, WeeklyResultDTO, WeeklyTestDTO, WeeklyTestStateDTO } from "@/lib/weekly-test-types";

/**
 * Haftalık sınav. Soruları model üretmez; öğrencinin kendi kelimelerinden, hatalarından ve ders
 * alıştırmalarından seçilir. Böylece her dilde çalışır, cevap anahtarı güvenilirdir ve asıl soruyu
 * ölçer: bu hafta çalışılan, günler sonra hâlâ hatırlanıyor mu?
 */
const MIX = { word: 9, mistake: 5, lesson: 6 } as const;
export const MIN_QUESTIONS = 8;
/** Seviyeye sayılan iki sınav arasında en az bu kadar gün. */
const COUNT_EVERY_DAYS = 6;
const LESSON_DAYS = 21;
const DAY_MS = 86_400_000;

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

async function collect(profileId: number, now: Date) {
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  const [cards, mistakes, lessons] = await Promise.all([
    // Bugün ilk kez görülen kelime sorulmaz: ezber değil, kalıcılık ölçülür
    db.card.findMany({
      where: { profileId, reps: { gt: 0 }, firstReviewedAt: { lt: today } },
      orderBy: { lastReview: "desc" },
      take: 60,
    }),
    db.mistake.findMany({
      where: { profileId, flaggedWrong: false, reviewStage: { lt: MASTERED_STAGE }, createdAt: { lt: today } },
      orderBy: { createdAt: "desc" },
      take: 60,
    }),
    db.lesson.findMany({
      where: { profileId, score: { not: null }, createdAt: { gte: new Date(now.getTime() - LESSON_DAYS * DAY_MS), lt: today } },
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
  ]);

  const words: StoredTestQuestion[] = cards.map((c) => ({
    kind: "word",
    prompt: c.back,
    options: [],
    emoji: c.emoji || null,
    answer: c.front,
    cardId: c.id,
  }));

  const seen = new Set<string>();
  const fixes: StoredTestQuestion[] = [];
  for (const m of mistakes) {
    const key = normalize(m.corrected);
    if (!key || key === normalize(m.original) || m.corrected.length > 120 || m.original.includes("___") || seen.has(key)) continue;
    seen.add(key);
    fixes.push({ kind: "mistake", prompt: m.original, options: [], emoji: null, answer: m.corrected, mistakeId: m.id });
  }

  // Derste yanlış yapılan alıştırmalar önce
  const wrong: StoredTestQuestion[] = [];
  const right: StoredTestQuestion[] = [];
  for (const l of lessons) {
    const content = JSON.parse(l.content) as { draft: LessonDraft; answers?: Record<number, AnswerResult>; flags?: number[] };
    content.draft.exercises.forEach((ex, i) => {
      if (ex.kind === "translate" || content.flags?.includes(i)) return;
      const q: StoredTestQuestion = {
        kind: ex.kind === "multiple_choice" ? "choice" : "blank",
        prompt: ex.prompt,
        options: ex.kind === "multiple_choice" ? shuffle(ex.options) : [],
        emoji: null,
        answer: ex.answer,
      };
      (content.answers?.[i]?.correct ? right : wrong).push(q);
    });
  }
  return { words: shuffle(words), fixes: shuffle(fixes), lesson: [...shuffle(wrong), ...shuffle(right)] };
}

function compose(pool: Awaited<ReturnType<typeof collect>>): StoredTestQuestion[] {
  const total = MIX.word + MIX.mistake + MIX.lesson;
  const groups = [pool.words, pool.fixes, pool.lesson];
  const picked = [
    pool.words.slice(0, MIX.word),
    pool.fixes.slice(0, MIX.mistake),
    pool.lesson.slice(0, MIX.lesson),
  ];
  // Bir kaynak eksikse diğerleriyle tamamla
  for (let g = 0; g < groups.length; g++) {
    while (picked.flat().length < total && picked[g].length < groups[g].length) picked[g].push(groups[g][picked[g].length]);
  }
  return shuffle(picked.flat());
}

/** Son sayılan sınavdan bu yana yeterince gün geçti mi? */
async function countWindow(profileId: number, now: Date) {
  const last = await db.weeklyTest.findFirst({
    where: { profileId, counted: true },
    orderBy: { finishedAt: "desc" },
    select: { finishedAt: true },
  });
  const next = last?.finishedAt ? new Date(last.finishedAt.getTime() + COUNT_EVERY_DAYS * DAY_MS) : null;
  return { counts: !next || next <= now, next: next && next > now ? next : null };
}

export async function getWeeklyTestState(now = new Date()): Promise<WeeklyTestStateDTO> {
  const profile = await getProfile();
  const [pool, window, history] = await Promise.all([
    collect(profile.id, now),
    countWindow(profile.id, now),
    db.weeklyTest.findMany({
      where: { profileId: profile.id, score: { not: null } },
      orderBy: { finishedAt: "desc" },
      take: 12,
    }),
  ]);
  const available = compose(pool).length;
  return {
    ready: available >= MIN_QUESTIONS,
    available,
    minimum: MIN_QUESTIONS,
    counts: window.counts,
    nextCountedAt: window.next?.toISOString() ?? null,
    history: history.map((t) => ({
      id: t.id,
      date: t.date,
      score: t.score!,
      levelBefore: t.levelBefore,
      levelAfter: t.levelAfter ?? t.levelBefore,
      counted: t.counted,
    })),
  };
}

export async function startWeeklyTest(now = new Date()): Promise<WeeklyTestDTO> {
  const profile = await getProfile();
  const questions = compose(await collect(profile.id, now));
  if (questions.length < MIN_QUESTIONS) throw new UserError("testNotReady", 409);
  // Yarıda bırakılan sınavlar birikmesin
  await db.weeklyTest.deleteMany({ where: { profileId: profile.id, score: null } });
  const t = await db.weeklyTest.create({
    data: { profileId: profile.id, date: dayKey(now), questions: JSON.stringify(questions), levelBefore: profile.cefrLevel },
  });
  return {
    id: t.id,
    questions: questions.map(({ kind, prompt, options, emoji }) => ({ kind, prompt, options, emoji })),
  };
}

export async function submitWeeklyTest(id: number, answers: string[], now = new Date()): Promise<WeeklyResultDTO> {
  const profile = await getProfile();
  const test = await db.weeklyTest.findUniqueOrThrow({ where: { id, profileId: profile.id } });
  if (test.score !== null) throw new UserError("testAlreadyDone", 409);
  const questions = JSON.parse(test.questions) as StoredTestQuestion[];
  const review: TestReviewItem[] = questions.map((q, i) => {
    const given = (answers[i] ?? "").slice(0, 300);
    const { kind, prompt, options, emoji, answer } = q;
    return { kind, prompt, options, emoji, answer, given, points: gradeTest(q, given) };
  });
  const ratio = review.reduce((n, r) => n + r.points, 0) / Math.max(1, review.length);
  const score = Math.round(ratio * 100);

  const { counts } = await countWindow(profile.id, now);
  const before = { level: profile.cefrLevel, progress: profile.levelProgress };
  const after = counts ? applyTest(before, ratio) : { ...before, leveledUp: false };

  // Yanlışlar hemen tekrar sırasına girer: sınav da öğretsin
  const missed = questions.filter((_, i) => review[i].points < 1);
  const cardIds = missed.flatMap((q) => (q.cardId ? [q.cardId] : []));
  const mistakeIds = missed.flatMap((q) => (q.mistakeId ? [q.mistakeId] : []));
  await db.$transaction([
    db.weeklyTest.update({
      where: { id },
      data: { answers: JSON.stringify(review.map((r) => r.given)), score, levelAfter: after.level, counted: counts, finishedAt: now },
    }),
    db.card.updateMany({ where: { profileId: profile.id, id: { in: cardIds }, due: { gt: now } }, data: { due: now } }),
    db.mistake.updateMany({
      where: { profileId: profile.id, id: { in: mistakeIds } },
      data: { reviewStage: 0, reviewDue: nextReview(0, false, now).due },
    }),
    db.profile.update({ where: { id: profile.id }, data: { cefrLevel: after.level, levelProgress: after.progress } }),
  ]);
  await markBlockCompleted("test", now);
  return {
    id,
    score,
    levelBefore: before.level,
    levelAfter: after.level,
    leveledUp: after.leveledUp,
    progress: after.progress,
    counted: counts,
    review,
  };
}

/** Bugün ekranı: sınav önerilsin mi (yeterli malzeme var ve son sayılan sınavın üstünden 6 gün geçti)? */
export async function weeklyTestDue(now = new Date()): Promise<boolean> {
  const profile = await getProfile();
  // Yeni profilde ilk hafta sınav çıkmaz
  if (now.getTime() - profile.createdAt.getTime() < COUNT_EVERY_DAYS * DAY_MS) return false;
  const { counts } = await countWindow(profile.id, now);
  return counts && compose(await collect(profile.id, now)).length >= MIN_QUESTIONS;
}
