import { z } from "zod";
import type { Language } from "@/lib/languages";
import { examplesNote, nativeLanguageRule, scriptRule } from "@/lib/prompts/lang";

/** Dinleme + okuma metni üretici (PLAN.md "Günlük program" 3, v2 "Dinleme + okuma modülü"). */
export const ReadingQuestionSchema = z.object({
  part: z.enum(["listening", "reading"]),
  question: z.string().describe("A simple English question about the text."),
  options: z.array(z.string()).min(2).max(3).describe("2 or 3 short options; exactly one is correct."),
  answer: z.string().describe("The correct option, copied exactly."),
  explanationTr: z
    .string()
    .describe("One short sentence in the learner's native language that points to the part of the text that gives the answer."),
});

export const ReadingSchema = z.object({
  titleEn: z.string().describe("Short English title."),
  titleTr: z.string().describe("The title in the learner's native language."),
  paragraphs: z.array(z.string()).min(2).max(4).describe("The text, 2-4 paragraphs."),
  questions: z.array(ReadingQuestionSchema).length(7),
  keyWords: z
    .array(z.object({ word: z.string(), meaningTr: z.string() }))
    .length(5)
    .describe("5 useful words or phrases from the text (base form) with their meaning in the learner's native language in this text."),
});

export type ReadingDraft = z.infer<typeof ReadingSchema>;
export type ReadingQuestion = z.infer<typeof ReadingQuestionSchema>;

/** Seviyeye göre metin uzunluğu ve dil. */
const LEVEL_GUIDE: Record<string, { words: string; style: string }> = {
  A1: {
    words: "90-130",
    style:
      "Very simple English: present simple and a little past simple, short sentences (max 12 words), the most common 1000 words, no idioms.",
  },
  A2: {
    words: "130-180",
    style: "Simple English: present, past and future (will / going to), short sentences, common words, very few idioms.",
  },
  B1: {
    words: "180-250",
    style: "Clear standard English: all common tenses, some linking words (however, because, although), a few useful phrasal verbs.",
  },
  B2: {
    words: "250-320",
    style: "Natural English like a magazine article: varied tenses, passive, phrasal verbs and collocations.",
  },
  C1: { words: "300-380", style: "Rich, natural English like a quality newspaper." },
};

export function levelGuide(level: string) {
  return LEVEL_GUIDE[level] ?? LEVEL_GUIDE.B1;
}

export function buildReadingPrompt(opts: { level: string; topicHint: string; avoidTitles: string[]; lang: Language }) {
  const g = levelGuide(opts.level);
  const L = opts.lang.name;
  const system = `You write short listening and reading texts for a ${L}-speaking learner of English (level ${opts.level}, goal B2).
The text is first LISTENED to (read aloud by a voice engine) and then READ. Write it like a real short article, story or blog post — interesting, with concrete details (names, places, numbers, times) that questions can ask about.

Return ONE JSON object:
- "titleEn": short English title. "titleTr": the title in ${L}.
- "paragraphs": 2-4 paragraphs, ${g.words} words in total. ${g.style} No lists, no markdown, no emojis, no headings inside the text.
- "questions": exactly 7 multiple-choice questions, in this order:
  - 3 with "part":"listening": the main idea and clear details a listener can catch (who, where, when, what happened). In the same order as the text.
  - 4 with "part":"reading": details, the meaning of a word or phrase in the text, and one "True or False?" statement (options ["True","False"]).
  - "question": simple English, easier than the text. "options": 3 short options (2 for True/False); exactly ONE option is correct according to the text, the others are clearly wrong according to the text. "answer": the correct option, copied exactly.
  - Every question must be answerable ONLY from the text, never from general knowledge.
  - Every question asks about a DIFFERENT detail; never ask twice about the same fact.
  - "explanationTr": one short ${L} sentence quoting or pointing to the part of the text that gives the answer, e.g. "Metinde 'She moved to Berlin in 2019' yazıyor."
- "keyWords": 5 useful words or phrases from the text for this level (dictionary form, e.g. "look forward to") with their ${L} DICTIONARY meaning (e.g. for Turkish: "look forward to" → "dört gözle beklemek"). The meaning is a translation of the word itself, never a question like "In which city" or "How long".
${scriptRule(opts.lang)}
${nativeLanguageRule(opts.lang)}${examplesNote(opts.lang)}`;

  const prompt = `Topic: ${opts.topicHint}.
${opts.avoidTitles.length ? `Write about something different from these earlier texts: ${opts.avoidTitles.join("; ")}.` : ""}`;
  return { system, prompt };
}

/** Denetçi: soruları cevap anahtarını görmeden, yalnızca metne bakarak cevaplar. */
export const ReadingVerifySchema = z.object({
  items: z.array(
    z.object({
      n: z.number(),
      answer: z.string().describe("The option that is correct according to the text, copied exactly; empty string if none or more than one fits."),
    }),
  ),
});

export function buildReadingVerifyPrompt(text: string, questions: { n: number; question: string; options: string[] }[]) {
  const system = `You are a careful exam checker. Read the text and answer each multiple-choice question ONLY from the text.
For each question copy exactly the ONE option that the text supports. If no option or more than one option fits the text, write an empty string.
Answer with ONE JSON object: {"items":[{"n":1,"answer":"..."}, ...]}, one item per question in the same order.`;
  const prompt = `TEXT:
${text}

QUESTIONS:
${questions.map((q) => `${q.n}. ${q.question}\n   Options: ${q.options.join(" | ")}`).join("\n")}`;
  return { system, prompt };
}

/** Tek bir sorunlu sorunun yerine yenisini yazdır. */
export function buildReadingQuestionFixPrompt(opts: {
  text: string;
  level: string;
  part: "listening" | "reading";
  problem: string;
  avoid: string[];
  lang: Language;
}) {
  const L = opts.lang.name;
  const system = `You write ONE multiple-choice question about an English text for a ${L}-speaking learner (level ${opts.level}).
Rules: the question is in simple English and can be answered ONLY from the text; it asks about a detail that the other questions below do NOT ask about; 3 short options (or ["True","False"] for a True/False statement); exactly ONE option is correct according to the text and the others are clearly wrong according to the text; "answer" is the correct option copied exactly; "explanationTr" is one short sentence in ${L.toUpperCase()} pointing to the part of the text that gives the answer, e.g. "Metinde 'She moved to Berlin in 2019' yazıyor."
${opts.part === "listening" ? 'This is a "listening" question: ask about the main idea or a clear detail a listener can catch.' : 'This is a "reading" question: ask about a detail or the meaning of a word or phrase in the text.'}
Answer with ONE JSON object: {"part","question","options","answer","explanationTr"}.
${nativeLanguageRule(opts.lang)}${examplesNote(opts.lang)}`;
  const prompt = `TEXT:
${opts.text}

A previous question was rejected: ${opts.problem}
Write a NEW "${opts.part}" question about a different detail. The other questions (do not repeat them or ask about the same facts):
${opts.avoid.map((a) => `- ${a}`).join("\n")}`;
  return { system, prompt };
}
