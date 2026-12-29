// "Yazarak çalış" modu: yazılan metni beklenenle karşılaştırma, yazım hatası tespiti, puan önerisi
// ve örnek cümlede kelimeyi bulma. Saf fonksiyonlar: istemci ve sunucu birlikte kullanır.
// Plan: docs/yol-haritasi/09-yazarak-kelime.md

export type LetterState = "correct" | "wrong" | "pending";
export type Grade = 1 | 2 | 3 | 4;

/** Karşılaştırma için tek karakter: büyük/küçük harf, tipografik kesme ve tireler eşitlenir. */
export function normalizeChar(c: string): string {
  return c
    .toLowerCase()
    .replace(/[‘’ʼ`´]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[‐-―]/g, "-")
    .replace(/ /g, " ");
}

/** Almanca klavye olmadan yazım: ae/oe/ue ve ss (schoen → schön, Strasse → Straße). */
function foldUmlauts(s: string): string {
  return s.replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss");
}

/** Aksanları kaldırır (é → e, ç → c, ё → е). */
export function stripAccents(s: string): string {
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/œ/g, "oe").replace(/ß/g, "ss");
}

export function normalize(s: string): string {
  return [...s.trim().replace(/\s+/g, " ")].map(normalizeChar).join("");
}

/** Beklenen metnin her karakteri için durum: yazılmadı, doğru ya da yanlış. */
export function compareTyped(expected: string, typed: string): LetterState[] {
  const exp = [...expected];
  const got = [...typed];
  return exp.map((c, i) => (i >= got.length ? "pending" : normalizeChar(got[i]) === normalizeChar(c) ? "correct" : "wrong"));
}

/** Baştan itibaren doğru yazılmış karakter sayısı (ipucu bir sonraki harfi buradan açar). */
export function correctPrefixLength(expected: string, typed: string): number {
  const exp = [...expected];
  const got = [...typed];
  let i = 0;
  while (i < exp.length && i < got.length && normalizeChar(exp[i]) === normalizeChar(got[i])) i++;
  return i;
}

/** Cümlenin sonundaki noktalama yazılmasa da cümle tamam sayılır. */
export function isComplete(expected: string, typed: string): boolean {
  const e = normalize(expected);
  const t = normalize(typed);
  return t === e || t === e.replace(/[.!?…]+["')\]]*$/, "");
}

/** Damerau-Levenshtein (bitişik iki harfin yer değiştirmesi tek hata: "teh" → "the"). */
export function editDistance(a: string, b: string): number {
  const s = [...a];
  const t = [...b];
  const d: number[][] = Array.from({ length: s.length + 1 }, (_, i) => [i, ...Array(t.length).fill(0)]);
  for (let j = 1; j <= t.length; j++) d[0][j] = j;
  for (let i = 1; i <= s.length; i++) {
    for (let j = 1; j <= t.length; j++) {
      const cost = s[i - 1] === t[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && s[i - 1] === t[j - 2] && s[i - 2] === t[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
  }
  return d[s.length][t.length];
}

/**
 * Yazım hatası mı ("recieve" → "receive"), yoksa başka bir kelime / bilmemek mi?
 * 1–2 harf farkı ve kelimenin yarısından azı yanlışsa yazım hatası sayılır.
 */
export function isSpellingSlip(expected: string, typed: string): boolean {
  const e = normalize(expected);
  const t = normalize(typed);
  if (!t || t === e) return false;
  // Yalnızca aksanlar eksik ("cafe" → "café"): kelime biliniyor, yazım hatası
  if (stripAccents(e) === stripAccents(t) || foldUmlauts(e) === foldUmlauts(t)) return true;
  const dist = editDistance(e, t);
  return dist <= 2 && dist < [...e].length / 2;
}

export type TypingResult = {
  /** İlk denemede doğru yazıldı mı */
  firstTryCorrect: boolean;
  /** İlk deneme yazım hatası mıydı (1–2 harf) */
  slip: boolean;
  /** Açılan harf sayısı (💡) */
  hints: number;
  /** Cevaptan önce kelime dinlendi mi (🔊) */
  usedAudio: boolean;
  /** "Bilmiyorum" */
  gaveUp: boolean;
  /** "Benim cevabım da doğru" (eşanlamlı) */
  synonym: boolean;
  /** İlk denemenin süresi */
  ms: number;
};

/** Önerilen FSRS puanı (tablo: docs/yol-haritasi/09-yazarak-kelime.md). Kullanıcı değiştirebilir. */
export function suggestRating(r: TypingResult, expected: string): Grade {
  const letters = [...normalize(expected)].filter((c) => c !== " ").length;
  if (r.gaveUp || r.hints * 2 > letters) return 1;
  if (r.synonym) return 3;
  if (r.firstTryCorrect && r.hints === 0 && !r.usedAudio) {
    // Düşünmeden yazdıysa (harf başına ~0,6 sn, en az 4 sn) Kolay
    return r.ms <= Math.max(4000, letters * 600) ? 4 : 3;
  }
  if (r.firstTryCorrect || r.slip) return 2;
  return 1;
}

export type Cloze = { before: string; target: string; after: string };

function escapeRegExp(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Çekim eklerine yer bırakan kök: deploy → deploy, make → mak, study → stud. */
function stemOf(word: string): string {
  const w = word.toLowerCase();
  if (w.length <= 3) return w;
  if (/[^aeiou]y$/.test(w)) return w.slice(0, -1); // study → studies, studied
  if (/e$/.test(w)) return w.slice(0, -1); // make → making, made değil ama makes
  return w;
}

/**
 * Kartın başındaki artikel ve sonundaki "(m.)" gibi notlar: örnek cümlede başka biçimde geçebilir
 * ("der Hund" → "einen Hund", "het huis" → "een huis", "l'eau (f.)" → "d'eau"), bu yüzden arama kelimenin kendisiyle yapılır.
 */
const ARTICLE = /^(?:(?:der|die|das|de|het|een|le|la|les|un|une|el|los|las|il|lo|gli|sich|to|the|an?)\s+|l['’]|s['’])/i;

export function withoutArticle(front: string): string {
  const bare = front.replace(/\s*\([^)]*\)\s*$/, "").trim();
  const word = bare.replace(ARTICLE, "").trim();
  return word || bare;
}

/**
 * Örnek cümlede kartın kelimesini bulur: "We deploy on Tuesdays" / "deployed" / "has deployed".
 * Çok kelimeli ifadelerde ilk kelime çekimli olabilir: "have a look" → "had a look" (bulunamaz),
 * "take ownership" → "took ownership" (bulunamaz), "takes ownership" (bulunur).
 * Bulamazsa null: cümle boşluksuz dikte edilir.
 */
export function clozeSentence(example: string, front: string): Cloze | null {
  const key = withoutArticle(front);
  const words = key.split(/\s+/).filter(Boolean);
  if (!words.length || !example) return null;
  const pattern = words
    .map((w) => (/^\p{L}+$/u.test(w) && w.length >= 3 ? `${escapeRegExp(stemOf(w))}[\\p{L}']*` : escapeRegExp(w)))
    .join("\\s+");
  const re = new RegExp(`(?<![\\p{L}])${pattern}(?![\\p{L}])`, "giu");
  for (const m of example.matchAll(re)) {
    // Kök ilgisiz daha uzun bir kelimeyi yakalamasın ("car" → "careful"); sıradaki eşleşmeye bak
    if (words.length === 1 && [...m[0]].length > [...key].length + 3) continue;
    const i = m.index ?? 0;
    return { before: example.slice(0, i), target: m[0], after: example.slice(i + m[0].length) };
  }
  return null;
}

/** Tek bir emoji mi? (Kartın görseli; yanlış biçimler kaydedilmez.) */
export function isSingleEmoji(s: string): boolean {
  const v = s.trim();
  if (!v) return false;
  const graphemes = [...new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(v)];
  return graphemes.length === 1 && /\p{Extended_Pictographic}/u.test(v);
}
