/** "Hatalarını düzelt" aralıkları (gün): her doğru düzeltme bir basamak ileri, yanlış başa döndürür. */
export const REVIEW_DAYS = [1, 3, 7, 16, 35] as const;
export const MASTERED_STAGE = REVIEW_DAYS.length;

const DAY_MS = 24 * 60 * 60 * 1000;

/** Doğru: bir sonraki aralık; yanlış: ilk basamak, yarın yeniden. */
export function nextReview(stage: number, correct: boolean, now: Date): { stage: number; due: Date | null } {
  const next = correct ? stage + 1 : 0;
  if (next >= MASTERED_STAGE) return { stage: MASTERED_STAGE, due: null };
  // Basamak 1'e geçen hata 3 gün sonra gelir; başa dönen yarın
  return { stage: next, due: new Date(now.getTime() + REVIEW_DAYS[next] * DAY_MS) };
}

/** Düzeltilen hata zayıf konu puanında giderek azalır; tamamen öğrenilen hata sayılmaz. */
export function weaknessWeight(stage: number): number {
  return Math.max(0, 1 - stage / MASTERED_STAGE);
}
