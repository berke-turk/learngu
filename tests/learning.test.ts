import assert from "node:assert/strict";
import { test } from "node:test";
import { applyDaily, applyTest, DAILY_CAP, hoursToGoal } from "@/lib/level";
import { MASTERED_STAGE, nextReview, weaknessWeight } from "@/lib/mistake-review-rules";
import { dayNumber, goalOf, GOALS, newCardLimit, planFor } from "@/lib/plan";
import { chooseTopic } from "@/lib/topic-choice";

test("günlük plan hedef süreyi tutar ve kelime tekrarı her gün vardır", () => {
  for (const g of GOALS)
    for (let day = 0; day < 8; day++) {
      const plan = planFor(g, day).filter((p) => !p.optional);
      const total = plan.reduce((n, p) => n + p.minutes, 0);
      assert.ok(Math.abs(total - g) <= 5, `${g} dk hedefte plan ${total} dk`);
      assert.equal(plan[0].key, "vocab");
    }
});

test("kısa hedefte bütün beceriler dört günde bir kez gelir", () => {
  for (const g of [20, 45]) {
    const seen = new Set([0, 1, 2, 3].flatMap((d) => planFor(g, d).filter((p) => !p.optional).map((p) => p.key)));
    assert.deepEqual([...seen].sort(), ["lesson", "listening", "speaking", "vocab", "writing"]);
  }
});

test("hedef yuvarlama ve yeni kart sınırı", () => {
  assert.equal(goalOf(180), 180);
  assert.equal(goalOf(150), 180);
  assert.equal(goalOf(null), 45);
  assert.ok(newCardLimit(20) < newCardLimit(180));
  assert.equal(dayNumber(new Date(2026, 11, 23)) - dayNumber(new Date(2026, 11, 22, 23, 59)), 1);
});

test("günlük çalışma ilerletir ama seviye atlatmaz", () => {
  let s = { level: "A1", progress: 0 };
  for (let i = 0; i < 100; i++) s = applyDaily(s, 1);
  assert.deepEqual(s, { level: "A1", progress: DAILY_CAP });
  assert.ok(applyDaily({ level: "A2", progress: 50 }, 0.2).progress < 50);
  assert.equal(applyDaily({ level: "A2", progress: 0 }, 0).progress, 0);
  // Sınavla 95'e gelen ilerleme, iyi bir dersle geri düşmez
  assert.equal(applyDaily({ level: "A2", progress: 95 }, 1).progress, 95);
});

test("seviye yalnızca başarılı sınavla atlanır", () => {
  assert.deepEqual(applyTest({ level: "A1", progress: 90 }, 0.95), { level: "A2", progress: 0, leveledUp: true });
  assert.equal(applyTest({ level: "A1", progress: 99 }, 0.7).leveledUp, false);
  assert.equal(applyTest({ level: "A1", progress: 40 }, 0.95).leveledUp, false);
  assert.ok(applyTest({ level: "A1", progress: 40 }, 0.1).progress < 40);
  assert.equal(applyTest({ level: "C1", progress: 95 }, 1).level, "C1");
});

test("her seviyede dolu çubuk ve iyi bir sınav yükseltir", () => {
  // Üst seviyelerde sınav payı küçük: 90'da takılıp kalınmamalı
  for (const level of ["A1", "A2", "B1", "B2"]) {
    let s = { level, progress: DAILY_CAP };
    let tests = 0;
    while (s.level === level && tests < 10) {
      s = applyTest(s, 0.85);
      tests++;
    }
    assert.ok(tests <= 3, `${level}: ${tests} sınav gerekti`);
  }
});

test("B2'ye kalan saat ilerledikçe azalır", () => {
  assert.ok(hoursToGoal({ level: "A1", progress: 0 }, "en") > hoursToGoal({ level: "A2", progress: 50 }, "en"));
  assert.equal(hoursToGoal({ level: "B2", progress: 0 }, "de"), 0);
  assert.ok(hoursToGoal({ level: "A1", progress: 0 }, "ru") > hoursToGoal({ level: "A1", progress: 0 }, "de"));
});

test("hata tekrarı: doğruda aralık büyür, yanlışta başa döner, sonunda biter", () => {
  const now = new Date(2026, 0, 1);
  const days = (d: Date | null) => (d ? Math.round((d.getTime() - now.getTime()) / 86_400_000) : null);
  assert.equal(days(nextReview(0, true, now).due), 3);
  assert.equal(days(nextReview(3, false, now).due), 1);
  assert.deepEqual(nextReview(MASTERED_STAGE - 1, true, now), { stage: MASTERED_STAGE, due: null });
  assert.equal(weaknessWeight(0), 1);
  assert.equal(weaknessWeight(MASTERED_STAGE), 0);
});

test("ders konusu: aynı konu üst üste gelmez, müfredat da ilerler", () => {
  const curriculum = ["a", "b", "c", "d"];
  assert.equal(chooseTopic(curriculum, [], []), "a");
  assert.equal(chooseTopic(curriculum, [{ type: "c", score: 3 }], []), "c");
  assert.notEqual(chooseTopic(curriculum, [{ type: "c", score: 3 }], ["c"]), "c");
  assert.equal(chooseTopic(curriculum, [], ["a", "b", "c", "d"].reverse()), "a");
  // En zayıf konu hep aynı olsa da on derste bütün konular görülür
  const taught: string[] = [];
  for (let i = 0; i < 10; i++) taught.unshift(chooseTopic(curriculum, [{ type: "c", score: 9 }], taught));
  assert.deepEqual([...new Set(taught)].sort(), curriculum);
  for (let i = 1; i < taught.length; i++) assert.notEqual(taught[i], taught[i - 1]);
});
