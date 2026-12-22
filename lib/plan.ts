import type { BlockKey } from "@/lib/blocks";

/**
 * Günlük plan: profilin hedef süresine göre bugün hangi blok kaç dakika.
 *
 * Kısa hedefte bloklar 3–5 dakikaya küçülmez (yarım kalan ders öğretmez); günlere dağıtılır.
 * Kelime tekrarı her gün vardır, çünkü aralıklı tekrar gün atlamaya en duyarlı kısımdır.
 * Günün planında olmayan bloklar "isteğe bağlı" görünür ve yine de sayılır.
 */
export const GOALS = [20, 45, 90, 180] as const;
export type Goal = (typeof GOALS)[number];
export const DEFAULT_GOAL: Goal = 45;

type SkillBlock = Extract<BlockKey, "lesson" | "listening" | "speaking" | "writing">;
export type PlanItem = { key: BlockKey; minutes: number; optional: boolean };

/** Beceri bloklarının sırası: girdi (ders, dinleme) ile üretim (konuşma, yazma) dönüşümlü. */
const ROTATION: SkillBlock[] = ["lesson", "speaking", "listening", "writing"];

type Preset = { vocab: number; perDay: number; minutes: Record<SkillBlock, number>; newCards: number };

const PRESETS: Record<Goal, Preset> = {
  20: { vocab: 8, perDay: 1, minutes: { lesson: 12, listening: 12, speaking: 12, writing: 12 }, newCards: 8 },
  45: { vocab: 13, perDay: 2, minutes: { lesson: 16, listening: 16, speaking: 16, writing: 16 }, newCards: 12 },
  90: { vocab: 15, perDay: 4, minutes: { lesson: 20, listening: 20, speaking: 20, writing: 15 }, newCards: 20 },
  180: { vocab: 20, perDay: 4, minutes: { lesson: 30, listening: 40, speaking: 60, writing: 30 }, newCards: 30 },
};

/** Kayıtlı dakikayı en yakın hazır hedefe yuvarlar (eski profiller 180 ile gelir). */
export function goalOf(minutes: number | null | undefined): Goal {
  const m = minutes ?? DEFAULT_GOAL;
  return GOALS.reduce((best, g) => (Math.abs(g - m) < Math.abs(best - m) ? g : best));
}

/** Yerel takvim günü sayısı: gün gün artar, rotasyonu belirler. */
export function dayNumber(d: Date): number {
  return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000);
}

export function planFor(goalMinutes: number, day: number): PlanItem[] {
  const preset = PRESETS[goalOf(goalMinutes)];
  const start = (day * preset.perDay) % ROTATION.length;
  const active = new Set(Array.from({ length: preset.perDay }, (_, i) => ROTATION[(start + i) % ROTATION.length]));
  return [
    { key: "vocab", minutes: preset.vocab, optional: false },
    ...(["lesson", "listening", "speaking", "writing"] as const).map((key) => ({
      key,
      minutes: preset.minutes[key],
      optional: !active.has(key),
    })),
  ];
}

/** Profilin bugünkü planı. Rotasyon profilin açıldığı günden sayılır: ilk gün hep ders ve konuşmayla başlar. */
export function todaysPlan(profile: { dailyGoalMinutes: number; createdAt: Date }, now: Date): PlanItem[] {
  return planFor(profile.dailyGoalMinutes, Math.max(0, dayNumber(now) - dayNumber(profile.createdAt)));
}

/** Günlük yeni kart sınırı: her yeni kart ileride yaklaşık 8–10 tekrar demektir; hedef süreye sığmalı. */
export function newCardLimit(goalMinutes: number): number {
  return PRESETS[goalOf(goalMinutes)].newCards;
}
