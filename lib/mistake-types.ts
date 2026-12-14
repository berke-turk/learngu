import { messagesFor, type Locale } from "@/lib/i18n";

/**
 * Sabit hata türleri. Zayıf konu puanı bu anahtarlar üzerinden hesaplanır,
 * bu yüzden model yalnızca bu listeden seçebilir (bkz. lib/prompts/coach.ts).
 */
export const MISTAKE_TYPES = {
  present_perfect: "Present Perfect",
  past_simple: "Past Simple",
  verb_tenses: "Other tenses",
  subject_verb_agreement: "Subject-verb agreement",
  articles: "Articles (a/an/the)",
  prepositions: "Prepositions (in/on/at...)",
  word_order: "Word order",
  questions: "Question forms",
  modals: "Modal verbs",
  conditionals: "Conditionals",
  plurals_countables: "Plurals / countable nouns",
  pronouns: "Pronouns",
  gerund_infinitive: "Gerund / infinitive",
  vocabulary: "Word choice",
  collocations: "Collocations",
  register: "Formality / tone",
  spelling: "Spelling",
  other: "Other",
} as const;

export type MistakeType = keyof typeof MISTAKE_TYPES;

export const MISTAKE_TYPE_KEYS = Object.keys(MISTAKE_TYPES) as [MistakeType, ...MistakeType[]];

/** Hata türünün adı: arayüzde kullanıcının dilinde, promptlarda İngilizce ("en"). */
export function mistakeLabel(type: string, locale: Locale): string {
  return messagesFor(locale).mistakeTypes[type] ?? MISTAKE_TYPES[type as MistakeType] ?? type;
}
