import "server-only";
import { BLOCKS, TEST_BLOCK, type BlockDef } from "@/lib/blocks";
import { getQueue } from "@/lib/cards";
import { dayKey } from "@/lib/dates";
import { db } from "@/lib/db";
import { getProfile, getProfileId } from "@/lib/profile";
import { getLessonState } from "@/lib/lesson";
import { getReadingState } from "@/lib/reading";
import { getLocale } from "@/lib/i18n/server";
import { INTL_LOCALE, messagesFor } from "@/lib/i18n";
import { hoursToGoal } from "@/lib/level";
import { MASTERED_STAGE } from "@/lib/mistake-review-rules";
import { countDueMistakes } from "@/lib/mistake-review";
import { mistakeLabel } from "@/lib/mistake-types";
import { goalOf, todaysPlan } from "@/lib/plan";
import { getStreak } from "@/lib/study";
import { weeklyTestDue } from "@/lib/weekly-test";

const NEXT_LEVEL: Record<string, string> = { A1: "A2", A2: "B1", B1: "B2", B2: "C1", C1: "C2" };

/** optional: bugünün planında yok ama açık; yapılırsa sayılır */
export type BlockStatus = "done" | "in_progress" | "todo" | "optional";

export type TodayBlock = BlockDef & {
  /** Bugünün planında mı (değilse isteğe bağlı) */
  planned: boolean;
  status: BlockStatus;
  minutesDone: number;
  detail: string;
};

/** Bugün ekranı (PLAN.md "Ekranlar" → Bugün). */
export async function getToday(now = new Date()) {
  const date = dayKey(now);
  const profileId = await getProfileId();
  const [profile, sessions, streak, queue, lessonState, readingState, dueMistakes, testDue, writing] = await Promise.all([
    getProfile(),
    db.studySession.findMany({ where: { profileId, date } }),
    getStreak(now),
    getQueue(now),
    getLessonState(),
    getReadingState(),
    countDueMistakes(now),
    weeklyTestDue(now),
    db.writing.findFirst({ where: { profileId, date }, orderBy: { id: "desc" }, select: { score: true } }),
  ]);
  const session = (key: string) => sessions.find((s) => s.block === key);
  const locale = await getLocale();
  const m = messagesFor(locale).dashboard;

  const plan = new Map(todaysPlan(profile, now).map((p) => [p.key, p]));
  // Sınav vakti geldiyse ya da bugün yapıldıysa programa girer
  const showTest = testDue || Boolean(session("test")?.completed);
  const defs = showTest ? [...BLOCKS, TEST_BLOCK] : BLOCKS;

  const blocks: TodayBlock[] = defs.map((def) => {
    const p = plan.get(def.key);
    const b = { ...def, minutes: p?.minutes ?? def.minutes };
    const s = session(b.key);
    const minutesDone = s?.minutes ?? 0;
    let detail = "";
    let done = s?.completed ?? false;
    if (b.key === "vocab") {
      const due = queue.counts.learning + queue.counts.review + queue.counts.new;
      detail = queue.totalCards === 0 ? m.noCards : due > 0 ? m.cardsDue(due) : m.noCardsLeft;
      // Hiç kart yoksa ya da hepsi bittiyse bekleyen iş yok
      if (queue.totalCards > 0 && !queue.card && minutesDone > 0) done = true;
    } else if (b.key === "lesson") {
      const l = lessonState.lesson;
      const suggested = lessonState.topics.find((t) => t.type === lessonState.suggestedTopic);
      if (l?.score != null) {
        detail = `${l.topicLabel} · ${l.score}/${l.exercises.length}`;
        done = true;
      } else if (l) {
        detail = `${l.topicLabel} · ${m.exercises(Object.keys(l.answers).length, l.exercises.length)}`;
      } else {
        detail = m.suggestedTopic(suggested?.label ?? mistakeLabel(lessonState.suggestedTopic, locale));
      }
    } else if (b.key === "listening") {
      const r = readingState.reading;
      if (r?.score != null) {
        detail = `${r.topicLabel} · ${r.score}/${r.questions.length}`;
        done = true;
      } else if (r) {
        detail = `${r.topicLabel} · ${m.questions(Object.keys(r.answers).length, r.questions.length)}`;
      } else {
        detail = m.readingIntro;
      }
    } else if (b.key === "speaking") {
      detail = minutesDone > 0 ? m.spokeMinutes(minutesDone) : m.pickScenario;
    } else if (b.key === "writing") {
      detail = writing ? m.wroteScore(writing.score) : m.writeIntro;
    } else if (b.key === "test") {
      detail = m.testIntro;
    }
    const status: BlockStatus = done ? "done" : minutesDone > 0 ? "in_progress" : p?.optional ? "optional" : "todo";
    return { ...b, status, minutesDone, detail, planned: !p?.optional };
  });
  // Bugünün planı önce, isteğe bağlılar sonra
  blocks.sort((a, b) => Number(b.planned) - Number(a.planned));

  const active = blocks.filter((b) => b.planned);
  const plannedMinutes = active.reduce((n, b) => n + b.minutes, 0);
  const doneMinutes = active.reduce((n, b) => n + (b.status === "done" ? b.minutes : Math.min(b.minutesDone, b.minutes)), 0);
  const totalMinutesToday = sessions.reduce((n, s) => n + s.minutes, 0);

  return {
    date: now.toISOString(),
    level: profile.cefrLevel,
    levelProgress: profile.levelProgress,
    nextLevel: NEXT_LEVEL[profile.cefrLevel] ?? null,
    placementDone: profile.placementDone,
    streak,
    dueMistakes,
    goal: goalOf(profile.dailyGoalMinutes),
    blocks,
    // Bugün bakılacak kart kalmadıysa (ama kelime bloğu bitmiş sayılmadıysa) sıradaki durağı öner
    next: active.find((b) => b.status !== "done" && !(b.key === "vocab" && queue.totalCards > 0 && !queue.card)) ?? null,
    plannedMinutes,
    doneMinutes,
    remainingMinutes: Math.max(0, plannedMinutes - doneMinutes),
    totalMinutesToday,
  };
}

