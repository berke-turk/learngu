/** Metni cümlelere böler (satır sonları da ayırır). Kısaltmalar ("z. B.", "Dr.") cümle sonu sayılmaz. */
const ABBREVIATION = /(?:^|[\s(])(?:z\. ?B|d\. ?h|u\. ?a|Dr|Prof|Hr|Fr|Mr|Mrs|Ms|M|Mme|St|Nr|ca|bzw|usw|etc|e\.g|i\.e|т\. ?е|т\. ?д|т|г|ул)\.$/u;
/** "z." ve "B." gibi tek harfli parçalar; İngilizcede cümle sonu olabilen "I" hariç. */
const INITIAL = /(?:^|[\s(])[b-hj-zB-HJ-Z]\.$/;

export function splitSentences(text: string): string[] {
  const out: string[] = [];
  for (const line of text.split(/\n+/)) {
    let buf = "";
    for (const part of line.split(/(?<=[.!?…]["'”»)]?)\s+/u)) {
      buf = buf ? `${buf} ${part}` : part;
      if (ABBREVIATION.test(buf) || INITIAL.test(buf) || /(?:^|\s)\d{1,2}\.$/.test(buf)) continue; // "am 3. Mai"
      if (buf.trim()) out.push(buf.trim());
      buf = "";
    }
    if (buf.trim()) out.push(buf.trim());
  }
  return out;
}

export function countWords(text: string): number {
  return text.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
}
