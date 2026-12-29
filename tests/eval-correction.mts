/**
 * Düzeltme kalitesi ölçümü (gerçek yerel model; `npm test`e dahil değil):
 *   npx tsx --conditions=react-server tests/eval-correction.mts de [ana dil] [tekrar] [yalnızca bunu içeren cümleler]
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
const { WRITING_TASKS } = await import("@/lib/writing-types");

// Bazı hatalar yalnızca cümle bir metnin içindeyken çıkıyor
const MAIL = "Hallo Anna, können wir unser Meeting verschieben? Morgen ich habe einen Termin beim Arzt. Ich habe am Vormittag nicht Zeit. Passt dir vielleicht der Donnerstag? Viele Grüße, Alex";

/** [cümle, kabul edilen düzeltmeler, içinde geçtiği metin]; düzeltme yoksa cümle zaten doğru */
const SETS: Record<string, [string, string[], string?][]> = {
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
    ["Passt dir vielleicht der Donnerstag?", [], MAIL],
    ["Der Termin am Montag passt mir gut.", []],
    ["Mir gefällt der neue Film.", []],
    ["Ich habe am Vormittag nicht Zeit.", ["Ich habe am Vormittag keine Zeit."], MAIL],
    ["Ich habe nicht ein Auto.", ["Ich habe kein Auto."]],
  ],
  nl: [
    ["Gisteren ik ben naar de bioscoop gegaan.", ["Gisteren ben ik naar de bioscoop gegaan."]],
    ["Ik heb gisteren naar Utrecht gegaan.", ["Ik ben gisteren naar Utrecht gegaan."]],
    ["Ik heb twee uur thuis gebleven.", ["Ik ben twee uur thuis gebleven."]],
    ["Wat kost dat?", []],
    ["Ik werk al drie jaar als ontwikkelaar.", []],
    ["Hij heeft vandaag niet tijd.", ["Hij heeft vandaag geen tijd."]],
    ["Ik leer Nederlands omdat ik wil in Utrecht werken.", ["Ik leer Nederlands omdat ik in Utrecht wil werken.", "Ik leer Nederlands omdat ik in Utrecht werken wil."]],
    ["Kun je me even helpen?", []],
    ["We wonen in een grote huis.", ["We wonen in een groot huis."]],
    ["Ik zoek een nieuw fiets.", ["Ik zoek een nieuwe fiets."]],
    ["De meisje speelt in de tuin.", ["Het meisje speelt in de tuin."]],
    ["Vanavond gaan we samen uit eten.", []],
    ["Ik sta elke dag om zeven uur op.", []],
    ["Mijn broer werk in Den Haag.", ["Mijn broer werkt in Den Haag."]],
    ["Heb je morgen tijd?", []],
    ["Ik ben moe, want ik heb slecht geslapen.", []],
    ["Ik denk dat hij het gedaan heeft.", []],
    ["Kunt u mij vertellen waar het station is?", []],
    ["Ik heb niet een auto.", ["Ik heb geen auto."]],
    ["Ik moet boodschappen te doen.", ["Ik moet boodschappen doen."]],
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
const lang = getLanguage(process.argv[3] ?? "tr");
const repeat = Number(process.argv[4] ?? 1);
let kept = 0;
let fixed = 0;
let rights = 0;
let wrongs = 0;
// Açıklamasız değişiklikler: ilk cevapta kaç tane, ikinci sorudan sonra kaçı doğru (lib/sentence-check.ts ile aynı kural)
let unexplained = 0;
let settled = 0;
let before = 0;
const started = Date.now();
const set = SETS[code].filter(([s]) => s.includes(process.argv[5] ?? ""));
for (const [sentence, ok, text] of Array.from({ length: repeat }, () => set).flat()) {
  const { system, prompt } = buildSentenceCheckPrompt({ sentence, text: text ?? sentence, task: text ? WRITING_TASKS.postpone.prompt : "Write a short text.", level: "A2", lang, target: t });
  const ask = (p: string) => callLocal({ system, history: [], prompt: p, schema: sentenceCheckSchema(t), maxTokens: 900 });
  const matches = (s: string) => (ok.length ? ok : [sentence]).some((o) => normalize(o) === normalize(applyGrammarRules(code, s).sentence));
  const bare = (o: { corrected: string; errors: unknown[] }) => !o.errors.length && normalize(o.corrected) !== normalize(sentence);
  let out = await ask(prompt);
  before += Number(matches(out.corrected));
  if (bare(out)) {
    unexplained++;
    const first = out.corrected;
    const again = await ask(prompt);
    out = bare(again) && normalize(again.corrected) !== normalize(first) ? { ...again, corrected: sentence } : again;
    settled += Number(matches(out.corrected));
    console.log("  ↻", sentence, "→", first, "→", again.corrected, `(${again.errors.length} hata)`);
  }
  out.corrected = applyGrammarRules(code, out.corrected).sentence;
  const same = normalize(out.corrected) === normalize(sentence);
  const good = ok.length ? ok.some((o) => normalize(o) === normalize(out.corrected)) : same;
  if (ok.length) { wrongs++; fixed += Number(good); } else { rights++; kept += Number(good); }
  if (!good) console.log(good ? "  ✓" : "  ✗", sentence, "→", out.corrected, "|", out.errors.map((e) => `${e.type}: ${e.explanationTr}`).join(" / "));
}
console.log(`[${code}, ${lang.code}] ilk cevap doğru ${before}/${rights + wrongs}; açıklamasız değişiklik ${unexplained}, ikinci sorudan sonra doğru ${settled}`);
console.log(`[${code}] doğru cümle korunan ${kept}/${rights}, yanlış düzeltilen ${fixed}/${wrongs}, ${((Date.now() - started) / 1000).toFixed(0)} sn`);
process.exit(0);
