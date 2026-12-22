import "server-only";
import { db } from "@/lib/db";
import { getLocale } from "@/lib/i18n/server";
import { normalize } from "@/lib/lesson-quality";
import { MASTERED_STAGE, nextReview } from "@/lib/mistake-review-rules";
import type { MistakeReviewDTO, MistakeReviewItem } from "@/lib/mistake-review-types";
import { mistakeLabel } from "@/lib/mistake-types";
import { getProfileId } from "@/lib/profile";

/** Bir oturumda en fazla bu kadar hata: kısa ve her gün, uzun ve seyrekten iyidir. */
const PER_SESSION = 10;

function startOfToday(now: Date) {
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  return d;
}

/**
 * Tekrar zamanı gelen hatalar. Hiç sorulmamış bir hata yapıldığı gün değil, ertesi gün gelir
 * (aynı gün hatırlamak kolaydır, öğretmez). Aynı düzeltme birden çok kez kaydedildiyse bir kez sorulur.
 */
async function dueMistakes(now: Date) {
  const rows = await db.mistake.findMany({
    where: {
      profileId: await getProfileId(),
      flaggedWrong: false,
      reviewStage: { lt: MASTERED_STAGE },
      OR: [{ reviewDue: { lte: now } }, { reviewDue: null, createdAt: { lt: startOfToday(now) } }],
    },
    orderBy: [{ createdAt: "desc" }],
    take: 300,
  });
  const seen = new Set<string>();
  return rows.filter((m) => {
    const key = normalize(m.corrected);
    // Değişiklik içermeyen ya da çok uzun kayıtlar soru olmaz
    if (!key || key === normalize(m.original) || m.corrected.length > 160 || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export async function getMistakeReview(now = new Date()): Promise<MistakeReviewDTO> {
  const [due, locale] = await Promise.all([dueMistakes(now), getLocale()]);
  const items = due.slice(0, PER_SESSION).map(
    (m): MistakeReviewItem => ({
      id: m.id,
      original: m.original,
      typeLabel: mistakeLabel(m.type, locale),
      stage: m.reviewStage,
    }),
  );
  return { items, dueCount: due.length };
}

export async function countDueMistakes(now = new Date()): Promise<number> {
  return (await dueMistakes(now)).length;
}

/**
 * Düzeltmeyi kontrol et ve sonraki tekrarı planla. `accept`: öğrenci "benim cevabım da doğru" dedi.
 * Aynı düzeltmenin diğer kayıtları da birlikte ilerler.
 */
export async function answerMistakeReview(id: number, typed: string, accept = false, now = new Date()) {
  const profileId = await getProfileId();
  const m = await db.mistake.findUniqueOrThrow({ where: { id, profileId } });
  const correct = accept || normalize(typed) === normalize(m.corrected);
  const { stage, due } = nextReview(m.reviewStage, correct, now);
  const data = { reviewStage: stage, reviewDue: due, reviewedAt: now };
  await db.mistake.updateMany({ where: { profileId, corrected: m.corrected, type: m.type }, data });
  await db.mistake.update({ where: { id, profileId }, data });
  return { correct, corrected: m.corrected, explanationTr: m.explanationTr, mastered: stage >= MASTERED_STAGE };
}
