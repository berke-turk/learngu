import { z } from "zod";
import type { Language } from "@/lib/languages";
import { examplesNote, nativeLanguageRule } from "@/lib/prompts/lang";

/** Seçili metni çevir: öğrencinin bilmediği kelime, kalıp ya da cümle (cümle bağlamıyla birlikte). */
export const TranslateSchema = z.object({
  translationTr: z
    .string()
    .describe(
      "Meaning in the learner's native language of ONLY the words inside ⟦ ⟧ as they are used in this sentence. Never translate the rest of the sentence.",
    ),
  baseForm: z
    .string()
    .describe(
      'Dictionary form if the selection is a word or a short phrase (e.g. "looking for" → "look for", "went" → "go", "apartments" → "apartment"). Empty string if the selection is a full sentence.',
    ),
  noteTr: z
    .string()
    .describe(
      "One short note in the learner's native language ONLY if the selection is an idiom, phrasal verb, fixed expression, a grammar structure (e.g. have been + -ing, going to, used to) or has a meaning different from its words; otherwise an empty string.",
    ),
});

export type TranslateResult = z.infer<typeof TranslateSchema>;

const SENTENCE_END = /[.!?…]["')\]]?(?=\s|$)/g;

/**
 * Seçimin geçtiği cümleyi bul ve seçimi ⟦ ⟧ ile işaretle. Model böylece seçimin cümlenin neresi
 * olduğunu görür; yalnızca bir parçası seçildiğinde bütün cümleyi çevirmez.
 * whole: seçim cümlenin (neredeyse) tamamı mı?
 */
export function locateSelection(text: string, context: string): { sentence: string; whole: boolean } {
  let at = context.indexOf(text);
  if (at < 0) at = context.toLowerCase().indexOf(text.toLowerCase());
  if (at < 0) return { sentence: `⟦${text}⟧`, whole: true };

  // Seçimin başladığı cümlenin başı ve bittiği cümlenin sonu
  let start = 0;
  let end = context.length;
  for (const m of context.matchAll(SENTENCE_END)) {
    const stop = m.index + m[0].length;
    if (stop <= at) start = stop;
    else if (stop >= at + text.length) {
      end = stop;
      break;
    }
  }
  const before = context.slice(start, at).trimStart();
  const after = context.slice(at + text.length, end).trimEnd();
  const sentence = `${before}⟦${context.slice(at, at + text.length)}⟧${after}`;
  // Seçimin dışında yalnızca noktalama kaldıysa bütün cümle seçilmiştir.
  const whole = !/[\p{L}\p{N}]/u.test(before + after);
  return { sentence, whole };
}

export function buildTranslatePrompt(opts: {
  text: string;
  sentence: string;
  whole: boolean;
  cefrLevel: string;
  retryNote?: string;
  lang: Language;
}) {
  const L = opts.lang.name;
  const system = `You are a dictionary and translator for a ${L}-speaking learner of English (level ${opts.cefrLevel}).
The learner selected some English words they don't understand. In the sentence, the selected words are marked with ⟦ ⟧. Explain ONLY those words, in ${L}.

Answer with ONE JSON object:
- "translationTr": the ${L} meaning of ONLY the words inside ⟦ ⟧, as used in this sentence. Never translate the words outside ⟦ ⟧.
  - A word or phrase: give its meaning like a dictionary (verbs in infinitive form, e.g. in Turkish "anlamak, çözmek"; nouns in base form). 1-4 words, separated by commas if there are close alternatives.
  - A grammar piece that has no meaning on its own (e.g. "have been", "is going to", "used to", "would have"): say in a few ${L} words what it adds to the verb in this sentence (e.g. in Turkish "-dır / -den beri ... -iyor"), and explain the structure in "noteTr".
  - The whole sentence inside ⟦ ⟧: translate the whole sentence into natural, grammatically correct ${L}.
- "baseForm": the dictionary form for a word or short phrase; for a grammar structure, the structure itself (e.g. "used to + verb", "would have + V3"); empty string for a full sentence.
- When you give an example in "noteTr", use the person of the sentence (I, you, we ... in ${L}).
- "noteTr": one short ${L} sentence only when the selection is an idiom, phrasal verb, fixed expression or grammar structure, or means something different from its separate words. Otherwise empty string.

Examples:
Sentence: "You're ⟦calling about⟧ the apartment on Linden Street, right?"
{"translationTr":"(bir konu) için aramak","baseForm":"call about","noteTr":"\\"call about something\\": bir konu hakkında telefonla aramak."}

Sentence: "Let's ⟦touch base⟧ after the standup."
{"translationTr":"görüşmek, durum hakkında konuşmak","baseForm":"touch base","noteTr":"\\"touch base\\": kısa bir görüşmeyle birbirini bilgilendirmek."}

Sentence: "⟦She has been⟧ waiting for the bus since nine."
{"translationTr":"-den beri ...-iyor (hâlâ süren eylem)","baseForm":"have been + -ing","noteTr":"Present perfect continuous: geçmişte başlayıp hâlâ süren eylem. 'She has been waiting since nine' = 'Dokuzdan beri bekliyor.'"}

Sentence: "We are ⟦going to⟧ release the app next month."
{"translationTr":"-ecek, -acak (planlanmış gelecek)","baseForm":"be going to","noteTr":"\\"be going to + fiil\\": önceden planlanmış bir gelecek eylem."}

Sentence: "⟦I went to the office yesterday.⟧"
{"translationTr":"Dün ofise gittim.","baseForm":"","noteTr":""}

Sentence: "⟦Great. Are you free on Friday afternoon?⟧"
{"translationTr":"Harika. Cuma öğleden sonra müsait misin?","baseForm":"","noteTr":""}

Sentence: "The tests ⟦keep breaking⟧ after every merge."
{"translationTr":"sürekli bozulmak","baseForm":"keep + -ing","noteTr":"\\"keep + fiil-ing\\": bir şeyi sürekli, tekrar tekrar yapmak."}

Sentence: "The ⟦apartments⟧ are near the station."
{"translationTr":"daireler","baseForm":"apartment","noteTr":""}
${nativeLanguageRule(opts.lang)}${examplesNote(opts.lang)}`;

  const prompt = `Sentence: ${JSON.stringify(opts.sentence)}
Selected: ${JSON.stringify(opts.text)} — ${opts.whole ? "the whole sentence" : "only a PART of the sentence: explain only these words"}${
    opts.retryNote ? `\n${opts.retryNote}` : ""
  }`;
  return { system, prompt };
}
