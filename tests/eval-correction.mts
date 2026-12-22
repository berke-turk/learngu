/**
 * Düzeltme kalitesi ölçümü (gerçek yerel model; `npm test`e dahil değil):
 *   npx tsx --conditions=react-server tests/eval-correction.mts de
 * Doğru cümle değişmemeli, yanlış cümle beklenen hale gelmeli.
 */
import dotenv from "dotenv";
dotenv.config({ path: ".env.local", quiet: true });
const { callLocal } = await import("@/lib/ai-local");
const { applyGrammarRules } = await import("@/lib/grammar-rules");
const { getLanguage } = await import("@/lib/languages");
const { normalize } = await import("@/lib/lesson-quality");
const { targetPack } = await import("@/lib/prompts/target");
const { buildSentenceCheckPrompt, sentenceCheckSchema } = await import("@/lib/prompts/writing");

/** [cümle, kabul edilen düzeltmeler]; düzeltme yoksa cümle zaten doğru */
const SETS: Record<string, [string, string[]][]> = {
  de: [
    ["Am Samstag ich habe mit mein Freund ins Kino gegangen.", ["Am Samstag bin ich mit meinem Freund ins Kino gegangen."]],
    ["Ich möchte ein Kaffee mit Milch, bitte.", ["Ich möchte einen Kaffee mit Milch, bitte."]],
    ["Was kostet das?", []],
    ["Ich habe gestern nach Berlin gefahren.", ["Ich bin gestern nach Berlin gefahren."]],
    ["Ich arbeite seit drei Jahren als Entwickler.", []],
    ["Er hat heute kein Zeit.", ["Er hat heute keine Zeit."]],
    ["Ich lerne Deutsch, weil ich will in Berlin arbeiten.", ["Ich lerne Deutsch, weil ich in Berlin arbeiten will."]],
    ["Kannst du mir bitte helfen?", []],
    ["Ich helfe meine Mutter.", ["Ich helfe meiner Mutter."]],
    ["Heute Abend gehen wir zusammen essen.", []],
    ["Ich stehe jeden Tag um sieben Uhr auf.", []],
    ["Das Buch ist interessant, und ich lese es gern.", []],
  ],
  en: [
    ["Yesterday I have finished the report.", ["Yesterday I finished the report."]],
    ["She don't like coffee.", ["She doesn't like coffee."]],
    ["I've been working here for two years.", []],
    ["He is more taller than me.", ["He is taller than me."]],
    ["Could you send me the file, please?", []],
    ["I am agree with you.", ["I agree with you."]],
    ["We usually have lunch together.", []],
    ["There is many people in the office.", ["There are many people in the office."]],
  ],
};

const code = process.argv[2] ?? "de";
const t = targetPack(code);
const lang = getLanguage("tr");
let kept = 0;
let fixed = 0;
let rights = 0;
let wrongs = 0;
const started = Date.now();
for (const [sentence, ok] of SETS[code]) {
  const { system, prompt } = buildSentenceCheckPrompt({ sentence, text: sentence, task: "Write a short text.", level: "A2", lang, target: t });
  const out = await callLocal({ system, history: [], prompt, schema: sentenceCheckSchema(t), maxTokens: 900 });
  out.corrected = applyGrammarRules(code, out.corrected).sentence;
  const same = normalize(out.corrected) === normalize(sentence);
  const good = ok.length ? ok.some((o) => normalize(o) === normalize(out.corrected)) : same;
  if (ok.length) { wrongs++; fixed += Number(good); } else { rights++; kept += Number(good); }
  if (!good) console.log(good ? "  ✓" : "  ✗", sentence, "→", out.corrected, "|", out.errors.map((e) => `${e.type}: ${e.explanationTr}`).join(" / "));
}
console.log(`[${code}] doğru cümle korunan ${kept}/${rights}, yanlış düzeltilen ${fixed}/${wrongs}, ${((Date.now() - started) / 1000).toFixed(0)} sn`);
process.exit(0);
