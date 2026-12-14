import type { Messages } from "@/lib/i18n";

/** Günlük program blokları (PLAN.md "Günlük program"). */
export type BlockKey = "vocab" | "lesson" | "listening" | "speaking" | "writing" | "test";

export type BlockDef = {
  key: BlockKey;
  minutes: number;
  icon: string;
  /** null: henüz yok (v2) */
  href: string | null;
  /** Grafik rengi (CSS değişkeni, app/globals.css → --block-*) */
  color: string;
};

export const BLOCKS: BlockDef[] = [
  { key: "vocab", minutes: 20, icon: "🃏", href: "/cards", color: "var(--block-vocab)" },
  { key: "lesson", minutes: 30, icon: "📘", href: "/lesson", color: "var(--block-lesson)" },
  { key: "listening", minutes: 40, icon: "🎧", href: "/read", color: "var(--block-listening)" },
  { key: "speaking", minutes: 60, icon: "🗣️", href: "/speak", color: "var(--block-speaking)" },
  { key: "writing", minutes: 30, icon: "✍️", href: null, color: "var(--block-other)" },
];

/** Pazar günleri eklenen haftalık sınav (v2). Seviye testi süresi de bu bloğa yazılır. */
export const TEST_BLOCK: BlockDef = {
  key: "test",
  minutes: 30,
  icon: "📝",
  href: null,
  color: "var(--block-test)",
};

export const BLOCK_KEYS = ["vocab", "lesson", "listening", "speaking", "writing", "test"] as const;

/** Blok adı kullanıcının arayüz dilinde (lib/i18n/messages → blocks). */
export function blockTitle(key: string, t: Messages) {
  if (key === "test") return t.blocks.testOrPlacement;
  return t.blocks[key as Exclude<BlockKey, "test">] ?? key;
}
