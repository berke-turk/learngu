/**
 * Eğitim verisini dışa aktarır (PLAN.md "Kendini eğiten yapı" → 3. Dışa aktarma).
 *
 *   npm run dataset                  → data/dataset/ altına yazar
 *   npm run dataset -- --teacher     → öğretmen modeli (Claude) etiketlerini de dahil et
 *
 * Yalnızca etiketli çağrılar kullanılır; model kendi etiketsiz cevaplarıyla eğitilmez.
 * Üretilen dosyalar (train/ ve eval/ altında, aynı biçimde):
 *   sft.jsonl  iyi cevaplar ve düzeltilmiş cevaplar → {messages, meta}
 *   dpo.jsonl  aynı girdiye doğru/yanlış cevap çifti → {prompt, chosen, rejected, meta}
 *   kto.jsonl  tek tek iyi/kötü işaretli cevaplar     → {prompt, completion, label, meta}
 * Çağrıların ~%10'u (kimliğine göre sabit) eval/ kümesine ayrılır ve eğitime hiç girmez.
 */
import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { db } from "@/lib/db";

type Turn = { role: "system" | "user" | "assistant"; content: string };

const args = process.argv.slice(2);
const outDir = path.resolve(args.find((a) => a.startsWith("--out="))?.slice(6) ?? "data/dataset");
// Kaynak önceliği: düzeltilmiş cevap birden fazla etikette varsa ilk sıradaki kullanılır.
const SOURCES = ["user", "rule", "verifier", ...(args.includes("--teacher") ? ["teacher"] : [])];

const calls = await db.aiCall.findMany({
  where: { output: { not: null } },
  include: { labels: true },
  orderBy: { id: "asc" },
});

const files = {
  train: { sft: [] as unknown[], dpo: [] as unknown[], kto: [] as unknown[] },
  eval: { sft: [] as unknown[], dpo: [] as unknown[], kto: [] as unknown[] },
};
const stats: Record<string, { calls: number; labeled: number; good: number; bad: number; corrected: number }> = {};

for (const call of calls) {
  const s = (stats[call.task] ??= { calls: 0, labeled: 0, good: 0, bad: 0, corrected: 0 });
  s.calls++;

  const labels = call.labels
    .filter((l) => SOURCES.includes(l.source))
    .sort((a, b) => SOURCES.indexOf(a.source) - SOURCES.indexOf(b.source));
  if (!labels.length) continue;
  s.labeled++;

  const prompt: Turn[] = [
    ...(call.system ? [{ role: "system" as const, content: call.system }] : []),
    ...(JSON.parse(call.history) as Turn[]),
    { role: "user", content: call.prompt },
  ];
  // Model JSON üretir; hedef cevap da aynı JSON metni.
  const output = call.output!;
  const bad = labels.filter((l) => l.verdict === "bad");
  // Düzeltilmiş cevap yalnızca tek bir sorunu giderir. Başka bir kötü etiket de varsa
  // (ör. kullanıcı 👎 verdiyse) o düzeltme cevabı iyi yapmaz: çağrı yalnızca kötü örnek olur.
  const corrected = bad.length === 1 ? bad[0].corrected : null;
  const meta = {
    callId: call.id,
    task: call.task,
    model: call.model,
    reasons: labels.map((l) => `${l.source}:${l.verdict}:${l.reason}`),
  };
  const split = createHash("sha256").update(`call:${call.id}`).digest()[0] % 10 === 0 ? "eval" : "train";
  const f = files[split];

  if (!bad.length) {
    s.good++;
    f.sft.push({ messages: [...prompt, { role: "assistant", content: output }], meta });
    f.kto.push({ prompt, completion: output, label: true, meta });
    continue;
  }
  s.bad++;
  f.kto.push({ prompt, completion: output, label: false, meta });
  if (corrected) {
    s.corrected++;
    f.sft.push({ messages: [...prompt, { role: "assistant", content: corrected }], meta });
    f.dpo.push({ prompt, chosen: corrected, rejected: output, meta });
    f.kto.push({ prompt, completion: corrected, label: true, meta: { ...meta, derived: "corrected" } });
  }
}

for (const [split, sets] of Object.entries(files)) {
  mkdirSync(path.join(outDir, split), { recursive: true });
  for (const [name, rows] of Object.entries(sets)) {
    writeFileSync(path.join(outDir, split, `${name}.jsonl`), rows.map((r) => JSON.stringify(r)).join("\n") + (rows.length ? "\n" : ""));
  }
}

const summary = {
  createdAt: new Date().toISOString(),
  sources: SOURCES,
  totalCalls: calls.length,
  byTask: stats,
  files: Object.fromEntries(
    Object.entries(files).map(([split, sets]) => [split, Object.fromEntries(Object.entries(sets).map(([k, v]) => [k, v.length]))]),
  ),
};
writeFileSync(path.join(outDir, "stats.json"), JSON.stringify(summary, null, 2) + "\n");

console.log(`Veri seti: ${outDir}`);
console.table(stats);
console.log("Dosyalar:", JSON.stringify(summary.files));
await db.$disconnect();
