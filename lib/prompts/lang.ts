import { getLanguage, type Language } from "@/lib/languages";
import type { TargetPack } from "@/lib/prompts/target";

/**
 * Promptlarda öğrencinin ana dili. JSON alan adlarındaki "Tr" eki tarihsel (uygulama Türkçe başladı):
 * içerikleri her zaman kullanıcının ana dilinde. Modele bu açıkça söylenir.
 */
export function nativeLanguageRule(lang: Language): string {
  const legacy =
    lang.code === "tr" ? "" : ` The "Tr" in those names is only a legacy label: never write Turkish, always ${lang.name}.`;
  return `The learner's native language is ${lang.name}. Every JSON field whose name ends in "Tr", and every "tr" field, must be written in natural ${lang.name}.${legacy}`;
}

/** Türkçe örneklerin yalnızca biçim için olduğunu belirt (ana dil Türkçe değilse). */
export function examplesNote(lang: Language): string {
  return lang.code === "tr"
    ? ""
    : `\nIMPORTANT: The examples above were written for a Turkish speaker, only to show the format and the style. Your learner speaks ${lang.name}: write every "Tr"/"tr" field in ${lang.name}, never in Turkish.`;
}

/** Yazı sistemi kuralı: hedef dil + ana dil, başka dil/yazı yok. */
export function scriptRule(lang: Language, target: TargetPack): string {
  const T = target.name;
  return lang.code === "zh"
    ? `Write only ${T} and Simplified Chinese. Never use any other language or script.`
    : `Write only ${T} and ${lang.name}. Never use Chinese or any other language or script${lang.scripts.length ? ` (except the normal ${lang.name} script)` : ""}.`;
}

// Türkçe örneklerden kopyalanmaya en yatkın, başka dillerde kelime olarak geçmeyen sözcükler
const TURKISH_WORDS = /(?<!\p{L})(deyim|fiil|kalıp|örnek|anlamı|kullanılır|için|değil|geçmişte|eylem)(?!\p{L})/iu;

/** Ana dil Türkçe değilken model yine Türkçe yazdı mı? (Türkçeye özgü harfler ya da sık sözcükler) */
export function looksTurkish(lang: Language, text: string): boolean {
  if (lang.code === "tr") return false;
  // Azerice vb. eklenirse ğ/ş/ı doğal olabilir; şimdilik listede yok
  return /[ğışİĞŞ]/.test(text) || TURKISH_WORDS.test(text);
}

/** Ana dil alanı İngilizce mi yazılmış? (küçük model Türkçe yerine İngilizceye kayabiliyor) */
export function looksEnglish(lang: Language, text: string): boolean {
  if (lang.code === "en") return false;
  const hits = text.toLowerCase().match(/(?<!\p{L})(the|is|are|because|and|here|needs|should|this|so|it's|you|we|with)(?!\p{L})/gu) ?? [];
  return new Set(hits).size >= 3;
}

export { getLanguage };
