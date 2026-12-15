import { z } from "zod";
import type { Language } from "@/lib/languages";
import { examplesNote, nativeLanguageRule } from "@/lib/prompts/lang";
import { targetFieldRule, type TargetPack } from "@/lib/prompts/target";
import type { Scenario } from "@/lib/scenarios";

/** "Ne diyeceğimi bilmiyorum" — koçun son mesajı için ana dilde çeviri ve örnek cevaplar. */
export const HintSchema = z.object({
  questionTr: z.string().describe("Natural translation of the coach's last message into the learner's native language."),
  suggestions: z
    .array(
      z.object({
        level: z.enum(["simple", "medium", "advanced"]),
        en: z.string().describe("A possible answer the learner could say, in first person, in the language they are learning."),
        tr: z.string().describe("Meaning of that answer in the learner's native language."),
      }),
    )
    .describe("Exactly 3 possible answers: one simple, one medium, one advanced."),
  usefulPhrases: z
    .array(z.object({ en: z.string(), tr: z.string() }))
    .describe("0-3 short phrases that help answer this kind of question."),
});

export type HintResponse = z.infer<typeof HintSchema>;

export function buildHintSystemPrompt(opts: { scenario: Scenario; cefrLevel: string; lang: Language; target: TargetPack }): string {
  const { scenario, cefrLevel, lang, target: t } = opts;
  const L = lang.name;
  const T = t.name;
  return `You help a ${L}-speaking software developer (${T} level ${cefrLevel}, goal B2) who is stuck in a ${T} role-play conversation and doesn't know what to say.

The role-play: ${scenario.setting}
In the conversation, "assistant" is the role-play partner and "user" is the learner.

Answer with ONE JSON object:
- "questionTr": translate the partner's LAST message into natural ${L} so the learner understands it.
- "suggestions": exactly 3 answers the LEARNER could give to that last message, written in ${T} ("en" field) in first person as the learner, realistic for a software developer, each with its ${L} meaning in "tr":
  1. "simple": one short sentence, A2 level.
  2. "medium": one or two sentences, B1 level.
  3. "advanced": two sentences, B2 level, with a natural phrase a native speaker would use.
- "usefulPhrases": up to 3 short reusable phrases for this kind of answer, with ${L} meanings.

${t.hint.example}
${nativeLanguageRule(lang)}${examplesNote(lang)}${targetFieldRule(t)}`;
}
