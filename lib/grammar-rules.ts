import type { MistakeType } from "@/lib/mistake-types";

/**
 * Modelin düzenli olarak kaçırdığı ama kodla kesin yakalanabilen hatalar. Yalnızca istisnasız kurallar
 * buraya girer: emin olunmayan durumda cümleye dokunulmaz.
 */
export type RuleFix = { original: string; corrected: string; type: MistakeType; rule: "deSein" | "nlZijn" | "nlDiminutive" };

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

type RuleResult = { sentence: string; fixes: RuleFix[] };

export function applyGrammarRules(target: string, sentence: string): RuleResult {
  if (target === "de") return german(sentence);
  if (target === "nl") return dutch(sentence);
  return { sentence, fixes: [] };
}

function german(sentence: string): RuleResult {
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

// ── Felemenkçe ───────────────────────────────────────────────────

/** Perfectum'u her zaman "zijn" ile kurulan fiiller ("vertrokken" ve "gevallen" yok: başka anlamları "hebben" alabilir). */
const ZIJN_ONLY =
  "gegaan|gekomen|gebleven|geweest|geworden|gebeurd|opgestaan|aangekomen|teruggekomen|thuisgekomen|meegekomen|teruggegaan|weggegaan|meegegaan|uitgegaan|thuisgebleven";
const TO_ZIJN: Record<string, string> = { heb: "ben", hebt: "bent", heeft: "is", hebben: "zijn" };
const HEBBEN = Object.keys(TO_ZIJN).join("|");
// Felemenkçede yan cümleden önce çoğu zaman virgül yoktur ("Ik heb geen idee waar hij gebleven is"): bağlaçta ve
// başka bir "zijn" biçiminde dur
const NL_STOP =
  "en|of|maar|want|dus|dat|die|wat|wie|waar\\p{L}*|hoe\\p{L}*|welke?|wanneer|omdat|doordat|zodat|totdat|nadat|voordat|als|toen|terwijl|sinds|zodra|hoewel|tenzij|is|ben|bent|was|waren|te\\s+zijn|zijn\\s+(?:" +
  ZIJN_ONLY +
  ")";
const NL_GAP = `(?:(?!(?<!\\p{L})(?:${NL_STOP})(?!\\p{L}))[^,.;:!?])*?`;
// Ortaç ismin önünde sıfat da olabilir ("de aangekomen gasten"): ardından cümle bitmeli ya da edat, bağlaç gelmeli
const NL_END = "(?=\\s*(?:[,.;:!?…]|$)|\\s+(?:en|maar|want|of|dus|omdat|toen|naar|met|in|op|bij|om|voor|na|tot|uit)(?!\\p{L}))";
const NL_MAIN = new RegExp(`(?<!\\p{L})(${HEBBEN})(?=(?!\\p{L})${NL_GAP}(?<!\\p{L})(${ZIJN_ONLY})(?!\\p{L})${NL_END})`, "iu");
const NL_SUBORDINATE = new RegExp(`(?<!\\p{L})(${ZIJN_ONLY})\\s+(${HEBBEN})(?=\\s*(?:[,.;:!?…]|$))`, "iu");
/** "de meisje": -je ile biten küçültmeler hep "het" alır. "oranje", "kastanje" gibi -nje ile bitenler küçültme değildir. */
const NL_DIMINUTIVE = /(?<!\p{L})(de)(\s+)(\p{Ll}{2,}(?<!n)je)(?!\p{L})/iu;

const matchCase = (word: string, to: string) => (/^\p{Lu}/u.test(word) ? to[0].toUpperCase() + to.slice(1) : to);

function dutch(sentence: string): RuleResult {
  const fixes: RuleFix[] = [];
  let out = sentence;
  // "u heeft" → "u bent": "u" ikinci kişi gibi çekilir
  const zijn = (word: string, polite: boolean) =>
    matchCase(word, polite && word.toLowerCase() === "heeft" ? "bent" : TO_ZIJN[word.toLowerCase()]);

  const sub = NL_SUBORDINATE.exec(out);
  const main = sub ? null : NL_MAIN.exec(out);
  if (sub) {
    const before = out.slice(0, sub.index);
    const to = zijn(sub[2], /(?<!\p{L})(?:dat|omdat|als|of|toen|nadat|voordat|terwijl|waar)\s+u(?!\p{L})[^,.;:!?]*$/iu.test(before));
    out = before + sub[0].slice(0, -sub[2].length) + to + out.slice(sub.index + sub[0].length);
    fixes.push({ original: `${sub[1]} ${sub[2]}`, corrected: `${sub[1]} ${to}`, type: "nl_perfectum", rule: "nlZijn" });
  } else if (main) {
    const before = out.slice(0, main.index);
    const after = out.slice(main.index + main[1].length);
    const to = zijn(main[1], /(?<!\p{L})u\s+$/iu.test(before) || /^\s+u(?!\p{L})/iu.test(after));
    out = before + to + after;
    fixes.push({ original: `${main[1]} … ${main[2]}`, corrected: `${to} … ${main[2]}`, type: "nl_perfectum", rule: "nlZijn" });
  }

  const small = NL_DIMINUTIVE.exec(out);
  if (small) {
    const het = matchCase(small[1], "het");
    out = out.slice(0, small.index) + het + out.slice(small.index + small[1].length);
    fixes.push({ original: `${small[1]} ${small[3]}`, corrected: `${het} ${small[3]}`, type: "nl_articles", rule: "nlDiminutive" });
  }
  return { sentence: out, fixes };
}
