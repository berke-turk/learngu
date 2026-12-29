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
  // Fransızca (hedef dil "fr"); adlar promptlarda İngilizce
  fr_gender: "Gender (le/la, un/une)",
  fr_articles: "Articles and partitives (le/un/du/de)",
  fr_agreement: "Agreement (adjectives, past participles)",
  fr_passe_compose: "Passé composé (avoir/être)",
  fr_imparfait: "Imparfait vs passé composé",
  fr_verb_tenses: "Verb forms and tenses",
  fr_subjunctive: "Subjunctive",
  fr_conditional: "Conditional and si-clauses",
  fr_prepositions: "Prepositions (à/de/en/dans)",
  fr_pronouns: "Object pronouns (le/lui/y/en)",
  fr_negation: "Negation (ne ... pas)",
  fr_questions: "Question forms",
  fr_word_order: "Word order",
  // Rusça (hedef dil "ru")
  ru_cases: "Cases (падежи)",
  ru_gender: "Gender (он/она/оно)",
  ru_agreement: "Agreement (adjective, noun, verb)",
  ru_aspect: "Verb aspect (делать/сделать)",
  ru_verb_forms: "Verb conjugation and tenses",
  ru_motion: "Verbs of motion (идти/ходить)",
  ru_prepositions: "Prepositions (в/на, к/у)",
  ru_pronouns: "Pronouns (его/ему, свой)",
  ru_numbers: "Numbers and the case after them",
  ru_negation: "Negation (не/нет)",
  ru_word_order: "Word order",
  // Almanca (hedef dil "de")
  de_cases: "Cases (Akkusativ/Dativ: den/dem)",
  de_gender: "Gender (der/die/das)",
  de_verb_forms: "Verb conjugation",
  de_word_order: "Word order (verb position)",
  de_separable: "Separable verbs (aufstehen)",
  de_modals: "Modal verbs (können, müssen)",
  de_perfekt: "Perfekt (haben/sein)",
  de_praeteritum: "Präteritum (war, hatte)",
  de_prepositions: "Prepositions and their case",
  de_pronouns: "Pronouns (mich/mir, ihn/ihm)",
  de_plurals: "Plural forms",
  de_adjectives: "Adjective endings",
  de_negation: "Negation (nicht/kein)",
  de_questions: "Question forms",
  de_konjunktiv: "Konjunktiv II (würde, hätte)",
  // Felemenkçe (hedef dil "nl")
  nl_verb_forms: "Verb conjugation (ik werk, hij werkt)",
  nl_articles: "Articles (de/het)",
  nl_word_order: "Word order (verb position)",
  nl_separable: "Separable verbs (opstaan)",
  nl_modals: "Modal verbs (kunnen, moeten)",
  nl_perfectum: "Perfectum (hebben/zijn)",
  nl_imperfectum: "Imperfectum (was, had, werkte)",
  nl_prepositions: "Prepositions (op/aan/in/naar)",
  nl_pronouns: "Pronouns (mij, hem, ons/onze)",
  nl_plurals: "Plural forms (-en/-s)",
  nl_adjectives: "Adjective endings (groot/grote)",
  nl_negation: "Negation (niet/geen)",
  nl_questions: "Question forms",
  nl_er: "The word er",
  nl_te_infinitive: "Infinitive with te (om ... te)",
  nl_zou: "Conditional (zou/zouden)",
} as const;

export type MistakeType = keyof typeof MISTAKE_TYPES;

export const MISTAKE_TYPE_KEYS = Object.keys(MISTAKE_TYPES) as [MistakeType, ...MistakeType[]];

/** Her hedef dilin kullandığı hata türleri (model yalnızca bunlardan seçer). */
export const MISTAKE_TYPES_BY_TARGET: Record<string, readonly MistakeType[]> = {
  en: [
    "present_perfect", "past_simple", "verb_tenses", "subject_verb_agreement", "articles", "prepositions",
    "word_order", "questions", "modals", "conditionals", "plurals_countables", "pronouns", "gerund_infinitive",
    "vocabulary", "collocations", "register", "spelling", "other",
  ],
  fr: [
    "fr_gender", "fr_articles", "fr_agreement", "fr_passe_compose", "fr_imparfait", "fr_verb_tenses", "fr_subjunctive",
    "fr_conditional", "fr_prepositions", "fr_pronouns", "fr_negation", "fr_questions", "fr_word_order",
    "vocabulary", "collocations", "register", "spelling", "other",
  ],
  ru: [
    "ru_cases", "ru_gender", "ru_agreement", "ru_aspect", "ru_verb_forms", "ru_motion", "ru_prepositions",
    "ru_pronouns", "ru_numbers", "ru_negation", "ru_word_order",
    "vocabulary", "collocations", "register", "spelling", "other",
  ],
  de: [
    "de_cases", "de_gender", "de_verb_forms", "de_word_order", "de_separable", "de_modals", "de_perfekt", "de_praeteritum",
    "de_prepositions", "de_pronouns", "de_plurals", "de_adjectives", "de_negation", "de_questions", "de_konjunktiv",
    "vocabulary", "collocations", "register", "spelling", "other",
  ],
  nl: [
    "nl_verb_forms", "nl_articles", "nl_word_order", "nl_separable", "nl_modals", "nl_perfectum", "nl_imperfectum",
    "nl_prepositions", "nl_pronouns", "nl_plurals", "nl_adjectives", "nl_negation", "nl_questions", "nl_er",
    "nl_te_infinitive", "nl_zou",
    "vocabulary", "collocations", "register", "spelling", "other",
  ],
};

export function mistakeTypesFor(target: string): [MistakeType, ...MistakeType[]] {
  return (MISTAKE_TYPES_BY_TARGET[target] ?? MISTAKE_TYPES_BY_TARGET.en) as [MistakeType, ...MistakeType[]];
}

/** Hata türünün adı: arayüzde kullanıcının dilinde, promptlarda İngilizce ("en"). */
export function mistakeLabel(type: string, locale: Locale): string {
  return messagesFor(locale).mistakeTypes[type] ?? MISTAKE_TYPES[type as MistakeType] ?? type;
}
