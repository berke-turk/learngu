import "server-only";
import { db } from "@/lib/db";

/**
 * Kendini eğiten yapının veri katmanı (PLAN.md "Kendini eğiten yapı").
 * Her yapay zekâ çağrısı AiCall'a yazılır; kalitesi hakkında bir sinyal olunca AiLabel eklenir.
 * Kayıt hatası uygulamayı asla durdurmaz: en kötü ihtimalle o örnek eğitim verisine girmez.
 */

export type AITask =
  | "coach.reply"
  | "coach.hint"
  | "lesson.generate"
  | "lesson.check"
  | "lesson.verify"
  | "lesson.fix"
  | "lesson.feedback"
  | "reading.generate"
  | "reading.verify"
  | "reading.fix"
  | "placement.speaking"
  | "placement.verify"
  | "cards.draft"
  | "cards.enrich"
  | "selection.translate"
  | "writing.correct"
  | "writing.review"
  | "live.reply"
  | "live.review"
  | "other";

export type LabelSource = "user" | "rule" | "verifier" | "teacher";
export type Verdict = "good" | "bad";

export async function logCall(entry: {
  task: AITask;
  provider: string;
  model: string;
  system?: string;
  history?: unknown[];
  prompt: string;
  output?: unknown;
  error?: string;
  latencyMs: number;
}): Promise<number | null> {
  try {
    const row = await db.aiCall.create({
      data: {
        task: entry.task,
        provider: entry.provider,
        model: entry.model,
        system: entry.system ?? "",
        history: JSON.stringify(entry.history ?? []),
        prompt: entry.prompt,
        output: entry.output === undefined ? null : JSON.stringify(entry.output),
        error: entry.error ?? null,
        latencyMs: entry.latencyMs,
      },
      select: { id: true },
    });
    return row.id;
  } catch (err) {
    console.error("[ai-log] Çağrı kaydedilemedi:", err);
    return null;
  }
}

/**
 * Etiket ekler ya da günceller. Aynı (çağrı, kaynak, sebep) için tek etiket tutulur.
 * `corrected`: aynı girdiye verilmesi gereken doğru cevap (modelin çıktı şemasında), biliniyorsa.
 */
export async function addLabel(
  callId: number | null | undefined,
  label: { verdict: Verdict; source: LabelSource; reason: string; corrected?: unknown },
) {
  if (!callId) return;
  const corrected = label.corrected === undefined ? null : JSON.stringify(label.corrected);
  try {
    await db.aiLabel.upsert({
      where: { callId_source_reason: { callId, source: label.source, reason: label.reason } },
      create: { callId, verdict: label.verdict, source: label.source, reason: label.reason, corrected },
      update: { verdict: label.verdict, corrected },
    });
  } catch (err) {
    console.error("[ai-log] Etiket kaydedilemedi:", err);
  }
}

export async function removeLabel(callId: number | null | undefined, source: LabelSource, reason: string) {
  if (!callId) return;
  await db.aiLabel.deleteMany({ where: { callId, source, reason } }).catch(() => undefined);
}

/** Bir çağrının kayıtlı çıktısı (etiketlerde düzeltilmiş cevabı türetmek için). */
export async function getCallOutput<T>(callId: number | null | undefined): Promise<T | null> {
  if (!callId) return null;
  const row = await db.aiCall.findUnique({ where: { id: callId }, select: { output: true } });
  return row?.output ? (JSON.parse(row.output) as T) : null;
}
