import { z } from "zod";

import type { Language } from "@/lib/languages";
import { examplesNote, nativeLanguageRule } from "@/lib/prompts/lang";

const EMOJI_RULE =
  "A single emoji that clearly shows the word if it is concrete (a colour, animal, food, object, weather, place, body part, vehicle...). Empty string if the word is abstract or you are not sure.";
const EXAMPLE_TR_RULE =
  "The example sentence translated into natural, everyday language in the learner's native language (a full sentence, not word by word).";

/** Kart üretici (PLAN.md "Yapay zekâ promptları" 4): kelime/ifade → ana dilde anlam + örnek cümle (+ çevirisi). */
export const CardSchema = z.object({
  front: z.string().describe("The word or phrase in its dictionary/base form, English."),
  back: z.string().describe("Short meaning in the learner's native language (1-4 words, or 2-3 meanings separated by commas)."),
  example: z.string().describe("One natural English example sentence using it, useful for a software developer."),
  exampleTr: z.string().describe(EXAMPLE_TR_RULE),
  emoji: z.string().describe(EMOJI_RULE),
});

export type CardDraft = z.infer<typeof CardSchema>;

/** Eski kartları tamamlamak için: emoji + örnek cümlenin çevirisi ("Yazarak çalış" modu). */
export const EnrichSchema = z.object({
  emoji: z.string().describe(EMOJI_RULE),
  exampleTr: z.string().describe(EXAMPLE_TR_RULE),
});

export function buildEnrichPrompt(card: { front: string; back: string; example: string }, lang: Language) {
  const L = lang.name;
  return {
    system: `You complete an English vocabulary flashcard for a ${L}-speaking learner.
Answer with ONE JSON object: {"emoji": "...", "exampleTr": "..."}.
- "emoji": ${EMOJI_RULE}
  A wrong picture teaches the wrong meaning, so answer "" when in doubt. Never use more than one emoji.
- "exampleTr": the example sentence translated into natural ${L}, keeping the card's meaning of the word. Empty string if there is no example sentence.

Examples:
Word: "umbrella" (şemsiye) · Example: "Take an umbrella, it's going to rain."
{"emoji":"☂️","exampleTr":"Şemsiye al, yağmur yağacak."}
Word: "bottleneck" (darboğaz) · Example: "The database is the main bottleneck in our system."
{"emoji":"","exampleTr":"Sistemimizdeki asıl darboğaz veritabanı."}
${nativeLanguageRule(lang)}${examplesNote(lang)}`,
    prompt: `Word: "${card.front}" (${card.back})${card.example ? `\nExample: "${card.example}"` : "\nExample: (none)"}`,
  };
}

export function buildCardPrompt(word: string, cefrLevel: string, lang: Language) {
  const L = lang.name;
  return {
    system: `You create vocabulary flashcards for a ${L}-speaking software developer learning English (level ${cefrLevel}, goal B2).
Answer with ONE JSON object:
- "front": the word or phrase in its base form (verbs without "to", nouns singular), English. Fix obvious typos. If the learner typed a ${L} word, put its most common English equivalent here.
- "back": its short, natural ${L} meaning. If it has 2-3 common meanings, list them separated by commas.
- "example": one natural English sentence using it, at ${cefrLevel}-B2 level, preferably about work, tech or daily life abroad. It must contain the word itself.
- "exampleTr": the example sentence translated into natural ${L} (a full sentence, not word by word).
- "emoji": ${EMOJI_RULE}
  A wrong picture teaches the wrong meaning, so leave it empty when in doubt. Never use more than one emoji.

Examples — learner typed: "deploys"
{"front":"deploy","back":"(yazılımı) canlıya almak, dağıtmak","example":"We usually deploy new features on Tuesday morning.","exampleTr":"Yeni özellikleri genelde salı sabahı canlıya alırız.","emoji":""}
Learner typed: "umbrella"
{"front":"umbrella","back":"şemsiye","example":"Take an umbrella, it's going to rain this afternoon.","exampleTr":"Şemsiye al, öğleden sonra yağmur yağacak.","emoji":"☂️"}
${nativeLanguageRule(lang)}${examplesNote(lang)}`,
    prompt: `Word or phrase: "${word}"`,
  };
}
