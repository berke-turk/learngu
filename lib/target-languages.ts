/**
 * Öğrenilen (hedef) diller: her biri bir "dil paketi". Plan: docs/yol-haritasi/10-profiller-ve-hedef-dil.md
 *
 * Bir dilin açılabilmesi için uygulamanın her parçası o dili bilmeli; bu kayıt hangi parçanın neye
 * ihtiyacı olduğunu tek yerde toplar:
 * - script / dir: yazı sistemi ve yönü (ekranda yazı tipi, sağdan sola düzen, kelime bölme)
 * - input: yazarak çalışırken nasıl yazılır: "latin" doğrudan klavye; "keyboard" ekran klavyesi +
 *   Latin harflerle yazınca çeviri (транслит); "ime" işletim sisteminin giriş yöntemi ya da romaji/pinyin
 * - romanization: yeni başlayana kelimenin Latin harfli okunuşu gösterilir mi (ör. privet, konnichiwa)
 * - alphabetCourse: A1'den önce harf/hece kartlarıyla bir "alfabe" adımı gerekir mi
 * - tts: Kokoro'nun bu dil için sesi var mı. Şimdilik yalnızca İngilizce Kokoro ile okunur; diğer diller
 *   cihazın kendi sesiyle (speechSynthesis, bcp47). Kokoro'nun Fransızca sesi için espeak-ng gerekir.
 *
 * Bayrak emojisi kullanılmaz: Windows bayrakları harf olarak gösterir ("GB"); arayüz dil kodunu rozetle gösterir.
 *
 * `available: false` olan diller profil formunda "yakında" diye görünür ama seçilemez.
 * `beta: true`: seçilebilir ama yeni; arayüzde "Beta" rozeti ve "hata görürsen bildir" notu görünür.
 */

export type TargetScript =
  "latin" | "cyrillic" | "greek" | "arabic" | "hebrew" | "devanagari" | "cjk" | "kana" | "hangul";

export type TargetLanguage = {
  code: string;
  /** Ses ve konuşma tanıma için dil etiketi (ör. fr-FR) */
  bcp47: string;
  name: string; // İngilizce adı (prompt'larda)
  native: string; // kendi dilinde adı
  script: TargetScript;
  dir: "ltr" | "rtl";
  input: "latin" | "keyboard" | "ime";
  romanization: boolean;
  alphabetCourse: boolean;
  /** Kokoro ses dili ("a" Amerikan İngilizcesi, "f" Fransızca ...); null: Kokoro'da yok */
  tts: string | null;
  available: boolean;
  /** Yeni ve az test edilmiş: arayüzde "Beta" rozeti ve uyarısı */
  beta: boolean;
};

export const TARGET_LANGUAGES = [
  {
    code: "en",
    bcp47: "en-US",
    name: "English",
    native: "English",
    script: "latin",
    dir: "ltr",
    input: "latin",
    romanization: false,
    alphabetCourse: false,
    tts: "a",
    available: true,
    beta: false,
  },
  {
    code: "fr",
    bcp47: "fr-FR",
    name: "French",
    native: "Français",
    script: "latin",
    dir: "ltr",
    input: "latin",
    romanization: false,
    alphabetCourse: false,
    tts: "f",
    available: true,
    beta: true,
  },
  {
    code: "es",
    bcp47: "es-ES",
    name: "Spanish",
    native: "Español",
    script: "latin",
    dir: "ltr",
    input: "latin",
    romanization: false,
    alphabetCourse: false,
    tts: "e",
    available: false,
    beta: false,
  },
  {
    code: "it",
    bcp47: "it-IT",
    name: "Italian",
    native: "Italiano",
    script: "latin",
    dir: "ltr",
    input: "latin",
    romanization: false,
    alphabetCourse: false,
    tts: "i",
    available: false,
    beta: false,
  },
  {
    code: "pt",
    bcp47: "pt-BR",
    name: "Portuguese (Brazil)",
    native: "Português",
    script: "latin",
    dir: "ltr",
    input: "latin",
    romanization: false,
    alphabetCourse: false,
    tts: "p",
    available: false,
    beta: false,
  },
  {
    code: "de",
    bcp47: "de-DE",
    name: "German",
    native: "Deutsch",
    script: "latin",
    dir: "ltr",
    input: "latin",
    romanization: false,
    alphabetCourse: false,
    tts: null,
    available: true,
    beta: true,
  },
  {
    code: "nl",
    bcp47: "nl-NL",
    name: "Dutch",
    native: "Nederlands",
    script: "latin",
    dir: "ltr",
    input: "latin",
    romanization: false,
    alphabetCourse: false,
    tts: null,
    available: true,
    beta: true,
  },
  {
    code: "ru",
    bcp47: "ru-RU",
    name: "Russian",
    native: "Русский",
    script: "cyrillic",
    dir: "ltr",
    input: "keyboard",
    romanization: true,
    alphabetCourse: true,
    tts: null,
    available: true,
    beta: true,
  },
  {
    code: "ja",
    bcp47: "ja-JP",
    name: "Japanese",
    native: "日本語",
    script: "kana",
    dir: "ltr",
    input: "ime",
    romanization: true,
    alphabetCourse: true,
    tts: "j",
    available: false,
    beta: false,
  },
  {
    code: "zh",
    bcp47: "zh-CN",
    name: "Chinese (Mandarin)",
    native: "中文",
    script: "cjk",
    dir: "ltr",
    input: "ime",
    romanization: true,
    alphabetCourse: false,
    tts: "z",
    available: false,
    beta: false,
  },
  {
    code: "ko",
    bcp47: "ko-KR",
    name: "Korean",
    native: "한국어",
    script: "hangul",
    dir: "ltr",
    input: "keyboard",
    romanization: true,
    alphabetCourse: true,
    tts: null,
    available: false,
    beta: false,
  },
  {
    code: "ar",
    bcp47: "ar-SA",
    name: "Arabic",
    native: "العربية",
    script: "arabic",
    dir: "rtl",
    input: "keyboard",
    romanization: true,
    alphabetCourse: true,
    tts: null,
    available: false,
    beta: false,
  },
] as const satisfies readonly TargetLanguage[];

export type TargetLanguageCode = (typeof TARGET_LANGUAGES)[number]["code"];

export const DEFAULT_TARGET: TargetLanguageCode = "en";

export function isTargetLanguageCode(
  code: unknown,
  opts: { availableOnly?: boolean } = {},
): code is TargetLanguageCode {
  const lang = TARGET_LANGUAGES.find((l) => l.code === code);
  return Boolean(lang && (!opts.availableOnly || lang.available));
}

export function getTargetLanguage(code: string | null | undefined): TargetLanguage {
  return TARGET_LANGUAGES.find((l) => l.code === code) ?? TARGET_LANGUAGES[0];
}
