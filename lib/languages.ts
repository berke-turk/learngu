/**
 * Ana dil seçenekleri. Ana dil iki şeyi belirler:
 * - Yapay zekâ açıklamaları, çeviriler ve kelime anlamları bu dilde gelir (lib/prompts/*).
 * - Arayüz dili: çevirisi olan diller kendi dilinde (şimdilik yalnızca Türkçe), diğerleri İngilizce (lib/i18n).
 *
 * `scripts`: dilin kendi yazı sistemi. Yapay zekâ çıktısında başka yazı sistemi (ör. Qwen'in kaçırdığı
 * Çince) kalite kontrolünde hata sayılır; ana dilin yazı sistemi ise ana dil alanlarında serbesttir.
 */

export type Script = "cyrillic" | "arabic" | "devanagari" | "cjk" | "kana" | "hangul" | "greek" | "hebrew" | "thai";

export const LANGUAGES = [
  { code: "tr", name: "Turkish", native: "Türkçe", scripts: [] },
  { code: "en", name: "English", native: "English", scripts: [] },
  { code: "es", name: "Spanish", native: "Español", scripts: [] },
  { code: "pt", name: "Portuguese (Brazil)", native: "Português", scripts: [] },
  { code: "fr", name: "French", native: "Français", scripts: [] },
  { code: "de", name: "German", native: "Deutsch", scripts: [] },
  { code: "nl", name: "Dutch", native: "Nederlands", scripts: [] },
  { code: "it", name: "Italian", native: "Italiano", scripts: [] },
  { code: "pl", name: "Polish", native: "Polski", scripts: [] },
  { code: "ru", name: "Russian", native: "Русский", scripts: ["cyrillic"] },
  { code: "uk", name: "Ukrainian", native: "Українська", scripts: ["cyrillic"] },
  { code: "ar", name: "Arabic", native: "العربية", scripts: ["arabic"] },
  { code: "fa", name: "Persian", native: "فارسی", scripts: ["arabic"] },
  { code: "hi", name: "Hindi", native: "हिन्दी", scripts: ["devanagari"] },
  { code: "zh", name: "Chinese (Simplified)", native: "简体中文", scripts: ["cjk"] },
  { code: "ja", name: "Japanese", native: "日本語", scripts: ["cjk", "kana"] },
  { code: "ko", name: "Korean", native: "한국어", scripts: ["hangul", "cjk"] },
  { code: "vi", name: "Vietnamese", native: "Tiếng Việt", scripts: [] },
  { code: "id", name: "Indonesian", native: "Bahasa Indonesia", scripts: [] },
] as const satisfies readonly { code: string; name: string; native: string; scripts: readonly Script[] }[];

export type LanguageCode = (typeof LANGUAGES)[number]["code"];
export type Language = (typeof LANGUAGES)[number];

export const DEFAULT_LANGUAGE: LanguageCode = "tr";

export function isLanguageCode(code: unknown): code is LanguageCode {
  return LANGUAGES.some((l) => l.code === code);
}

export function getLanguage(code: string | null | undefined): Language {
  return LANGUAGES.find((l) => l.code === code) ?? LANGUAGES[0];
}

/** Tarayıcı/işletim sistemi dilinden (ör. "es-MX,es;q=0.9") en uygun ana dili tahmin et. */
export function guessLanguage(acceptLanguage: string | null | undefined): LanguageCode | null {
  for (const part of (acceptLanguage ?? "").split(",")) {
    const code = part.split(";")[0].trim().slice(0, 2).toLowerCase();
    if (isLanguageCode(code)) return code;
  }
  return null;
}

// ── Yazı sistemleri ──────────────────────────────────────────────

const SCRIPT_RANGES: Record<Script, string> = {
  greek: "\\u0370-\\u03FF",
  cyrillic: "\\u0400-\\u04FF",
  hebrew: "\\u0590-\\u05FF",
  arabic: "\\u0600-\\u06FF\\u0750-\\u077F\\uFB50-\\uFDFF\\uFE70-\\uFEFF",
  devanagari: "\\u0900-\\u0DFF",
  thai: "\\u0E00-\\u0EFF",
  hangul: "\\u1100-\\u11FF\\uAC00-\\uD7AF",
  kana: "\\u3040-\\u30FF",
  cjk: "\\u3000-\\u303F\\u3400-\\u4DBF\\u4E00-\\u9FFF\\uF900-\\uFAFF\\uFF00-\\uFFEF",
};

const ALL_SCRIPTS = Object.keys(SCRIPT_RANGES) as Script[];

/** İngilizce alanlarda (soru, şık, cevap): Latin dışındaki her yazı sistemi yabancıdır. */
export const NON_LATIN = new RegExp(`[${ALL_SCRIPTS.map((s) => SCRIPT_RANGES[s]).join("")}]`);

/** Ana dil alanlarında (açıklama, anlam): Latin ve ana dilin yazı sistemi dışındakiler yabancıdır. */
export function foreignScriptFor(code: string | null | undefined, extra: readonly Script[] = []): RegExp {
  const allowed = new Set<Script>([...getLanguage(code).scripts, ...extra]);
  const ranges = ALL_SCRIPTS.filter((s) => !allowed.has(s)).map((s) => SCRIPT_RANGES[s]);
  return new RegExp(`[${ranges.join("")}]`);
}
