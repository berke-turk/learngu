import "server-only";
import { callAI, callAITracked } from "@/lib/ai";
import { addLabel } from "@/lib/ai-log";
import { db } from "@/lib/db";
import { getProfile } from "@/lib/profile";
import { normalize } from "@/lib/lesson";
import { markBlockCompleted } from "@/lib/study";
import { getLocale, getNativeLanguageForAI } from "@/lib/i18n/server";
import { mistakeLabel } from "@/lib/mistake-types";
import {
  LEVELS,
  PASSAGES,
  PER_LEVEL,
  QUESTIONS,
  SPEAKING_QUESTIONS,
  bankExplanation,
  type BankQuestion,
} from "@/lib/placement-bank";
import type {
  PlacementQuestionDTO,
  PlacementResultDTO,
  PlacementStateDTO,
  PlacementSubmitDTO,
  PlacementTestDTO,
} from "@/lib/placement-types";
import {
  buildSpeakingEvalPrompt,
  buildVerifyPrompt,
  CEFR,
  SpeakingEvalSchema,
  VerifySchema,
  type SpeakingEval,
} from "@/lib/prompts/placement";
import { UserError } from "@/lib/user-error";

const SKILL_LABEL: Record<string, Record<string, string>> = {
  tr: { grammar: "Dil bilgisi", vocabulary: "Kelime", reading: "Okuma" },
  en: { grammar: "Grammar", vocabulary: "Vocabulary", reading: "Reading" },
};

function sample<T>(arr: T[], n: number): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a.slice(0, n);
}

function toQuestionDTO(q: BankQuestion): PlacementQuestionDTO {
  // Cevap ve seviye tarayıcıya gönderilmez.
  return { id: q.id, skill: q.skill, prompt: q.prompt, options: q.options, passageId: q.passageId };
}

/** 30 soruluk test: A1→B1 sorular, kolay okuma, B2→C1 sorular, zor okuma (zorluk giderek artar). */
export function buildTest(): PlacementTestDTO {
  const byLevel = (level: string) =>
    sample(
      QUESTIONS.filter((q) => q.level === level && !q.passageId),
      PER_LEVEL[level as keyof typeof PER_LEVEL],
    );
  const low = sample(PASSAGES.filter((p) => p.band === "low"), 1)[0];
  const high = sample(PASSAGES.filter((p) => p.band === "high"), 1)[0];
  const passageQs = (id: string) => QUESTIONS.filter((q) => q.passageId === id);

  const ordered = [
    ...byLevel("A1"),
    ...byLevel("A2"),
    ...byLevel("B1"),
    ...passageQs(low.id),
    ...byLevel("B2"),
    ...byLevel("C1"),
    ...passageQs(high.id),
  ];
  return {
    questions: ordered.map(toQuestionDTO),
    passages: [low, high].map(({ id, title, text }) => ({ id, title, text })),
    speaking: SPEAKING_QUESTIONS,
  };
}

export async function getPlacementState(): Promise<PlacementStateDTO> {
  const p = await getProfile();
  return {
    placementDone: p.placementDone,
    cefrLevel: p.cefrLevel,
    lastResult: p.placementResult ? (JSON.parse(p.placementResult) as PlacementResultDTO) : null,
  };
}

function fill(prompt: string, value: string) {
  return prompt.replace(/_{2,}/, value);
}

/**
 * Seviye hesabı: her seviyedeki doğru oranlarının toplamı (0–5) "kaç seviyeyi biliyor" ölçüsüdür.
 * Örn. A1 %100, A2 %83, B1 %50, B2 %20, C1 %0 → 2.53 → A2, B1'e %53 ilerleme.
 * Konuşma seviyesi %20 ağırlıkla katılır.
 */
export function computeLevel(levelAccuracy: number[], speakingLevel: string | null) {
  let n = levelAccuracy.reduce((s, a) => s + a, 0);
  if (speakingLevel) {
    const sp = CEFR.indexOf(speakingLevel as (typeof CEFR)[number]);
    if (sp >= 0) n = 0.8 * n + 0.2 * (sp + 1.5);
  }
  const idx = Math.min(LEVELS.length - 1, Math.max(0, Math.floor(n) - 1));
  const progress = n < 1 ? 0 : Math.min(99, Math.round((n - (idx + 1)) * 100));
  return { idx, level: LEVELS[idx], progress: Math.max(0, progress), nextLevel: CEFR[idx + 1] ?? null };
}

/** Uydurma düzeltmeleri ayıkla: her birini ayrı ayrı "gerçekten yanlış mı?" diye doğrulat. */
async function verifyCorrections(corrections: SpeakingEval["corrections"]) {
  if (!corrections.length) return corrections;
  const { system, prompt } = buildVerifyPrompt(corrections);
  const { verdicts } = await callAI(prompt, VerifySchema, {
    system,
    model: "fast",
    maxTokens: 1200,
    task: "placement.verify",
  });
  const verdict = (i: number) => verdicts.find((v) => v.id === i) ?? verdicts[i];
  return corrections.filter((_, i) => verdict(i)?.acceptable !== true);
}

/**
 * Model konuşma seviyesini yüksek verme eğiliminde: doğrulanmış hata yoğunluğuna göre üst sınır koy.
 * 100 kelimede ≥4 temel hata → en fazla A2, ≥2 → en fazla B1.
 */
function capSpeakingLevel(level: SpeakingEval["level"], errors: number, words: number): SpeakingEval["level"] {
  const per100 = (errors / Math.max(words, 1)) * 100;
  const cap = per100 >= 4 ? "A2" : per100 >= 2 ? "B1" : null;
  if (!cap) return level;
  return CEFR.indexOf(level) > CEFR.indexOf(cap) ? cap : level;
}

