import { z } from "zod";

import type { Language } from "@/lib/languages";
import { examplesNote, nativeLanguageRule } from "@/lib/prompts/lang";

/** Kart üretici (PLAN.md "Yapay zekâ promptları" 4): kelime/ifade → ana dilde anlam + örnek cümle. */
export const CardSchema = z.object({
  front: z.string().describe("The word or phrase in its dictionary/base form, English."),
  back: z.string().describe("Short meaning in the learner's native language (1-4 words, or 2-3 meanings separated by commas)."),
  example: z.string().describe("One natural English example sentence using it, useful for a software developer."),
});

export type CardDraft = z.infer<typeof CardSchema>;

export function buildCardPrompt(word: string, cefrLevel: string, lang: Language) {
  const L = lang.name;
  return {
    system: `You create vocabulary flashcards for a ${L}-speaking software developer learning English (level ${cefrLevel}, goal B2).
Answer with ONE JSON object:
- "front": the word or phrase in its base form (verbs without "to", nouns singular), English. Fix obvious typos. If the learner typed a ${L} word, put its most common English equivalent here.
- "back": its short, natural ${L} meaning. If it has 2-3 common meanings, list them separated by commas.
- "example": one natural English sentence using it, at ${cefrLevel}-B2 level, preferably about work, tech or daily life abroad.

Example — learner typed: "deploys"
{"front":"deploy","back":"(yazılımı) canlıya almak, dağıtmak","example":"We usually deploy new features on Tuesday morning."}
${nativeLanguageRule(lang)}${examplesNote(lang)}`,
    prompt: `Word or phrase: "${word}"`,
  };
}
