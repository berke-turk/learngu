import { z } from "zod";
import type { Language } from "@/lib/languages";
import { examplesNote, nativeLanguageRule } from "@/lib/prompts/lang";
import { targetFieldRule, type TargetPack } from "@/lib/prompts/target";

/**
 * Yazma düzeltmesi cümle cümle yapılır: küçük yerel model bütün metni bir kerede düzeltince
 * girdiyi olduğu gibi kopyalıyor ya da hataları atlıyor.
 */
export function sentenceCheckSchema(t: TargetPack) {
  return z.object({
    corrected: z.string().describe("The sentence with only real errors fixed. If it is already correct, copy it EXACTLY."),
    errors: z
      .array(
        z.object({
          original: z.string().describe("The wrong words, copied exactly from the sentence."),
          corrected: z.string().describe("The fixed words."),
          type: z.enum(t.mistakeTypes),
          explanationTr: z.string().describe("The rule in one short sentence, in the learner's native language."),
        }),
      )
      .max(5)
      .describe("One entry per real error. Empty if the sentence is correct."),
  });
}

export type SentenceCheck = z.infer<ReturnType<typeof sentenceCheckSchema>>;

/**
 * Örnekler koç örneklerinden türetilir: düzeltmeler cümleye uygulanır, böylece her dil paketinde
 * ayrıca yazma örneği tutmak gerekmez. Biri hatalı, biri doğru cümle.
 */
export function sentenceExamples(t: TargetPack): string {
  const blocks = [...t.coach.examples.matchAll(/learner says: "(.+)"\n(?:[^{\n].*\n)?(\{.*\})/g)];
  return blocks
    .map(([, said, json]) => {
      const { corrections } = JSON.parse(json) as { corrections: SentenceCheck["errors"] };
      const corrected = corrections.reduce((s, c) => s.replace(c.original, c.corrected), said);
      return `Sentence: ${JSON.stringify(said)}\n${JSON.stringify({ corrected, errors: corrections })}`;
    })
    .join("\n");
}

export function buildSentenceCheckPrompt(opts: { sentence: string; text: string; task: string; level: string; lang: Language; target: TargetPack }) {
  const { lang, target: t } = opts;
  const system = `You are a careful ${t.name} teacher. You correct ONE sentence from a text written by a ${lang.name}-speaking learner (level ${opts.level}).
Return ONE JSON object:
- "corrected": the sentence with only real errors fixed: grammar, spelling, wrong words (${t.coach.checkFor}). Keep the learner's meaning, words and style. If the sentence is already correct, copy it EXACTLY.
- "errors": one entry per real error, with "original" (the wrong words copied exactly), "corrected", "type" (exactly one of: ${t.mistakeTypes.join(", ")}) and "explanationTr" (the rule in one short ${lang.name} sentence). Return [] if you changed nothing.
Do not improve style, do not make the sentence more formal, and do not invent errors. ${t.coach.falsePositiveNote}
If the sentence is in ${lang.name} and not in ${t.name}, translate it into ${t.name} in "corrected" and return one error of type "vocabulary".

Examples (never copy their sentences):
${sentenceExamples(t)}
${nativeLanguageRule(lang)}${examplesNote(lang)}${targetFieldRule(t)}`;
  const prompt = `The learner's task: ${opts.task}
The whole text, for context only:
"""
${opts.text}
"""
Correct ONLY this sentence: ${JSON.stringify(opts.sentence)}
Write every "explanationTr" in ${lang.name}.`;
  return { system, prompt };
}

export const WritingReviewSchema = z.object({
  taskDone: z.boolean().describe("true if the text does what the task asks."),
  strengthTr: z.string().describe("One concrete thing the learner did well, in their native language, to the learner directly."),
  nextStepTr: z.string().describe("The ONE most useful thing to work on next, in their native language, to the learner directly."),
  naturalVersion: z.string().describe("The whole text as a native speaker would write it, in the language being learned."),
});

export function buildWritingReviewPrompt(opts: { text: string; task: string; level: string; lang: Language; target: TargetPack }) {
  const { lang, target: t } = opts;
  const system = `You are a kind ${t.name} teacher. A ${lang.name}-speaking learner (level ${opts.level}, goal B2) wrote a short text.
Return ONE JSON object:
- "taskDone": does the text do what the task asks?
- "strengthTr": ONE short ${lang.name} sentence about something concrete the learner did well.
- "nextStepTr": ONE short ${lang.name} sentence with the single most useful thing to practise next.
- "naturalVersion": the same text written the way a native ${t.name} speaker would write it, about the same length, at a level the learner can still follow (at most one level above ${opts.level}). Keep the meaning; do not add new facts.
Speak to the learner directly and informally, never as "the learner" or "the student".
${nativeLanguageRule(lang)}${targetFieldRule(t)}`;
  return { system, prompt: `Task: ${opts.task}\n\nText:\n${opts.text}` };
}
