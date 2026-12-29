import assert from "node:assert/strict";
import { test } from "node:test";
import { splitSentences } from "@/lib/sentences";
import { clozeSentence, isSpellingSlip, suggestRating, withoutArticle } from "@/lib/typing";
import { gradeTest } from "@/lib/weekly-test-rules";

const word = (example: string, front: string) => clozeSentence(example, front)?.target ?? null;

test("artikel ve not atılır", () => {
  assert.equal(withoutArticle("der Hund"), "Hund");
  assert.equal(withoutArticle("l'eau (f.)"), "eau");
  assert.equal(withoutArticle("sich freuen"), "freuen");
  assert.equal(withoutArticle("het huis"), "huis");
  assert.equal(withoutArticle("de fiets"), "fiets");
  assert.equal(withoutArticle("die"), "die"); // tek başına artikel kelimenin kendisi
  assert.equal(withoutArticle("diese"), "diese");
});

test("örnek cümlede kelime başka artikelle de bulunur", () => {
  assert.equal(word("Ich habe einen Hund.", "der Hund"), "Hund");
  assert.equal(word("Prends un parapluie, il va pleuvoir.", "le parapluie"), "parapluie");
  assert.equal(word("Je peux avoir un verre d'eau ?", "l'eau (f.)"), "eau");
  assert.equal(word("Die Tür ist offen.", "die Tür"), "Tür");
  assert.equal(word("Возьми зонтик, будет дождь.", "зонтик"), "зонтик");
  assert.equal(word("We deployed it on Tuesday.", "deploy"), "deployed");
  assert.equal(word("He was careful.", "car"), null);
});

test("umlaut yerine ae/oe/ue ya da çıplak harf yazım hatasıdır", () => {
  assert.ok(isSpellingSlip("schön", "schoen"));
  assert.ok(isSpellingSlip("die Straße", "die Strasse"));
  assert.ok(isSpellingSlip("über", "uber"));
  assert.ok(!isSpellingSlip("der Hund", "der Hund"));
  assert.ok(!isSpellingSlip("Hund", "Katze"));
});

test("puan önerisi: bilmiyorum → Tekrar, yazım hatası → Zor", () => {
  const base = { firstTryCorrect: true, slip: false, hints: 0, usedAudio: false, gaveUp: false, synonym: false, ms: 1000 };
  assert.equal(suggestRating(base, "Hund"), 4);
  assert.equal(suggestRating({ ...base, gaveUp: true }, "Hund"), 1);
  assert.equal(suggestRating({ ...base, firstTryCorrect: false, slip: true }, "Hund"), 2);
});

test("haftalık sınav puanı", () => {
  const w = (answer: string, given: string) => gradeTest({ kind: "word", answer }, given);
  assert.equal(w("der Schlüssel", "der Schlüssel"), 1);
  assert.equal(w("der Schlüssel", "schlüssel"), 0.5); // cinsiyet eksik
  assert.equal(w("der Schlüssel", "der Schluessel"), 0.5);
  assert.equal(w("l'eau (f.)", "l’eau"), 1);
  assert.equal(w("der Schlüssel", "die Tür"), 0);
  assert.equal(w("der Schlüssel", ""), 0);
  assert.equal(gradeTest({ kind: "choice", answer: "sind" }, "sind"), 1);
  assert.equal(gradeTest({ kind: "choice", answer: "sind" }, "sint"), 0); // dil bilgisinde yakınlık sayılmaz
  assert.equal(gradeTest({ kind: "mistake", answer: "Gestern habe ich gelernt." }, "gestern habe ich gelernt"), 1);
});

test("cümlelere bölme", () => {
  assert.deepEqual(splitSentences("Ich heiße Deniz. Ich wohne in Berlin!\nUnd du?"), ["Ich heiße Deniz.", "Ich wohne in Berlin!", "Und du?"]);
  assert.deepEqual(splitSentences("Ich mag Obst, z. B. Äpfel. Und du?"), ["Ich mag Obst, z. B. Äpfel.", "Und du?"]);
  assert.deepEqual(splitSentences("Wir treffen uns am 3. Mai. Passt das?"), ["Wir treffen uns am 3. Mai.", "Passt das?"]);
  assert.deepEqual(splitSentences("no punctuation here"), ["no punctuation here"]);
  assert.deepEqual(splitSentences("  \n "), []);
});
