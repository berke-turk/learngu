import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BLOCKS, TEST_BLOCK, blockTitle as blockTitleOf } from "@/lib/blocks";
import { getProgress } from "@/lib/dashboard";
import { INTL_LOCALE, type Messages } from "@/lib/i18n";
import { getLocale, getT, pageMetadata } from "@/lib/i18n/server";
import { LevelLine } from "@/components/level-line";

export async function generateMetadata() {
  return pageMetadata("progress");
}

const LEVELS = ["A1", "A2", "B1", "B2", "C1"];
const GOAL = "B2";

export default function ProgressPage() {
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-4 p-4 sm:p-6 lg:p-8">
      <Suspense fallback={null}>
        <Progress />
      </Suspense>
    </main>
  );
}

async function Progress() {
  await connection();
  const [p, m, locale] = await Promise.all([getProgress(), getT(), getLocale()]);
  const t = m.progress;
  const hours = t.hours;

  return (
    <>
      <h1 className="text-[1.75rem] leading-tight font-bold sm:text-[2rem]">{t.title}</h1>
      <LevelCard
        level={p.level}
        progress={p.levelProgress}
        percent={m.common.percent}
        nextLevel={p.nextLevel}
        placementDate={
          p.placementDate
            ? new Date(p.placementDate).toLocaleDateString(INTL_LOCALE[locale], { day: "numeric", month: "long" })
            : null
        }
        t={t}
      />

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Stat label={t.streak} value={t.streakValue(p.streak.current)} sub={t.longest(p.streak.longest)} />
        <Stat label={t.totalStudy} value={hours(p.totalMinutes)} sub={t.thisWeek(hours(p.weekMinutes))} />
        <Stat label={t.learnedWords} value={String(p.cards.learned)} sub={t.ofCards(p.cards.total)} />
        <Stat
          label={t.lessons}
          value={String(p.lessons.done)}
          sub={p.lessons.avgScore !== null ? t.avg(p.lessons.avgScore.toFixed(1)) : t.none}
        />
      </div>

      <WeekChart week={p.week} m={m} />

      <div className="grid items-start gap-4 lg:grid-cols-2">
        <Forecast forecast={p.forecast} level={p.level} t={t} />
        <Tests tests={p.tests} intl={INTL_LOCALE[locale]} t={t} percent={m.common.percent} />
      </div>

      <TopMistakes items={p.topMistakes} total={p.mistakeTotal} mastered={p.masteredMistakes} t={t} />

      <p className="text-muted-foreground text-center text-xs">{t.footer(p.conversations, p.cards.learning, p.cards.new)}</p>
    </>
  );
}

