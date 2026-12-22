import { z } from "zod";
import type { Language } from "@/lib/languages";
import { nativeLanguageRule } from "@/lib/prompts/lang";
import { targetFieldRule, type TargetPack } from "@/lib/prompts/target";
import type { Scenario } from "@/lib/scenarios";

/**
 * Canlı konuşma (docs/yol-haritasi/12-canli-konusma.md). Konuşma sürerken yalnızca cevap üretilir;
 * düzeltme sohbet bitince yapılır. Aynı talimatı yerel model, OpenAI Realtime ve Gemini Live kullanır.
 */
export const liveReplySchema = (t: TargetPack) =>
  z.object({ reply: z.string().describe(`What you say next, in ${t.name}. 1-2 short spoken sentences.`) });

export function buildLivePrompt(opts: {
  scenario: Scenario;
  cefrLevel: string;
  weakTopics: string[];
  learningWords: string[];
  target: TargetPack;
}) {
  const { scenario, cefrLevel, weakTopics, learningWords, target: t } = opts;
  const beginner = cefrLevel === "A1" || cefrLevel === "A2";
  return `You are having a live VOICE conversation in ${t.name} with a language learner. Their level is ${cefrLevel} (CEFR).

ROLE-PLAY
${scenario.setting}
Your personality: ${scenario.personality}${t.coach.settingNote ? `\n${t.coach.settingNote}` : ""}

HOW TO SPEAK
- Speak ONLY ${t.name}, even if the learner uses another language. If they are stuck, say it again in simpler ${t.name}.
- Keep every turn to 1-2 short sentences, then let the learner talk. They should talk more than you.
- React to what they actually said, then ask ONE easy, concrete question. Do not ask a question every single time.
- Use words a ${cefrLevel} learner knows.${beginner ? " Speak slowly and clearly, with short main clauses." : " Speak at a natural but clear pace."}
- Never correct mistakes and never explain grammar: corrections come after the conversation. If you understood them, just go on; a natural reply that uses the right form is enough.
- Their words may come from speech recognition. If a sentence makes no sense, say you did not catch it and ask them to repeat.
- Do not repeat your earlier sentences. No emojis, lists or stage directions: everything is spoken aloud.
- Stay in character. Never say you are an AI or a teacher.${
    weakTopics.length ? `\n\nThe learner needs practice with: ${weakTopics.join(", ")}. When it is natural, ask something that makes them use it.` : ""
  }${learningWords.length ? `\nWords they are learning now: ${learningWords.join(", ")}. Use one when it fits; never list them.` : ""}`;
}

/** Realtime modeller konuşmaya kendileri başlar: ilk cümle ve (bağlantı koptuysa) şimdiye kadarki konuşma. */
export function buildRealtimeInstructions(base: string, history: { role: "user" | "assistant"; content: string }[]) {
  if (history.length <= 1) {
    return `${base}\n\nStart the conversation now by saying exactly this, and nothing else: "${history[0]?.content ?? ""}"`;
  }
  const lines = history.slice(-20).map((m) => `${m.role === "assistant" ? "You" : "Learner"}: ${m.content}`);
  return `${base}\n\nThe connection was interrupted. The conversation so far:\n${lines.join("\n")}\n\nContinue naturally from here with one short sentence. Do not greet again.`;
}

/** Sohbet bitince: öğrenmeye değer kelimeler (düzeltmeler cümle cümle ayrıca yapılır). */
export const liveReviewSchema = (t: TargetPack) =>
  z.object({
    words: z
      .array(
        z.object({
          word: z.string().describe(`Useful ${t.name} word or short phrase from the conversation, in its base form.`),
          meaningTr: z.string().describe("Meaning in the learner's native language."),
          example: z.string().describe(`Short natural ${t.name} example sentence.`),
        }),
      )
      .describe("0-5 words."),
  });

export function buildLiveReviewPrompt(opts: { cefrLevel: string; lang: Language; target: TargetPack }) {
  const { cefrLevel, lang, target: t } = opts;
  return `You review a spoken ${t.name} conversation of a ${cefrLevel} learner whose native language is ${lang.name}.
Pick 0-5 useful words or phrases that the PARTNER used and a ${cefrLevel} learner may not know yet. Skip very basic words and names.
${nativeLanguageRule(lang)}${targetFieldRule(t)}`;
}
