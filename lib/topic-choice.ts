/**
 * Günün ders konusu. Yalnızca en zayıf konuyu seçmek aynı konuyu günlerce üst üste getirir; oysa
 * konuları karıştırarak (interleaving) çalışmak daha kalıcıdır ve müfredat da ilerlemelidir.
 */
export type TopicScore = { type: string; score: number };

/** Son dersin konusu hemen tekrar seçilmez; ondan önceki ×0.4, bir önceki ×0.7 ile geri plana düşer. */
const RECENT_FACTOR = [0, 0.4, 0.7];
/** Bu puanın altındaki zayıflık yeni konunun önüne geçmez. */
const WEAK_ENOUGH = 0.5;

/**
 * @param curriculum hedef dilin konuları, öğretim sırasıyla
 * @param scores zayıflık puanları
 * @param taught işlenen konular, en yeniden eskiye
 */
export function chooseTopic(curriculum: string[], scores: TopicScore[], taught: string[]): string {
  const fresh = curriculum.find((t) => !taught.includes(t));
  const wasNew = (i: number) => taught[i] !== undefined && !taught.slice(i + 1).includes(taught[i]);
  // Üç dersten biri yeni konu: hata düzeltirken müfredat da ilerlesin
  if (fresh && taught.length >= 2 && !wasNew(0) && !wasNew(1)) return fresh;

  const adjusted = scores
    .filter((s) => curriculum.includes(s.type))
    .map((s) => {
      const i = taught.indexOf(s.type);
      return { type: s.type, score: s.score * (i >= 0 ? (RECENT_FACTOR[i] ?? 1) : 1) };
    })
    .sort((a, b) => b.score - a.score);
  if (adjusted[0] && adjusted[0].score >= WEAK_ENOUGH) return adjusted[0].type;
  if (fresh) return fresh;
  // Hepsi işlendi, belirgin zayıflık yok: en uzun süredir görülmeyen konu
  return [...curriculum].sort((a, b) => taught.indexOf(b) - taught.indexOf(a))[0];
}