/** İlerleme ekranı (PLAN.md "Ekranlar" → İlerleme). */
export async function getProgress(now = new Date()) {
  const days = [...Array(7)].map((_, i) => {
    const d = new Date(now);
    d.setDate(d.getDate() - (6 - i));
    return d;
  });
  const weekKeys = days.map((d) => dayKey(d));
  const locale = await getLocale();
  const intl = INTL_LOCALE[locale];

  const profileId = await getProfileId();
  const [profile, streak, allSessions, cardGroups, lessons, mistakeGroups, mistakeTotal, conversations, mastered, tests] =
    await Promise.all([
      getProfile(),
      getStreak(now),
      db.studySession.findMany({ where: { profileId }, select: { date: true, block: true, minutes: true } }),
      db.card.groupBy({ by: ["state"], where: { profileId }, _count: { _all: true } }),
      db.lesson.findMany({ where: { profileId, score: { not: null } }, select: { score: true } }),
      db.mistake.groupBy({
        by: ["type"],
        where: { profileId, flaggedWrong: false },
        _count: { _all: true },
        orderBy: { _count: { type: "desc" } },
        take: 5,
      }),
      db.mistake.count({ where: { profileId, flaggedWrong: false } }),
      db.conversation.count({ where: { profileId, messages: { contains: '"role":"user"' } } }),
      db.mistake.count({ where: { profileId, flaggedWrong: false, reviewStage: { gte: MASTERED_STAGE } } }),
      db.weeklyTest.findMany({ where: { profileId, score: { not: null } }, orderBy: { finishedAt: "desc" }, take: 8 }),
    ]);

  const week = weekKeys.map((key, i) => {
    const byBlock: Record<string, number> = {};
    for (const s of allSessions) if (s.date === key) byBlock[s.block] = (byBlock[s.block] ?? 0) + s.minutes;
    return {
      key,
      label: days[i].toLocaleDateString(intl, { weekday: "short" }),
      fullLabel: days[i].toLocaleDateString(intl, { weekday: "long", day: "numeric", month: "long" }),
      byBlock,
      total: Object.values(byBlock).reduce((a, b) => a + b, 0),
    };
  });

  const cardCount = (states: number[]) =>
    cardGroups.filter((g) => states.includes(g.state)).reduce((n, g) => n + g._count._all, 0);

  const placement = profile.placementResult
    ? (JSON.parse(profile.placementResult) as { weakTopics: { type: string; label: string }[]; date: string })
    : null;

  // B2'ye tahmini varış: son 14 günün (profil daha yeniyse o kadar günün) gerçek ortalamasıyla
  const hoursLeft = Math.round(hoursToGoal({ level: profile.cefrLevel, progress: profile.levelProgress }, profile.targetLanguage));
  const age = Math.floor((now.getTime() - profile.createdAt.getTime()) / 86_400_000) + 1;
  const span = Math.min(14, Math.max(3, age));
  const since = new Date(now);
  since.setDate(since.getDate() - (span - 1));
  const recentMinutes = allSessions.filter((s) => s.date >= dayKey(since)).reduce((n, s) => n + s.minutes, 0);
  const dailyMinutes = Math.round(recentMinutes / span);

  return {
    level: profile.cefrLevel,
    levelProgress: profile.levelProgress,
    nextLevel: NEXT_LEVEL[profile.cefrLevel] ?? null,
    placementDate: placement?.date ?? null,
    streak,
    totalMinutes: allSessions.reduce((n, s) => n + s.minutes, 0),
    weekMinutes: week.reduce((n, d) => n + d.total, 0),
    week,
    cards: { total: cardCount([0, 1, 2, 3]), learned: cardCount([2]), learning: cardCount([1, 3]), new: cardCount([0]) },
    lessons: {
      done: lessons.length,
      avgScore: lessons.length ? lessons.reduce((n, l) => n + (l.score ?? 0), 0) / lessons.length : null,
    },
    conversations,
    masteredMistakes: mastered,
    tests: tests.reverse().map((t) => ({ id: t.id, date: t.date, score: t.score!, levelAfter: t.levelAfter ?? t.levelBefore })),
    forecast: { hoursLeft, dailyMinutes, days: dailyMinutes > 0 ? Math.ceil((hoursLeft * 60) / dailyMinutes) : null },
    topMistakes: mistakeGroups.map((g) => ({ type: g.type, label: mistakeLabel(g.type, locale), count: g._count._all })),
    mistakeTotal,
  };
}
