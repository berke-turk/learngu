import "server-only";
import { db } from "@/lib/db";
import { applyDaily } from "@/lib/level";
import { getProfile } from "@/lib/profile";

/** Biten ders ya da okuma: başarı oranını (0–1) seviye ilerlemesine işler (kurallar: lib/level.ts). */
export async function recordDailyResult(ratio: number) {
  const p = await getProfile();
  const next = applyDaily({ level: p.cefrLevel, progress: p.levelProgress }, ratio);
  if (next.progress !== p.levelProgress) {
    await db.profile.update({ where: { id: p.id }, data: { levelProgress: next.progress } });
  }
}
