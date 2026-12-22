import assert from "node:assert/strict";
import { test } from "node:test";
import { applyGrammarRules } from "@/lib/grammar-rules";
import { sentenceExamples } from "@/lib/prompts/writing";
import { targetPack } from "@/lib/prompts/target";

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

test("yazma örnekleri her dilde koç örneklerinden türetilir", () => {
  for (const code of ["en", "fr", "ru", "de"]) {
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
