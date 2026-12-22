import type { Messages } from "@/lib/i18n";

/** Günlük program blokları. Dakikalar üst sınırdır; kişinin planı lib/plan.ts ile hedefe göre belirlenir. */
export type BlockKey = "vocab" | "lesson" | "listening" | "speaking" | "writing" | "test";

export type BlockDef = {
  key: BlockKey;
  minutes: number;
  icon: string;
  href: string;
  /** Grafik rengi (CSS değişkeni, app/globals.css → --block-*) */
  color: string;
};

export const BLOCKS: BlockDef[] = [
  { key: "vocab", minutes: 20, icon: "🃏", href: "/cards", color: "var(--block-vocab)" },
  { key: "lesson", minutes: 30, icon: "📘", href: "/lesson", color: "var(--block-lesson)" },
  { key: "listening", minutes: 40, icon: "🎧", href: "/read", color: "var(--block-listening)" },
  { key: "speaking", minutes: 60, icon: "🗣️", href: "/speak", color: "var(--block-speaking)" },
  { key: "writing", minutes: 30, icon: "✍️", href: "/write", color: "var(--block-writing)" },
];

/** Haftalık sınav: son sınavın üstünden 6 gün geçince günün programına eklenir. Seviye testi süresi de bu bloğa yazılır. */
export const TEST_BLOCK: BlockDef = {
  key: "test",
  minutes: 10,
  icon: "📝",
  href: "/test",
  color: "var(--block-test)",
};

export const BLOCK_KEYS = ["vocab", "lesson", "listening", "speaking", "writing", "test"] as const;

/** Blok adı kullanıcının arayüz dilinde (lib/i18n/messages → blocks). */
export function blockTitle(key: string, t: Messages) {
  if (key === "test") return t.blocks.testOrPlacement;
  return t.blocks[key as Exclude<BlockKey, "test">] ?? key;
}
