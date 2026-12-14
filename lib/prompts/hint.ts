import { z } from "zod";
import type { Language } from "@/lib/languages";
import { examplesNote, nativeLanguageRule } from "@/lib/prompts/lang";
import type { Scenario } from "@/lib/scenarios";

/** "Ne diyeceğimi bilmiyorum" — koçun son mesajı için ana dilde çeviri ve örnek cevaplar. */
export const HintSchema = z.object({
  questionTr: z.string().describe("Natural translation of the coach's last message into the learner's native language."),
  suggestions: z
    .array(
      z.object({
        level: z.enum(["simple", "medium", "advanced"]),
        en: z.string().describe("A possible answer the learner could say, in first person."),
        tr: z.string().describe("Meaning of that answer in the learner's native language."),
      }),
    )
    .describe("Exactly 3 possible answers: one simple, one medium, one advanced."),
  usefulPhrases: z
    .array(z.object({ en: z.string(), tr: z.string() }))
    .describe("0-3 short phrases that help answer this kind of question."),
});

export type HintResponse = z.infer<typeof HintSchema>;

export function buildHintSystemPrompt(opts: { scenario: Scenario; cefrLevel: string; lang: Language }): string {
  const { scenario, cefrLevel, lang } = opts;
  const L = lang.name;
  return `You help a ${L}-speaking software developer (English level ${cefrLevel}, goal B2) who is stuck in an English role-play conversation and doesn't know what to say.

The role-play: ${scenario.setting}
In the conversation, "assistant" is the role-play partner and "user" is the learner.

Answer with ONE JSON object:
- "questionTr": translate the partner's LAST message into natural ${L} so the learner understands it.
- "suggestions": exactly 3 answers the LEARNER could give to that last message, written in first person as the learner, realistic for a software developer, each with its ${L} meaning in "tr":
  1. "simple": one short sentence, A2 level.
  2. "medium": one or two sentences, B1 level.
  3. "advanced": two sentences, B2 level, with a natural phrase a native speaker would use.
- "usefulPhrases": up to 3 short reusable phrases for this kind of answer, with ${L} meanings.

Example — partner's last message: "Could you start by telling me a little about yourself?"
{"questionTr":"Bana biraz kendinden bahsederek başlayabilir misin?","suggestions":[{"level":"simple","en":"I'm Deniz, and I'm a backend developer from Turkey.","tr":"Ben Deniz, Türkiye'den bir backend geliştiriciyim."},{"level":"medium","en":"Sure. I'm a backend developer with three years of experience, and I mostly work with Node.js.","tr":"Tabii. Üç yıllık deneyime sahip bir backend geliştiriciyim ve çoğunlukla Node.js ile çalışıyorum."},{"level":"advanced","en":"Of course. I've been working as a backend developer for about three years, mainly building APIs with Node.js. Lately I've been focusing on performance and scalability.","tr":"Tabii ki. Yaklaşık üç yıldır backend geliştirici olarak çalışıyorum, çoğunlukla Node.js ile API'ler geliştiriyorum. Son zamanlarda performans ve ölçeklenebilirliğe odaklanıyorum."}],"usefulPhrases":[{"en":"I've been working as ... for ... years","tr":"... yıldır ... olarak çalışıyorum"},{"en":"Lately I've been focusing on ...","tr":"Son zamanlarda ...'e odaklanıyorum"}]}
${nativeLanguageRule(lang)}${examplesNote(lang)}`;
}
