import assert from "node:assert/strict";
import { test } from "node:test";
import { coreWords } from "@/lib/core-words";
import { applyGrammarRules } from "@/lib/grammar-rules";
import { bankLesson, bankTopics } from "@/lib/lesson-bank";
import { sentenceExamples } from "@/lib/prompts/writing";
import { targetPack } from "@/lib/prompts/target";
import { scenarioOpener } from "@/lib/scenario-openers";
import { SCENARIOS } from "@/lib/scenarios";

const de = (s: string) => applyGrammarRules("de", s).sentence;

test("Perfekt: sein isteyen fiillerde haben düzeltilir", () => {
  assert.equal(de("Am Samstag habe ich ins Kino gegangen."), "Am Samstag bin ich ins Kino gegangen.");
  assert.equal(de("Ich habe gestern nach Berlin gefahren."), "Ich bin gestern nach Berlin gefahren.");
  assert.equal(de("Hast du gut angekommen?"), "Bist du gut angekommen?");
  assert.equal(de("Ich bin müde, weil ich früh aufgestanden habe."), "Ich bin müde, weil ich früh aufgestanden bin.");
});

test("doğru cümleye dokunulmaz", () => {
  for (const s of [
    "Ich habe das Auto gefahren.",
    "Ich habe gegessen und bin nach Hause gegangen.",
    "Wir haben gearbeitet, dann sind wir gegangen.",
    "Ich habe Hunger, weil ich spät aufgestanden bin.",
    "Er hat mir gefallen.",
    "Ich bin gekommen.",
    "Ich habe Zeit.",
  ])
    assert.equal(de(s), s);
  assert.equal(applyGrammarRules("en", "Ich habe gegangen.").fixes.length, 0);
});

const nl = (s: string) => applyGrammarRules("nl", s).sentence;

test("Felemenkçe: zijn isteyen fiillerde hebben, -je ile bitenlerde de düzeltilir", () => {
  assert.equal(nl("Ik heb gisteren naar Utrecht gegaan."), "Ik ben gisteren naar Utrecht gegaan.");
  assert.equal(nl("Gisteren heb ik gegaan naar de bioscoop."), "Gisteren ben ik gegaan naar de bioscoop.");
  assert.equal(nl("Heb je thuis gebleven?"), "Ben je thuis gebleven?");
  assert.equal(nl("Wat heeft er gebeurd?"), "Wat is er gebeurd?");
  assert.equal(nl("Heeft u hier al eerder geweest?"), "Bent u hier al eerder geweest?");
  assert.equal(nl("Ik ben moe omdat ik vroeg opgestaan heb."), "Ik ben moe omdat ik vroeg opgestaan ben.");
  assert.equal(nl("Ik denk dat u al aangekomen heeft."), "Ik denk dat u al aangekomen bent.");
  assert.equal(nl("De meisje speelt in de tuin."), "Het meisje speelt in de tuin.");
  assert.equal(applyGrammarRules("nl", "De meisje heeft thuis gebleven.").fixes.length, 2);
});

test("Felemenkçe: doğru cümleye dokunulmaz", () => {
  for (const s of [
    "Ik heb geen idee waar hij gebleven is.",
    "Ik heb geen idee waar hij is gebleven.",
    "Ik heb gehoord dat hij naar huis is gegaan.",
    "Hij heeft gezegd ziek te zijn geweest.",
    "Hij heeft gezegd ziek geweest te zijn.",
    "We hebben de aangekomen gasten begroet.",
    "Nadat ze waren gekomen hebben we gegeten.",
    "Ik heb gegeten en ben naar huis gegaan.",
    "Ik heb de trein genomen toen hij was gekomen.",
    "Ik ben gisteren naar Utrecht gegaan.",
    "Hij heeft een probleem.",
    "De oranje fiets is van mij.",
    "De kastanje ligt op de grond.",
    "De meisjes spelen buiten.",
    "Wat vind je van de vriendin van Marieke?",
  ])
    assert.equal(nl(s), s);
  // Uygulamadaki elle yazılmış bütün Felemenkçe cümleler
  const own = [...coreWords("nl").map((w) => w.example), ...SCENARIOS.map((s) => scenarioOpener(s, "nl"))];
  for (const topic of bankTopics("nl")) {
    const l = bankLesson("nl", topic, "en")!;
    own.push(...l.examples.map((e) => e.en), ...l.exercises.map((x) => (x.kind === "translate" ? x.answer : x.prompt.replace(/_{2,}/, x.answer))));
  }
  assert.ok(own.length > 200);
  for (const s of own) assert.equal(nl(s), s);
});

test("yazma örnekleri her dilde koç örneklerinden türetilir", () => {
  for (const code of ["en", "fr", "ru", "de", "nl"]) {
    const lines = sentenceExamples(targetPack(code)).split("\n");
    assert.ok(lines.length >= 4, code);
    const first = JSON.parse(lines[1]) as { corrected: string; errors: { original: string; corrected: string }[] };
    assert.ok(first.errors.length > 0, code);
    for (const e of first.errors) assert.ok(first.corrected.includes(e.corrected), `${code}: ${e.corrected}`);
    const second = JSON.parse(lines[3]) as { corrected: string; errors: unknown[] };
    assert.deepEqual(second.errors, [], code);
    assert.equal(lines[2], `Sentence: ${JSON.stringify(second.corrected)}`);
  }
});
