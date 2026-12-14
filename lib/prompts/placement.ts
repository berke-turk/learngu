import { z } from "zod";
import type { Language } from "@/lib/languages";
import { MISTAKE_TYPE_KEYS } from "@/lib/mistake-types";
import { examplesNote, nativeLanguageRule } from "@/lib/prompts/lang";

export const CEFR = ["A1", "A2", "B1", "B2", "C1", "C2"] as const;
export type Cefr = (typeof CEFR)[number];

/** Seviye testi konuşma değerlendiricisi (PLAN.md "Yapay zekâ promptları" 3). Önce hatalar, sonra seviye. */
export const SpeakingEvalSchema = z.object({
  corrections: z
    .array(
      z.object({
        original: z.string().describe("The learner's full sentence that contains the error, copied exactly."),
        corrected: z.string(),
        type: z.enum(MISTAKE_TYPE_KEYS),
        explanationTr: z.string().describe("One short sentence in the learner's native language."),
      }),
    )
    .max(6)
    .describe("Up to 6 of the most important real errors. Empty if there are none."),
  strengthsTr: z.string().describe("ONE short sentence in the learner's native language, to the learner (second person, informal): what they do well."),
  level: z.enum(CEFR).describe("Estimated CEFR speaking level."),
  summaryTr: z.string().describe("2-3 sentences in the learner's native language: overall assessment and what to work on first."),
});

export type SpeakingEval = z.infer<typeof SpeakingEvalSchema>;

export function buildSpeakingEvalPrompt(answers: { question: string; answer: string }[], lang: Language) {
  const L = lang.name;
  const system = `You are an experienced CEFR examiner. You assess the SPEAKING part of a placement test for a ${L}-speaking software developer.
The answers were spoken and transcribed by speech recognition, so ignore punctuation, capitalization and obvious transcription glitches. Judge grammar, vocabulary range, fluency/length and how well the questions are answered.

CEFR speaking guide:
- A1: isolated words and memorized phrases, very basic errors everywhere.
- A2: short simple sentences about familiar topics, frequent basic errors (to be, tenses), limited vocabulary.
- B1: connected speech on familiar topics, can describe experiences and give simple reasons; errors are noticeable but meaning is clear.
- B2: clear, detailed answers, explains a viewpoint with arguments, good range of tenses and linking words, few errors that do not cause misunderstanding.
- C1: fluent, precise and well structured, wide vocabulary including idiomatic language, rare errors.
- C2: near-native precision.
Very short answers (a sentence or two per question) cannot show more than A2. Do not overrate: if unsure between two levels, choose the lower one.

Return ONE JSON object:
- "corrections": the most important REAL grammar or vocabulary errors only ("type" from the list). Do not correct style, missing punctuation or capitalization, and do not "improve" sentences that are already correct.
  Before adding a correction, ask yourself: would a native speaker say the original is WRONG? If it is acceptable, leave it out. These are all CORRECT and must NOT be corrected: "I have been working here for two years", "I write React and Node code", "my manager was happy", "I'd visit them often". Product names and short forms (Node, API, PR) are never errors. An empty list is fine for a good answer.
- "strengthsTr": ONE short sentence.
- "level", then "summaryTr" (2-3 sentences).
Write all ${L} text addressing the learner directly and informally in the second person (in Turkish this would be "sen": "Geçmiş zamanı doğru kullanıyorsun"), never as "the user" or "the student".
${nativeLanguageRule(lang)}${examplesNote(lang)}`;

  const prompt = answers
    .map((a, i) => `Question ${i + 1}: ${a.question}\nAnswer ${i + 1}: ${a.answer.trim() || "(no answer)"}`)
    .join("\n\n");

  return { system, prompt };
}

/**
 * İkinci adım: her düzeltmeyi dar bir soruyla doğrula ("bu cümle gerçekten yanlış mı?").
 * Küçük model ilk adımda doğru cümlelere de hata uydurabiliyor; tek tek sorulunca çok daha isabetli.
 */
export const VerifySchema = z.object({
  verdicts: z.array(
    z.object({
      id: z.number(),
      reason: z.string().describe("Very short reasoning in English."),
      acceptable: z.boolean().describe("true if a native speaker would accept the phrase as correct English (style does not matter)."),
    }),
  ),
});

export function buildVerifyPrompt(items: { original: string }[]) {
  // Önerilen düzeltme bilerek gösterilmez: model öneriye kapılıp doğru cümleyi yanlış sayabiliyor.
  return {
    system: `You are a fair English grammar checker. For each phrase (from transcribed speech), decide whether it is ACCEPTABLE English.
Ignore capitalization, punctuation and product names (Node, API, React). A phrase may be only PART of a longer sentence: do not mark it wrong just because it is incomplete — judge only the grammar of the words that are there. A phrase is acceptable if a native speaker would say it, even if a more formal or elegant version exists.
Examples: "I have been working here for two years" → acceptable true. "I join the standup in the morning" → acceptable true. "I review my teammates' pull requests" → acceptable true. "I am write code" → acceptable false. "the response time was more better" → acceptable false. "sometimes is very busy" → acceptable false (missing subject).
Return {"verdicts":[{"id","reason","acceptable"}]} with one verdict per phrase, in the same order.`,
    prompt: items.map((it, i) => `${i}. ${it.original}`).join("\n"),
  };
}