export async function submitPlacement(input: PlacementSubmitDTO): Promise<PlacementResultDTO> {
  const locale = await getLocale();
  const profile = await getProfile();
  const asked = QUESTIONS.filter((q) => Object.hasOwn(input.answers, q.id));
  if (asked.length < 10) throw new UserError("testIncomplete");

  // 1) Çoktan seçmeli kısım
  const graded = asked.map((q) => {
    const given = input.answers[q.id];
    return { q, given: typeof given === "number" ? given : null, correct: given === q.answer };
  });
  const byLevel = LEVELS.map((level) => {
    const items = graded.filter((g) => g.q.level === level);
    return { level, correct: items.filter((g) => g.correct).length, total: items.length };
  });
  const bySkill = (["grammar", "vocabulary", "reading"] as const)
    .map((skill) => {
      const items = graded.filter((g) => g.q.skill === skill);
      return { skill, label: (SKILL_LABEL[locale] ?? SKILL_LABEL.en)[skill], correct: items.filter((g) => g.correct).length, total: items.length };
    })
    .filter((s) => s.total > 0);

  // 2) Konuşma kısmı (cevap verildiyse)
  const speakingAnswers = SPEAKING_QUESTIONS.map((s) => ({ question: s.en, answer: input.speaking[s.id] ?? "" }));
  const spokenWords = speakingAnswers.reduce((n, a) => n + a.answer.split(/\s+/).filter(Boolean).length, 0);
  let speaking: SpeakingEval | null = null;
  if (spokenWords >= 5) {
    const { system, prompt } = buildSpeakingEvalPrompt(speakingAnswers, await getNativeLanguageForAI());
    const tracked = await callAITracked(prompt, SpeakingEvalSchema, {
      system,
      model: "smart",
      effort: "medium",
      maxTokens: 2000,
      task: "placement.speaking",
    });
    speaking = tracked.data;
    const seen = new Set<string>();
    const candidates = speaking.corrections.filter((c) => {
      const key = normalize(c.original);
      if (!c.original.trim() || key === normalize(c.corrected) || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
    if (candidates.length < speaking.corrections.length) {
      // Değişiklik içermeyen ya da tekrarlanan düzeltmeler: kodun kesin tespiti
      await addLabel(tracked.callId, { verdict: "bad", source: "rule", reason: "noop_or_duplicate_correction" });
    }
    speaking.corrections = await verifyCorrections(candidates);
    if (speaking.corrections.length < candidates.length) {
      // Doğrulayıcı model bazı düzeltmeleri uydurma buldu (aynı model, zayıf sinyal)
      await addLabel(tracked.callId, { verdict: "bad", source: "verifier", reason: "verifier_rejected" });
    }
    speaking.level = capSpeakingLevel(speaking.level, speaking.corrections.length, spokenWords);
  }

  // 3) Seviye
  const accuracy = byLevel.map((l) => (l.total ? l.correct / l.total : 0));
  const { idx, level, progress, nextLevel } = computeLevel(accuracy, speaking?.level ?? null);

  // 4) Hata kaydı ve zayıf konular: yalnızca seviyesine yakın sorular (çok üst seviye sorular gürültü olur);
  // okuma soruları gramer hatası sayılmaz.
  const relevant = graded.filter(
    (g) => !g.correct && g.q.skill !== "reading" && LEVELS.indexOf(g.q.level) <= idx + 1,
  );
  const topicCounts = new Map<string, number>();
  for (const g of relevant) topicCounts.set(g.q.topic, (topicCounts.get(g.q.topic) ?? 0) + 1);
  for (const c of speaking?.corrections ?? []) topicCounts.set(c.type, (topicCounts.get(c.type) ?? 0) + 1);
  const weakTopics = [...topicCounts.entries()]
    .filter(([type]) => type !== "other")
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([type]) => ({ type, label: mistakeLabel(type, locale) }));

  const mistakes = [
    ...relevant
      .filter((g) => g.given !== null) // "Bilmiyorum" yanlış cümle üretmez
      .map((g) => ({
        original: fill(g.q.prompt, g.q.options[g.given!]),
        corrected: fill(g.q.prompt, g.q.options[g.q.answer]),
        type: g.q.topic,
        explanationTr: bankExplanation(g.q, locale),
        source: "placement",
        profileId: profile.id,
      })),
    ...(speaking?.corrections ?? []).map((c) => ({ ...c, source: "placement", profileId: profile.id })),
  ];

  const result: PlacementResultDTO = {
    date: new Date().toISOString(),
    cefrLevel: level,
    levelProgress: progress,
    nextLevel,
    mcCorrect: graded.filter((g) => g.correct).length,
    mcTotal: graded.length,
    byLevel,
    bySkill,
    speaking: speaking && {
      level: speaking.level,
      strengthsTr: speaking.strengthsTr,
      summaryTr: speaking.summaryTr,
      corrections: speaking.corrections,
    },
    weakTopics,
    review: graded
      .filter((g) => !g.correct)
      .map((g) => ({
        prompt: g.q.prompt,
        level: g.q.level,
        given: g.given === null ? null : g.q.options[g.given],
        answer: g.q.options[g.q.answer],
        explanationTr: bankExplanation(g.q, locale),
      })),
  };

  await db.$transaction([
    ...(mistakes.length ? [db.mistake.createMany({ data: mistakes })] : []),
    db.profile.update({
      where: { id: profile.id },
      data: {
        cefrLevel: level,
        levelProgress: progress,
        placementDone: true,
        placementAt: new Date(),
        placementResult: JSON.stringify(result),
      },
    }),
  ]);

  await markBlockCompleted("test");
  return result;
}
