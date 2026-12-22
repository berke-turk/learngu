import { db } from "@/lib/db";
import { MASTERED_STAGE, weaknessWeight } from "@/lib/mistake-review-rules";
import { getProfileId } from "@/lib/profile";

const WINDOW_DAYS = 14;
const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Zayıf konu puanı (PLAN.md "Öğrenme motoru" 2): son 14 gündeki hatalar,
 * yeni hatalar daha ağır sayılır (bugün 1.0 → 14 gün önce ~0.07).
 * "Bu düzeltme yanlış" diye işaretlenen hatalar sayılmaz; "Hatalarını düzelt"te doğru yapılanlar giderek azalır.
 */
export async function getWeakTopicScores(now = new Date()) {
  const since = new Date(now.getTime() - WINDOW_DAYS * DAY_MS);
  const mistakes = await db.mistake.findMany({
    where: { profileId: await getProfileId(), createdAt: { gte: since }, flaggedWrong: false, reviewStage: { lt: MASTERED_STAGE } },
    select: { type: true, createdAt: true, reviewStage: true },
  });

  const scores = new Map<string, number>();
  for (const m of mistakes) {
    const ageDays = (now.getTime() - m.createdAt.getTime()) / DAY_MS;
    const weight = ((WINDOW_DAYS - ageDays) / WINDOW_DAYS) * weaknessWeight(m.reviewStage);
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

/**
 * Şu an öğrenilen kelimeler: okuma metni ve konuşma koçu bunları bağlam içinde yeniden kullanır.
 * Önce öğrenilme aşamasındakiler, sonra en çok unutulanlar.
 */
export async function getLearningWords(limit = 8): Promise<string[]> {
  const cards = await db.card.findMany({
    where: { profileId: await getProfileId(), reps: { gt: 0 }, stability: { lt: 21 } },
    orderBy: [{ lapses: "desc" }, { lastReview: "desc" }],
    take: limit,
    select: { front: true },
  });
  return cards.map((c) => c.front);
}
