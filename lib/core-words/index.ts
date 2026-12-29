import { DE_WORDS } from "@/lib/core-words/de";
import { EN_WORDS } from "@/lib/core-words/en";
import { FR_WORDS } from "@/lib/core-words/fr";
import { NL_WORDS } from "@/lib/core-words/nl";
import { RU_WORDS } from "@/lib/core-words/ru";

/**
 * Temel kelimeler: her dilde günlük konuşmanın en sık kelimeleri, kullanım sırasına göre.
 * Yeni başlayan boş bir desteyle karşılaşmasın diye onar onar kartlara eklenir (lib/core-deck.ts).
 * Elle yazıldı: yerel model kelime anlamlarında hata yapabiliyor.
 *
 * Satır biçimi: kelime | emoji | Türkçe | İngilizce | örnek cümle | örneğin Türkçesi | örneğin İngilizcesi
 * İngilizce destede İngilizce sütunları boştur.
 */
export type CoreWord = {
  front: string;
  emoji: string;
  example: string;
  /** Anlam ve örnek çevirisi, ana dile göre; diğer ana dillerde yapay zekâ üretir */
  meaning: { tr: string; en: string };
  exampleMeaning: { tr: string; en: string };
};

const RAW: Record<string, string> = { de: DE_WORDS, en: EN_WORDS, fr: FR_WORDS, nl: NL_WORDS, ru: RU_WORDS };

export function coreWords(target: string): CoreWord[] {
  return (RAW[target] ?? "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [front = "", emoji = "", tr = "", en = "", example = "", exTr = "", exEn = ""] = line.split("|").map((c) => c.trim());
      return { front, emoji, example, meaning: { tr, en }, exampleMeaning: { tr: exTr, en: exEn } };
    });
}
