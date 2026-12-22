/**
 * Seviye ilerlemesi. İki kaynak var:
 * - Günlük ders ve okuma: seviyedeki başarı ilerleme çubuğunu yavaşça doldurur (en fazla %90).
 * - Haftalık sınav: çubuğu daha çok oynatır ve seviye YALNIZCA bununla yükselir. Böylece seviye
 *   günlük şansa değil, günler sonra hâlâ hatırlananlara (kalıcı öğrenmeye) bağlıdır.
 * Seviye kendiliğinden düşürülmez; ilerleme azalabilir.
 */
export const LEVELS = ["A1", "A2", "B1", "B2", "C1"] as const;
export type Level = (typeof LEVELS)[number];
export type LevelState = { level: string; progress: number };

/** Sınavsız ulaşılabilecek en yüksek ilerleme: son adım sınavla atılır. */
export const DAILY_CAP = 90;
/** Seviye atlamak için sınavda gereken en az puan. */
export const PASS_RATIO = 0.75;

/** Üst seviyeler daha uzun sürer (A1→A2 ~100 saat, B2→C1 ~200 saat). */
const PACE: Record<string, number> = { A1: 1, A2: 0.8, B1: 0.6, B2: 0.45, C1: 0.4 };

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

export function applyDaily(s: LevelState, ratio: number): LevelState {
  const pace = PACE[s.level] ?? 0.6;
  const raw = (ratio - 0.6) * 10 * pace; // %100 → +4 (A1), %60 → 0
  const delta = ratio >= 0.8 ? Math.max(1, Math.round(raw)) : clamp(Math.round(raw), -1, 4);
  if (delta > 0) return { level: s.level, progress: Math.max(s.progress, Math.min(DAILY_CAP, s.progress + delta)) };
  return { level: s.level, progress: Math.max(0, s.progress + delta) };
}

export function applyTest(s: LevelState, ratio: number): LevelState & { leveledUp: boolean } {
  const pace = PACE[s.level] ?? 0.6;
  const delta = clamp(Math.round((ratio - 0.55) * 40 * pace), -5, 18);
  const progress = clamp(s.progress + delta, 0, 100);
  const i = LEVELS.indexOf(s.level as Level);
  if (progress >= 100 && ratio >= PASS_RATIO && i >= 0 && i < LEVELS.length - 1) {
    return { level: LEVELS[i + 1], progress: 0, leveledUp: true };
  }
  // Puan yetmediyse ya da son seviyedeyse çubuk dolmasın / dolu kalsın
  return { level: s.level, progress: i === LEVELS.length - 1 ? progress : Math.min(99, progress), leveledUp: false };
}

/** Bir seviyeyi bitirmek için yaklaşık çalışma saati (CEFR rehber saatleri; kişiye göre çok değişir). */
const HOURS: Record<Level, number> = { A1: 90, A2: 110, B1: 180, B2: 200, C1: 250 };
/** Rusça gibi farklı yazı ve hal sistemi olan diller daha uzun sürer. */
const LANGUAGE_FACTOR: Record<string, number> = { ru: 1.6, de: 1.15 };

/** Hedef seviyenin başına kalan çalışma saati. */
export function hoursToGoal(s: LevelState, target: string, goal: Level = "B2"): number {
  const from = LEVELS.indexOf(s.level as Level);
  const to = LEVELS.indexOf(goal);
  if (from < 0 || from >= to) return 0;
  let hours = HOURS[LEVELS[from]] * (1 - s.progress / 100);
  for (let i = from + 1; i < to; i++) hours += HOURS[LEVELS[i]];
  return hours * (LANGUAGE_FACTOR[target] ?? 1);
}
