// Rus (Kiril) alfabesi kursu: 33 harf, öğretim sırasına göre 6 grupta.
// Sıra Türkçe konuşan için kolaydan zora: önce Latin'e benzeyen ve aynı okunanlar, sonra benzeyip farklı
// okunan "sahte dostlar", sonra yeni harfler, Türkçede olan sesler (ж ш ч), y'li ünlüler ve işaretler.
// Plan: docs/yol-haritasi/10-profiller-ve-hedef-dil.md (3. aşama)

export type AlphabetLetter = {
  upper: string;
  lower: string;
  /** Okunuşu: Türkçe harflerle (tr) ve İngilizce harflerle (en) */
  sound: { tr: string; en: string };
  /** Kısa not (yalnızca gerekiyorsa) */
  note?: { tr: string; en: string };
  /** Bu harfi içeren örnek kelime */
  word: string;
  meaning: { tr: string; en: string };
};

export type AlphabetGroup = {
  id: string;
  title: { tr: string; en: string };
  intro: { tr: string; en: string };
  letters: AlphabetLetter[];
};

const L = (
  upper: string,
  sound: [string, string],
  word: string,
  meaning: [string, string],
  note?: [string, string],
): AlphabetLetter => ({
  upper,
  lower: upper.toLowerCase(),
  sound: { tr: sound[0], en: sound[1] },
  word,
  meaning: { tr: meaning[0], en: meaning[1] },
  ...(note ? { note: { tr: note[0], en: note[1] } } : {}),
});

export const RU_ALPHABET: AlphabetGroup[] = [
  {
    id: "familiar",
    title: { tr: "Tanıdık harfler", en: "Familiar letters" },
    intro: {
      tr: "Bu harfler Latin harflerine benziyor ve neredeyse aynı okunuyor. İlk kelimelerini hemen okuyabilirsin.",
      en: "These look like Latin letters and sound almost the same. You can read your first words right away.",
    },
    letters: [
      L("А", ["a", "a"], "мама", ["anne", "mom"]),
      L("К", ["k", "k"], "кот", ["kedi", "cat"]),
      L("М", ["m", "m"], "там", ["orada", "there"]),
      L(
        "О",
        ["o", "o"],
        "как",
        ["nasıl", "how"],
        [
          "Vurgusuz hecede çoğu zaman 'a' gibi okunur: молоко → malakó.",
          "When unstressed it usually sounds like 'a': молоко → malakó.",
        ],
      ),
      L("Т", ["t", "t"], "атом", ["atom", "atom"]),
      L(
        "Е",
        ["ye / e", "ye / e"],
        "тема",
        ["konu", "topic"],
        [
          "Kelime başında ve ünlüden sonra 'ye', ünsüzden sonra 'e' gibi okunur.",
          "Sounds like 'ye' at the start and after a vowel, like 'e' after a consonant.",
        ],
      ),
    ],
  },
  {
    id: "false_friends",
    title: { tr: "Sahte dostlar", en: "False friends" },
    intro: {
      tr: "Bunlar Latin harflerine benziyor ama başka okunuyor. En çok karıştırılanlar bunlar: В = v, Н = n, Р = r, С = s.",
      en: "These look like Latin letters but sound different. They are the most confusing: В = v, Н = n, Р = r, С = s.",
    },
    letters: [
      L("В", ["v", "v"], "вот", ["işte", "here is"]),
      L("Н", ["n", "n"], "нос", ["burun", "nose"]),
      L("Р", ["r", "r"], "рука", ["el, kol", "hand, arm"]),
      L("С", ["s", "s"], "сок", ["meyve suyu", "juice"]),
      L("У", ["u", "u"], "утро", ["sabah", "morning"]),
      L(
        "Х",
        ["h (hırıltılı)", "kh"],
        "хор",
        ["koro", "choir"],
        ["Gırtlaktan, Almanca 'ach' gibi.", "From the throat, like German 'ach'."],
      ),
    ],
  },
  {
    id: "new",
    title: { tr: "Yeni harfler", en: "New letters" },
    intro: {
      tr: "Bu harflerin biçimi yeni ama sesleri tanıdık. Birkaç kez yazınca yerine oturur.",
      en: "These shapes are new but their sounds are familiar. They stick after writing them a few times.",
    },
    letters: [
      L("Б", ["b", "b"], "банк", ["banka", "bank"]),
      L("Г", ["g", "g"], "город", ["şehir", "city"]),
      L("Д", ["d", "d"], "дом", ["ev", "house"]),
      L("З", ["z", "z"], "зима", ["kış", "winter"]),
      L("И", ["i", "ee"], "кино", ["sinema", "cinema"]),
      L(
        "Й",
        ["y (kısa)", "y (short)"],
        "мой",
        ["benim", "my"],
        ["Her zaman bir ünlüyle birlikte: ой, ай, ей.", "Always next to a vowel: ой, ай, ей."],
      ),
      L("Л", ["l", "l"], "лампа", ["lamba", "lamp"]),
      L("П", ["p", "p"], "парк", ["park", "park"]),
      L("Ф", ["f", "f"], "фото", ["fotoğraf", "photo"]),
      L("Э", ["e", "e"], "это", ["bu", "this"]),
    ],
  },
  {
    id: "turkish_sounds",
    title: { tr: "Türkçede olan sesler", en: "Sounds with their own letters" },
    intro: {
      tr: "Türkçede de olan sesler: j, ş, ç ve ı. Rusçada her birinin kendi harfi var.",
      en: "Sounds that English writes with two letters (zh, sh, ch) have their own letter in Russian.",
    },
    letters: [
      L("Ж", ["j", "zh"], "журнал", ["dergi", "magazine"]),
      L("Ш", ["ş", "sh"], "школа", ["okul", "school"]),
      L("Ч", ["ç", "ch"], "час", ["saat (süre)", "hour"]),
      L("Ц", ["ts", "ts"], "центр", ["merkez", "centre"]),
      L("Щ", ["şç (uzun, yumuşak ş)", "shch (long, soft sh)"], "борщ", ["pancar çorbası", "beetroot soup"]),
      L("Ы", ["ı", "y (like i in 'bit', further back)"], "мы", ["biz", "we"]),
    ],
  },
  {
    id: "y_vowels",
    title: { tr: "Y'li ünlüler", en: "Y-vowels" },
    intro: {
      tr: "Bu ünlüler önlerine bir 'y' alır: Я = ya, Ю = yu, Ё = yo. Önceki ünsüzü de yumuşatırlar.",
      en: "These vowels start with a 'y': Я = ya, Ю = yu, Ё = yo. They also soften the consonant before them.",
    },
    letters: [
      L("Я", ["ya", "ya"], "я", ["ben", "I"]),
      L("Ю", ["yu", "yu"], "юг", ["güney", "south"]),
      L(
        "Ё",
        ["yo", "yo"],
        "ёлка",
        ["çam ağacı", "fir tree"],
        [
          "Vurgu her zaman Ё'nin üstündedir. Çoğu metinde noktasız (е) yazılır.",
          "It is always stressed. Most texts write it without dots (е).",
        ],
      ),
    ],
  },
  {
    id: "signs",
    title: { tr: "İşaretler", en: "Signs" },
    intro: {
      tr: "Bu iki harfin kendi sesi yok. Ь önceki ünsüzü yumuşatır, Ъ ise ünsüzle ünlüyü ayırır.",
      en: "These two letters have no sound of their own. Ь softens the consonant before it; Ъ separates a consonant from a vowel.",
    },
    letters: [
      L(
        "Ь",
        ["yumuşatma işareti", "soft sign"],
        "день",
        ["gün", "day"],
        [
          "день: 'n' yumuşak okunur, sonuna hafif bir 'y' eklenir gibi.",
          "день: the 'n' is soft, as if a light 'y' followed it.",
        ],
      ),
      L(
        "Ъ",
        ["sertlik işareti", "hard sign"],
        "объём",
        ["hacim", "volume"],
        ["Çok az kelimede geçer: объём = ob-yom.", "Rare: объём = ob-yom."],
      ),
    ],
  },
];