function LevelCard({
  level,
  progress,
  nextLevel,
  placementDate,
  t,
  percent,
}: {
  level: string;
  progress: number;
  nextLevel: string | null;
  placementDate: string | null;
  t: Messages["progress"];
  percent: (n: number) => string;
}) {
  const idx = LEVELS.indexOf(level);
  const goalIdx = LEVELS.indexOf(GOAL);
  // A1 başı = 0, B2 başı = hedef. Seviye içi ilerleme kesirli olarak eklenir.
  const position = Math.max(0, idx) + progress / 100;
  const toGoal = Math.min(100, Math.round((position / goalIdx) * 100));

  return (
    <Card>
      <CardContent className="flex flex-col gap-4">
        <div className="flex items-end justify-between gap-2">
          <div>
            <p className="text-muted-foreground text-sm">{t.yourLevel}</p>
            <p className="text-4xl font-bold">{level}</p>
          </div>
          {nextLevel && (
            <p className="text-right text-sm">
              {level} → {nextLevel}: <strong>{percent(progress)}</strong>
            </p>
          )}
        </div>

        {/* Seviye yolu: A1 → C1, hedef B2 */}
        <div className="flex flex-col gap-3">
          <LevelLine level={level} progress={progress} label={t.toGoal(GOAL, toGoal)} />
          <p className="text-muted-foreground text-xs">
            {idx >= goalIdx ? t.goalReached : t.goalPath(toGoal)} {placementDate ? t.lastTest(placementDate) : ""}{" "}
            <Link href="/placement" className="underline">
              {t.retake}
            </Link>
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

function Stat({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <Card size="sm">
      <CardContent className="flex flex-col gap-0.5">
        <span className="text-muted-foreground text-xs">{label}</span>
        <span className="text-xl font-semibold">{value}</span>
        <span className="text-muted-foreground text-xs">{sub}</span>
      </CardContent>
    </Card>
  );
}

type ProgressData = Awaited<ReturnType<typeof getProgress>>;

/** B2'ye tahmini varış, gerçek çalışma temposundan. */
function Forecast({ forecast: f, level, t }: { forecast: ProgressData["forecast"]; level: string; t: Messages["progress"] }) {
  if (LEVELS.indexOf(level) >= LEVELS.indexOf(GOAL)) return null;
  const extra = 15;
  return (
    <Card>
      <CardHeader>
        <CardTitle>{t.forecastTitle}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-1.5">
        {f.days === null ? (
          <p>{t.forecastNone(f.hoursLeft)}</p>
        ) : (
          <>
            <p className="text-base font-semibold">{t.forecast(f.days, f.dailyMinutes)}</p>
            <p>{t.forecastMore(extra, Math.ceil((f.hoursLeft * 60) / (f.dailyMinutes + extra)))}</p>
          </>
        )}
        <p className="text-muted-foreground text-xs">{t.forecastNote}</p>
      </CardContent>
    </Card>
  );
}

/** Haftalık sınav puanları: tek seri, her çubuğun üstünde değeri. */
function Tests({
  tests,
  intl,
  t,
  percent,
}: {
  tests: ProgressData["tests"];
  intl: string;
  t: Messages["progress"];
  percent: (n: number) => string;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{t.testsTitle}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {tests.length === 0 ? (
          <p className="text-muted-foreground">{t.testsNone}</p>
        ) : (
          <ol className="flex h-36 items-end gap-3">
            {tests.map((x) => {
              const day = new Date(`${x.date}T00:00`).toLocaleDateString(intl, { day: "numeric", month: "short" });
              return (
                <li key={x.id} title={`${day}: ${percent(x.score)} · ${x.levelAfter}`} className="flex h-full max-w-12 flex-1 flex-col justify-end gap-1 text-center">
                  <span className="text-xs font-medium tabular-nums">{percent(x.score)}</span>
                  <span className="rounded-t-[4px]" style={{ height: `${Math.max(3, x.score * 0.7)}%`, background: "var(--block-vocab)" }} />
                  <span className="text-muted-foreground text-[0.6875rem] whitespace-nowrap">{day}</span>
                </li>
              );
            })}
          </ol>
        )}
        <Link href="/test" className="text-primary text-sm font-semibold hover:underline">
          {t.toTest}
        </Link>
      </CardContent>
    </Card>
  );
}

type Day = Awaited<ReturnType<typeof getProgress>>["week"][number];

/** Son 7 günün çalışma süresi, bloklara göre yığılmış çubuklar. */
function WeekChart({ week, m }: { week: Day[]; m: Messages }) {
  const t = m.progress;
  const blockTitle = (key: string) => blockTitleOf(key, m);
  const series = [...BLOCKS, TEST_BLOCK].filter((b) => week.some((d) => (d.byBlock[b.key] ?? 0) > 0));
  const max = Math.max(60, ...week.map((d) => d.total));
  const niceMax = Math.ceil(max / 30) * 30;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{t.last7}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {series.length > 0 ? (
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs" aria-hidden>
            {series.map((s) => (
              <span key={s.key} className="flex items-center gap-1.5">
                <span className="size-2.5 rounded-sm" style={{ background: s.color }} />
                {blockTitle(s.key)}
              </span>
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground text-sm">{t.noStudy}</p>
        )}

        <div className="flex gap-2">
          {/* Y ekseni: yalnızca üst değer ve 0 */}
          <div className="text-muted-foreground flex h-40 flex-col justify-between text-right text-[10px] tabular-nums">
            <span>{m.common.minutes(niceMax)}</span>
            <span>0</span>
          </div>
          <div className="flex h-40 flex-1 items-end gap-2 border-b">
            {week.map((d) => (
              <div
                key={d.key}
                className="group relative flex h-full flex-1 flex-col justify-end"
                title={`${d.fullLabel}: ${m.common.minutes(d.total)}${series
                  .filter((s) => d.byBlock[s.key])
                  .map((s) => `\n${blockTitle(s.key)}: ${m.common.minutes(d.byBlock[s.key])}`)
                  .join("")}`}
              >
                {d.total > 0 && (
                  <span className="text-muted-foreground mb-0.5 text-center text-[10px] tabular-nums opacity-0 transition-opacity group-hover:opacity-100">
                    {d.total}
                  </span>
                )}
                {/* Yukarıdan aşağı: son seri en üstte. 2px yüzey boşluğu, üst uç yuvarlatılmış. */}
                <div className="flex flex-col-reverse gap-[2px] group-hover:brightness-110">
                  {series
                    .filter((s) => d.byBlock[s.key])
                    .map((s, i, arr) => (
                      <div
                        key={s.key}
                        className={i === arr.length - 1 ? "rounded-t-[4px]" : ""}
                        style={{
                          background: s.color,
                          height: `${Math.max(2, (d.byBlock[s.key] / niceMax) * 160 - 2)}px`,
                        }}
                      />
                    ))}
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="flex gap-2 pl-10">
          {week.map((d) => (
            <span key={d.key} className="text-muted-foreground flex-1 text-center text-xs capitalize">
              {d.label}
            </span>
          ))}
        </div>

        <details className="text-sm">
          <summary className="text-muted-foreground cursor-pointer text-xs">{t.tableToggle}</summary>
          <table className="mt-2 w-full text-xs">
            <thead>
              <tr className="text-muted-foreground text-left">
                <th className="py-1 font-normal">{t.day}</th>
                {series.map((s) => (
                  <th key={s.key} className="py-1 text-right font-normal">
                    {blockTitle(s.key)}
                  </th>
                ))}
                <th className="py-1 text-right font-normal">{t.total}</th>
              </tr>
            </thead>
            <tbody>
              {week.map((d) => (
                <tr key={d.key} className="border-t">
                  <td className="py-1 capitalize">{d.fullLabel}</td>
                  {series.map((s) => (
                    <td key={s.key} className="py-1 text-right tabular-nums">
                      {d.byBlock[s.key] ?? 0}
                    </td>
                  ))}
                  <td className="py-1 text-right font-medium tabular-nums">{d.total}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      </CardContent>
    </Card>
  );
}

function TopMistakes({
  items,
  total,
  mastered,
  t,
}: {
  items: { type: string; label: string; count: number }[];
  total: number;
  /** "Hatalarını düzelt"te son basamağı da geçilen hatalar */
  mastered: number;
  t: Messages["progress"];
}) {
  const max = Math.max(1, ...items.map((i) => i.count));
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{t.topMistakes}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        {items.length === 0 ? (
          <p className="text-muted-foreground text-sm">{t.noMistakes}</p>
        ) : (
          <>
            {items.map((m) => (
              <div key={m.type} className="flex items-center gap-3 text-sm" title={t.mistakeCount(m.label, m.count)}>
                <span className="w-40 shrink-0 truncate sm:w-64">{m.label}</span>
                <div className="flex-1">
                  <div
                    className="h-2 rounded-r-[4px]"
                    style={{ width: `${(m.count / max) * 100}%`, background: "var(--block-vocab)" }}
                  />
                </div>
                <span className="text-muted-foreground w-8 text-right tabular-nums">{m.count}</span>
              </div>
            ))}
            <p className="text-muted-foreground text-xs">
              {t.mistakesTotalBefore(total)}
              <Link href="/lesson" className="underline">
                {t.dailyLesson}
              </Link>
              {t.mistakesTotalAfter} {t.mastered(mastered)}
            </p>
          </>
        )}
      </CardContent>
    </Card>
  );
}
