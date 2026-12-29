import assert from "node:assert/strict";
import { test } from "node:test";
import { bankLesson, bankTopics } from "@/lib/lesson-bank";
import { findRuleProblems, normalize, repairExercise } from "@/lib/lesson-quality";
import { LessonSchema } from "@/lib/prompts/lesson";
import { targetPack } from "@/lib/prompts/target";

for (const [code, topic] of ["de", "nl"].flatMap((c) => bankTopics(c).map((topic) => [c, topic]))) {
  test(`hazır ders ${topic}`, () => {
    assert.ok(topic in targetPack(code).lessonTopics, "müfredatta yok");
    for (const native of ["tr", "en"]) {
      const l = bankLesson(code, topic, native)!;
      assert.ok(LessonSchema.safeParse(l).success, "şemaya uymuyor (5 örnek, 10 alıştırma)");
      assert.deepEqual(findRuleProblems(l, native), []);
      for (const ex of l.exercises) {
        // Okurken yapılan onarım elle yazılmış soruyu bozmamalı
        assert.equal(repairExercise(ex).ex.prompt, ex.prompt);
        if (ex.kind === "multiple_choice") assert.equal(new Set(ex.options.map(normalize)).size, 3, ex.prompt);
      }
    }
  });
}

test("hazır ders yalnızca Türkçe ve İngilizce açıklamalı", () => {
  assert.equal(bankLesson("de", "de_cases", "es"), null);
  assert.equal(bankLesson("en", "articles", "tr"), null);
});