export const RU_LETTERS = RU_ALPHABET.flatMap((g) => g.letters);

const TO_LATIN: Record<"tr" | "en", Record<string, string>> = {
  tr: {
    а: "a",
    б: "b",
    в: "v",
    г: "g",
    д: "d",
    е: "e",
    ё: "yo",
    ж: "j",
    з: "z",
    и: "i",
    й: "y",
    к: "k",
    л: "l",
    м: "m",
    н: "n",
    о: "o",
    п: "p",
    р: "r",
    с: "s",
    т: "t",
    у: "u",
    ф: "f",
    х: "h",
    ц: "ts",
    ч: "ç",
    ш: "ş",
    щ: "şç",
    ъ: "",
    ы: "ı",
    ь: "'",
    э: "e",
    ю: "yu",
    я: "ya",
  },
  en: {
    а: "a",
    б: "b",
    в: "v",
    г: "g",
    д: "d",
    е: "e",
    ё: "yo",
    ж: "zh",
    з: "z",
    и: "i",
    й: "y",
    к: "k",
    л: "l",
    м: "m",
    н: "n",
    о: "o",
    п: "p",
    р: "r",
    с: "s",
    т: "t",
    у: "u",
    ф: "f",
    х: "kh",
    ц: "ts",
    ч: "ch",
    ш: "sh",
    щ: "shch",
    ъ: "",
    ы: "y",
    ь: "'",
    э: "e",
    ю: "yu",
    я: "ya",
  },
};

const VOWELS = new Set([..."аеёиоуыэюяъь"]);

/**
 * Kiril yazıyı okunuşuyla Latin harflerine çevirir (öğrenciye yardım için; resmî transliterasyon değil).
 * е: kelime başında ve ünlüden sonra "ye", ünsüzden sonra "e".
 */
export function cyrillicToLatin(text: string, locale: "tr" | "en" = "tr"): string {
  const map = TO_LATIN[locale];
  const chars = [...text];
  return chars
    .map((ch, i) => {
      const lower = ch.toLowerCase();
      let out = map[lower];
      if (out === undefined) return ch;
      if (lower === "е") {
        const prev = chars[i - 1]?.toLowerCase();
        out = !prev || !/[а-яё]/.test(prev) || VOWELS.has(prev) ? "ye" : "e";
      }
      return ch !== lower && out ? out.charAt(0).toUpperCase() + out.slice(1) : out;
    })
    .join("");
}

/** Metin Kiril harf içeriyor mu */
export const HAS_CYRILLIC = /[Ѐ-ӿ]/;
