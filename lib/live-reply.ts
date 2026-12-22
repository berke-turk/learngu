import { splitSentences } from "@/lib/sentences";

/** Karşılaştırma için: küçük harf, yalnızca harf ve rakam. */
const key = (t: string) => t.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();

const MAX_SPOKEN = 3;

/**
 * Küçük model sesli sohbette uzatıyor ve önceki cümlelerini tekrarlıyor. Daha önce söylenmiş cümleler atılır,
 * en fazla üç cümle kalır; bir soru varsa kesilen kısımdan korunur ki sıra öğrenciye geçsin.
 * Geriye bir şey kalmazsa boş döner (çağıran yeniden dener).
 */
export function trimReply(reply: string, earlier: string[]): string {
  const said = new Set(earlier.flatMap(splitSentences).map(key));
  const fresh: string[] = [];
  for (const s of splitSentences(reply.replace(/\*[^*]*\*/g, " ").replace(/\p{Extended_Pictographic}/gu, "").replace(/\s+/g, " ").trim())) {
    const k = key(s);
    // "Ja." gibi kısa tepkiler tekrar sayılmaz
    if (!k || (said.has(k) && k.split(" ").length > 2)) continue;
    said.add(k);
    fresh.push(s);
  }
  if (fresh.length <= MAX_SPOKEN) return fresh.join(" ");
  const head = fresh.slice(0, MAX_SPOKEN);
  const question = fresh.find((s) => s.endsWith("?"));
  if (question && !head.includes(question)) head[MAX_SPOKEN - 1] = question;
  return head.join(" ");
}
