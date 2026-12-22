import type { MistakeType } from "@/lib/mistake-types";

/**
 * Modelin düzenli olarak kaçırdığı ama kodla kesin yakalanabilen hatalar. Yalnızca istisnasız kurallar
 * buraya girer: emin olunmayan durumda cümleye dokunulmaz.
 */
export type RuleFix = { original: string; corrected: string; type: MistakeType; rule: "deSein" };

/** Perfekt'i her zaman "sein" ile kurulan fiiller (nesne almazlar, "haben" hiçbir anlamda doğru olmaz). */
const SEIN_ONLY =
  "gegangen|gekommen|geblieben|gewesen|aufgestanden|eingeschlafen|aufgewacht|angekommen|mitgekommen|zurückgekommen|weggegangen|ausgegangen|gereist|gewachsen|gestorben|passiert|geschehen";
/** "Ich habe das Auto gefahren" doğrudur; ama bir yere gidiliyorsa (nach ...) yalnızca "sein" olur. */
const SEIN_WITH_DIRECTION = "nach\\s+\\p{Lu}\\p{L}+\\s+(?:gefahren|geflogen|gelaufen)";
const TO_SEIN: Record<string, string> = { habe: "bin", hast: "bist", hat: "ist", haben: "sind", habt: "seid" };
const HABEN = Object.keys(TO_SEIN).join("|");

// Aradaki kısım başka bir cümleciğe geçmemeli (virgül, "und" ...)
const GAP = "(?:(?!\\b(?:und|oder|aber|denn)\\b)[^,.;:!?])*?";
const MAIN = new RegExp(`(?<!\\p{L})(${HABEN})(?=(?!\\p{L})${GAP}(?<!\\p{L})(${SEIN_ONLY}|${SEIN_WITH_DIRECTION})(?!\\p{L}))`, "iu");
const SUBORDINATE = new RegExp(`(?<!\\p{L})(${SEIN_ONLY}|${SEIN_WITH_DIRECTION})\\s+(${HABEN})(?!\\p{L})`, "iu");

function sein(word: string) {
  const to = TO_SEIN[word.toLowerCase()];
  return /^\p{Lu}/u.test(word) ? to[0].toUpperCase() + to.slice(1) : to;
}

export function applyGrammarRules(target: string, sentence: string): { sentence: string; fixes: RuleFix[] } {
  if (target !== "de") return { sentence, fixes: [] };
  const sub = SUBORDINATE.exec(sentence);
  if (sub) {
    const participle = sub[1].split(/\s+/).at(-1)!;
    const to = sein(sub[2]);
    return {
      sentence: sentence.replace(sub[0], sub[0].slice(0, -sub[2].length) + to),
      fixes: [{ original: `${participle} ${sub[2]}`, corrected: `${participle} ${to}`, type: "de_perfekt", rule: "deSein" }],
    };
  }
  const main = MAIN.exec(sentence);
  if (!main) return { sentence, fixes: [] };
  const participle = main[2].split(/\s+/).at(-1)!;
  const to = sein(main[1]);
  return {
    sentence: sentence.slice(0, main.index) + to + sentence.slice(main.index + main[1].length),
    fixes: [{ original: `${main[1]} … ${participle}`, corrected: `${to} … ${participle}`, type: "de_perfekt", rule: "deSein" }],
  };
}
