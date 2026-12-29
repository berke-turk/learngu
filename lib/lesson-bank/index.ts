import { DE_LESSONS } from "@/lib/lesson-bank/de";
import { NL_LESSONS } from "@/lib/lesson-bank/nl";
import type { LessonDraft } from "@/lib/prompts/lesson";

/**
 * Elle yazılmış temel dersler. Küçük yerel model bir dilin temel kurallarını anlatırken hatalı cevap
 * anahtarı üretebiliyor; ilk öğrenilen kural yanlış olmamalı. Bir konunun ilk dersi buradan gelir
 * (model beklemeden), aynı konunun sonraki dersleri yeni cümlelerle yapay zekâdan.
 */
type Text = { tr: string; en: string };
export type BankLesson = {
  title: Text;
  explanation: Text;
  /** [hedef dil, Türkçe, İngilizce] */
  examples: [string, string, string][];
  /** Çoktan seçmeli: cümle, şıklar (ilki doğru), açıklama */
  choice: [string, [string, string, string], Text][];
  /** Boşluk: cümle (ipucu), cevap, açıklama */
  blank: [string, string, Text][];
  /** Çeviri: ana dildeki cümle, cevap, açıklama */
  translate: [Text, string, Text][];
};

const BANK: Record<string, Partial<Record<string, BankLesson>>> = { de: DE_LESSONS, nl: NL_LESSONS };

/** Bu konu için hazır ders; ana dil Türkçe ya da İngilizce değilse yok. */
export function bankLesson(target: string, topic: string, native: string | null): LessonDraft | null {
  const l = BANK[target]?.[topic];
  if (!l || (native !== "tr" && native !== "en")) return null;
  const text = (t: Text) => t[native];
  return {
    titleTr: text(l.title),
    explanationTr: text(l.explanation),
    examples: l.examples.map(([en, tr, english]) => ({ en, tr: native === "tr" ? tr : english })),
    exercises: [
      ...l.choice.map(([prompt, options, why]) => ({
        kind: "multiple_choice" as const,
        prompt,
        options: [...options],
        answer: options[0],
        explanationTr: text(why),
      })),
      ...l.blank.map(([prompt, answer, why]) => ({ kind: "fill_blank" as const, prompt, options: [], answer, explanationTr: text(why) })),
      ...l.translate.map(([prompt, answer, why]) => ({
        kind: "translate" as const,
        prompt: text(prompt),
        options: [],
        answer,
        explanationTr: text(why),
      })),
    ],
  };
}

export function bankTopics(target: string): string[] {
  return Object.keys(BANK[target] ?? {});
}
