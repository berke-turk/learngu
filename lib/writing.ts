import "server-only";
import { callAITracked } from "@/lib/ai";
import { dayKey } from "@/lib/dates";
import { db } from "@/lib/db";
import type { Writing } from "@/lib/generated/prisma/client";
import { getLanguage } from "@/lib/languages";
import { LEVELS } from "@/lib/level";
import { recordDailyResult } from "@/lib/level-progress";
import { getProfile } from "@/lib/profile";
import { targetPack } from "@/lib/prompts/target";
import { buildWritingReviewPrompt, WritingReviewSchema } from "@/lib/prompts/writing";
import { checkSentence } from "@/lib/sentence-check";
import { splitSentences } from "@/lib/sentences";
import { markBlockCompleted } from "@/lib/study";
import {
  WORD_GOALS,
  WRITING_TASKS,
  type WritingDTO,
  type WritingResult,
  type WritingSentence,
  type WritingStateDTO,
  type WritingTaskKey,
} from "@/lib/writing-types";

/** Yazma bloğu: görev seç → yaz → cümle cümle düzeltme + genel değerlendirme → yeniden yaz. */

const MAX_SENTENCES = 25;
/** Bulut API'lerinde aynı anda en fazla bu kadar istek (yerel model zaten sıraya koyar). */
const PARALLEL = 4;

function toDTO(w: Writing): WritingDTO {
  return {
    id: w.id,
    date: w.date,
    level: w.level,
    task: w.task,
    text: w.text,
    result: JSON.parse(w.result) as WritingResult,
    score: w.score,
  };
}

export async function getWritingState(): Promise<WritingStateDTO> {
  const profile = await getProfile();
  const recent = await db.writing.findMany({ where: { profileId: profile.id }, orderBy: { id: "desc" }, take: 20 });
  const rank = (l: string) => LEVELS.indexOf(l as (typeof LEVELS)[number]);
  const mine = Math.min(rank(profile.cefrLevel), rank("B2"));
  // Kendi seviyesindekiler, sonra kolaylar, sonra zorlar
  const distance = (l: string) => (rank(l) <= mine ? mine - rank(l) : 10 + rank(l) - mine);
  const tasks = (Object.keys(WRITING_TASKS) as WritingTaskKey[])
    .map((key) => ({ key, level: WRITING_TASKS[key].level as string }))
    .sort((a, b) => distance(a.level) - distance(b.level));
  const done = recent.map((w) => w.task);
  const lastDone = (key: string) => (done.includes(key) ? done.length - done.indexOf(key) : 0);
  const suitable = tasks.filter((t) => rank(t.level) <= mine);
  // Hiç yazılmamış, seviyeye en yakın görev; hepsi yazıldıysa en eskisi
  const suggested = suitable.find((t) => !done.includes(t.key)) ?? [...suitable].sort((a, b) => lastDone(a.key) - lastDone(b.key))[0];
  return {
    level: profile.cefrLevel,
    wordGoal: WORD_GOALS[profile.cefrLevel] ?? WORD_GOALS.B1,
    suggestedTask: (suggested ?? tasks[0]).key,
    tasks,
    recent: recent.slice(0, 5).map(toDTO),
  };
}

async function inBatches<T, R>(items: T[], size: number, run: (item: T) => Promise<R>): Promise<R[]> {
  const out: R[] = [];
  for (let i = 0; i < items.length; i += size) out.push(...(await Promise.all(items.slice(i, i + size).map(run))));
  return out;
}

export async function submitWriting(task: WritingTaskKey, text: string): Promise<WritingDTO> {
  const profile = await getProfile();
  const lang = getLanguage(profile.nativeLanguage);
  const target = targetPack(profile.targetLanguage);
  const base = { text, task: WRITING_TASKS[task].prompt, level: profile.cefrLevel, lang, target };
  const sentences = splitSentences(text).slice(0, MAX_SENTENCES);

  const checked = await inBatches(sentences, PARALLEL, (sentence) => checkSentence({ ...base, sentence }));

  const { system, prompt } = buildWritingReviewPrompt(base);
  const review = await callAITracked(prompt, WritingReviewSchema, {
    system,
    model: "smart",
    effort: "low",
    maxTokens: 1500,
    task: "writing.review",
  })
    .then((r) => r.data)
    .catch((err: Error) => {
      console.warn("[writing] genel değerlendirme üretilemedi:", err.message);
      return null;
    });

  const result: WritingResult = { sentences: [], review };
  for (const s of checked) {
    const errors: WritingSentence["errors"] = [];
    for (const e of s.errors) {
      const m = await db.mistake.create({
        data: {
          profileId: profile.id,
          original: e.original,
          corrected: e.corrected,
          type: e.type,
          explanationTr: e.explanationTr,
          source: "writing",
          aiCallId: s.callId,
        },
      });
      errors.push({ mistakeId: m.id, ...e });
    }
    result.sentences.push({ original: s.original, corrected: s.corrected, errors });
  }

  const clean = result.sentences.filter((s) => s.original === s.corrected).length;
  const score = result.sentences.length ? Math.round((clean / result.sentences.length) * 100) : 0;
  const saved = await db.writing.create({
    data: { profileId: profile.id, date: dayKey(), level: profile.cefrLevel, task, text, result: JSON.stringify(result), score },
  });
  await markBlockCompleted("writing");
  // Tek cümlelik metin seviye hakkında bir şey söylemez
  if (result.sentences.length >= 3) await recordDailyResult(score / 100);
  return toDTO(saved);
}

export async function deleteWriting(id: number) {
  const profile = await getProfile();
  await db.writing.delete({ where: { id, profileId: profile.id } });
}
