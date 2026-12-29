import assert from "node:assert/strict";
import { test } from "node:test";
import { coreWords } from "@/lib/core-words";
import { en } from "@/lib/i18n/messages/en";
import { tr } from "@/lib/i18n/messages/tr";
import { guessLanguage, isLanguageCode, NON_LATIN } from "@/lib/languages";
import { mistakeTypesFor } from "@/lib/mistake-types";
import { targetPack } from "@/lib/prompts/target";
import { missingOpeners } from "@/lib/scenario-openers";
import { SCENARIOS } from "@/lib/scenarios";
import { TARGET_LANGUAGES } from "@/lib/target-languages";
import { clozeSentence } from "@/lib/typing";
import { WRITING_TASKS } from "@/lib/writing-types";

const open = TARGET_LANGUAGES.filter((l) => l.available).map((l) => l.code);

test("Almanca ve Felemenkçe öğrenilecek dil olarak açık", () => assert.ok(open.includes("de") && open.includes("nl")));

test("ana dili İngilizce olan da profil açabilir", () => {
  assert.ok(isLanguageCode("en"));
  assert.equal(guessLanguage("en-US,en;q=0.9"), "en");
});

// Açık her dilin bütün parçaları tam olmalı: eksik paket sessizce İngilizceye düşer
for (const code of open) {
  test(`${code}: dil paketi tam`, () => {
    const pack = targetPack(code);
    assert.equal(pack.code, code);
    assert.deepEqual(missingOpeners(SCENARIOS.map((s) => s.id), code), []);
    for (const topic of Object.keys(pack.lessonTopics)) assert.ok(pack.mistakeTypes.includes(topic as never), topic);
    for (const type of mistakeTypesFor(code)) {
      assert.ok(en.mistakeTypes[type], `en: ${type}`);
      assert.ok(tr.mistakeTypes[type], `tr: ${type}`);
    }
    assert.deepEqual(Object.keys(pack.reading.levels), ["A1", "A2", "B1", "B2", "C1"]);
  });

  test(`${code}: örnek JSON'lar geçerli ve hata türleri listede`, () => {
    const pack = targetPack(code);
    const texts = [pack.coach.examples, pack.hint.example, pack.card.examples, pack.card.enrichExamples, pack.translate.examples];
    const lesson = [pack.lesson.exampleExercises, pack.lesson.answerCheckExamples, pack.lesson.feedbackExamples];
    for (const line of [...texts, ...lesson].join("\n").split("\n").filter((l) => l.startsWith("{"))) {
      const data = JSON.parse(line) as { corrections?: { type: string }[] };
      for (const c of data.corrections ?? []) assert.ok(pack.mistakeTypes.includes(c.type as never), c.type);
    }
  });

  test(`${code}: temel kelimeler`, () => {
    const words = coreWords(code);
    assert.ok(words.length >= 80, `${words.length} kelime`);
    assert.equal(new Set(words.map((w) => w.front)).size, words.length, "tekrar eden kelime var");
    for (const w of words) {
      assert.ok(w.front && w.example && w.meaning.tr && w.exampleMeaning.tr, w.front);
      if (code !== "en") assert.ok(w.meaning.en && w.exampleMeaning.en, `${w.front}: İngilizcesi eksik`);
      if (code !== "ru") assert.ok(!NON_LATIN.test(w.front + w.example), `${w.front}: yabancı yazı`);
    }
    // Yazma modunda cümledeki kelime gizlenebilmeli; çekim yüzünden bir kısmı bulunamayabilir
    const hidden = words.filter((w) => clozeSentence(w.example, w.front)).length;
    assert.ok(hidden / words.length > 0.85, `yalnızca ${hidden}/${words.length} örnekte kelime bulunuyor`);
  });
}

test("yazma görevlerinin metni iki arayüz dilinde de var", () => {
  for (const key of Object.keys(WRITING_TASKS)) {
    assert.ok(en.write.tasks[key]?.about, `en: ${key}`);
    assert.ok(tr.write.tasks[key]?.about, `tr: ${key}`);
  }
});
