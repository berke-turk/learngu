import "server-only";
import { addCard } from "@/lib/cards";
import { coreWords, type CoreWord } from "@/lib/core-words";
import { db } from "@/lib/db";
import { getProfile } from "@/lib/profile";
import { withoutArticle } from "@/lib/typing";

/** Temel kelimeler destesi (lib/core-words): ilerleme ve onar onar ekleme. */
export type CoreDeckDTO = { total: number; added: number };

const key = (front: string) => withoutArticle(front).toLowerCase();

async function remaining() {
  const profile = await getProfile();
  const words = coreWords(profile.targetLanguage);
  const cards = await db.card.findMany({ where: { profileId: profile.id }, select: { front: true } });
  const have = new Set(cards.map((c) => key(c.front)));
  return { profile, words, left: words.filter((w) => !have.has(key(w.front))) };
}

export async function getCoreDeck(): Promise<CoreDeckDTO> {
  const { words, left } = await remaining();
  return { total: words.length, added: words.length - left.length };
}

/** Ana dildeki hazır anlam; yoksa null (yapay zekâ üretir). */
function readyMeaning(w: CoreWord, native: string | null) {
  if (native !== "tr" && native !== "en") return null;
  const back = w.meaning[native];
  return back ? { back, exampleTr: w.exampleMeaning[native] } : null;
}

/**
 * Sıradaki temel kelimeleri kartlara ekler. Ana dili Türkçe ve İngilizce olanlarda anlamlar hazırdır,
 * model gerekmez; diğer dillerde anlamı ve çeviriyi yapay zekâ yazar.
 */
export async function addCoreWords(count: number): Promise<CoreDeckDTO & { created: number }> {
  const { profile, words, left } = await remaining();
  const batch = left.slice(0, count);
  // Sıra korunsun: kuyruk yeni kartları eklenme zamanına göre verir
  const base = Date.now();
  let created = 0;
  for (const [i, w] of batch.entries()) {
    const ready = readyMeaning(w, profile.nativeLanguage);
    if (ready) {
      await db.card.create({
        data: {
          profileId: profile.id,
          front: w.front,
          back: ready.back,
          example: w.example,
          exampleTr: ready.exampleTr,
          emoji: w.emoji,
          source: "core",
          createdAt: new Date(base + i),
        },
      });
      created++;
    } else if ((await addCard(w.front, { source: "core" })).created) {
      created++;
    }
  }
  return { total: words.length, added: words.length - left.length + batch.length, created };
}

/** Seviyesi A1/A2 olan yeni profil ilk güne hazır kartlarla başlasın; hata açılışı engellemez. */
export async function seedBeginner() {
  try {
    const profile = await getProfile();
    if (!["A1", "A2"].includes(profile.cefrLevel)) return;
    // Yalnızca modelsiz eklenebilen ana dillerde: açılışta bekletme
    if (profile.nativeLanguage !== "tr" && (profile.nativeLanguage !== "en" || profile.targetLanguage === "en")) return;
    if (await db.card.count({ where: { profileId: profile.id } })) return;
    await addCoreWords(10);
  } catch (err) {
    console.warn("[core-deck] başlangıç kelimeleri eklenemedi:", (err as Error).message);
  }
}
