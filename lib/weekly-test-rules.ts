import { isSpellingSlip, normalize as normalizeTyped, withoutArticle } from "@/lib/typing";
import type { TestQuestionKind } from "@/lib/weekly-test-types";

export type StoredTestQuestion = {
  kind: TestQuestionKind;
  prompt: string;
  options: string[];
  emoji: string | null;
  answer: string;
  /** Kaynak kayıt: yanlış yapılınca tekrar sırasına alınır */
  cardId?: number;
  mistakeId?: number;
};

const strip = (s: string) => normalizeTyped(s).replace(/[.!?…,;:"]+/g, "").replace(/\s+/g, " ").trim();

/** Puan: tam doğru 1; yazım hatası ya da unutulan artikel 0,5; yanlış 0. */
export function gradeTest(q: Pick<StoredTestQuestion, "kind" | "answer">, given: string): number {
  const g = strip(given);
  const a = strip(q.answer);
  if (!g) return 0;
  if (g === a) return 1;
  if (q.kind !== "word") return 0;
  const bare = strip(withoutArticle(q.answer));
  // Artikelsiz yazılan isim: kelime biliniyor, cinsiyeti eksik. "(m.)" gibi notlar hiç sayılmaz.
  if (g === strip(q.answer.replace(/\s*\([^)]*\)\s*$/, ""))) return 1;
  if (g === bare || isSpellingSlip(q.answer, given) || isSpellingSlip(bare, given)) return 0.5;
  return 0;
}
