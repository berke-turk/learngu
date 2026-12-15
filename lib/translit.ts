// Latin klavyeyle Rusça yazmak: yazılan Latin harfleri anında Kiril'e çevrilir (fonetik, translit.ru benzeri).
// Türk klavyesi için ş → ш, ç → ч, ı → ы, ö → ё, ü → ю da çalışır.
// Saf fonksiyon: istemci ve testler birlikte kullanır.

const SINGLE: Record<string, string> = {
  a: "а",
  b: "б",
  v: "в",
  g: "г",
  d: "д",
  e: "е",
  z: "з",
  i: "и",
  j: "й",
  k: "к",
  l: "л",
  m: "м",
  n: "н",
  o: "о",
  p: "п",
  r: "р",
  s: "с",
  t: "т",
  u: "у",
  f: "ф",
  h: "х",
  x: "х",
  c: "ц",
  y: "ы",
  w: "щ",
  q: "я",
  "'": "ь",
  '"': "ъ",
  ş: "ш",
  ç: "ч",
  ı: "ы",
  ö: "ё",
  ü: "ю",
  ğ: "г",
};

/** Önceki Kiril harf + yeni Latin harf → tek harf (zh → ж, sh → ш, ch → ч, ya → я ...). */
const PAIRS: Record<string, string> = {
  зh: "ж",
  сh: "ш",
  цh: "ч",
  шh: "щ",
  кh: "х",
  ыa: "я",
  ыu: "ю",
  ыo: "ё",
  ыe: "э",
  йa: "я",
  йu: "ю",
  йo: "ё",
  йe: "э",
  "ь'": "ъ",
};

function matchCase(src: string, out: string) {
  return src !== src.toLowerCase() ? out.toUpperCase() : out;
}

/** Metindeki Latin harfleri Kiril'e çevirir; Kiril, rakam ve noktalama olduğu gibi kalır. */
export function latinToCyrillic(text: string): string {
  const out: string[] = [];
  for (const ch of text) {
    const lower = ch.toLowerCase();
    const prev = out.at(-1);
    if (prev) {
      const pair = PAIRS[prev.toLowerCase() + lower];
      if (pair) {
        out[out.length - 1] = matchCase(prev, pair);
        continue;
      }
    }
    const single = SINGLE[lower];
    out.push(single ? matchCase(ch, single) : ch);
  }
  return out.join("");
}

/** Ekran klavyesi düzeni (ЙЦУКЕН, standart Rus klavyesi). */
export const RU_KEYBOARD = ["йцукенгшщзхъ", "фывапролджэ", "ячсмитьбюё"];
