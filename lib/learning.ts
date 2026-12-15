import { db } from "@/lib/db";
import { getProfileId } from "@/lib/profile";

const WINDOW_DAYS = 14;
const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Zayıf konu puanı (PLAN.md "Öğrenme motoru" 2): son 14 gündeki hatalar,
 * yeni hatalar daha ağır sayılır (bugün 1.0 → 14 gün önce ~0.07).
 * "Bu düzeltme yanlış" diye işaretlenen hatalar sayılmaz.
 */
export async function getWeakTopicScores(now = new Date()) {
  const since = new Date(now.getTime() - WINDOW_DAYS * DAY_MS);
  const mistakes = await db.mistake.findMany({
    where: { profileId: await getProfileId(), createdAt: { gte: since }, flaggedWrong: false },
    select: { type: true, createdAt: true },
  });

  const scores = new Map<string, number>();
  for (const m of mistakes) {
    const ageDays = (now.getTime() - m.createdAt.getTime()) / DAY_MS;
    const weight = (WINDOW_DAYS - ageDays) / WINDOW_DAYS;
    scores.set(m.type, (scores.get(m.type) ?? 0) + Math.max(weight, 0));
  }

  return [...scores.entries()]
    .map(([type, score]) => ({ type, score }))
    .sort((a, b) => b.score - a.score);
}

/** En zayıf N konu (hata türü anahtarları). */
export async function getWeakTopics(limit = 3) {
  return (await getWeakTopicScores()).slice(0, limit).map((s) => s.type);
}
