import { ArrowRight, Check, Flame, RotateCcw } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { buttonVariants } from "@/components/ui/button";
import { AlphabetHomeCard } from "@/app/alphabet/alphabet-home-card";
import { BetaBadge } from "@/components/beta-badge";
import { BlockIcon } from "@/components/block-icon";
import { LangBadge } from "@/components/lang-badge";
import { LevelLine } from "@/components/level-line";
import { Logo } from "@/components/logo";
import { Card, CardContent } from "@/components/ui/card";
import { getProvider } from "@/lib/ai";
import { getToday, type TodayBlock } from "@/lib/dashboard";
import { needsSetup } from "@/lib/settings";
import { INTL_LOCALE, messagesFor, type Messages } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n/server";
import { getActiveProfile } from "@/lib/profile";
import { getTargetLanguage } from "@/lib/target-languages";
import { cn } from "@/lib/utils";

const ISSUES_URL = "https://github.com/berke-turk/learngu/issues";

function languageName(code: string, locale: keyof typeof INTL_LOCALE) {
  try {
    const n = new Intl.DisplayNames([INTL_LOCALE[locale]], {
      type: "language",
    }).of(code);
    return n ? n.charAt(0).toLocaleUpperCase(INTL_LOCALE[locale]) + n.slice(1) : null;
  } catch {
    return null;
  }
}

export default function TodayPage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 p-4 sm:p-6 lg:p-8">
      <Suspense fallback={null}>
        <Today />
      </Suspense>
    </main>
  );
}

async function Today() {
  await connection(); // her istekte güncel veri
  const profile = await getActiveProfile();
  // Profil yoksa ya da ana dili seçilmemiş eski bir profilse önce profil ekranı
  if (!profile) redirect("/profiles?new=1");
  if (!profile.nativeLanguage) redirect(`/profiles?edit=${profile.id}`);
  // İlk açılış: yapay zekâ modeli yoksa önce kurulum ekranı
  if (needsSetup()) redirect("/setup");
  const t = await getToday();
  // İlk açılışta seviye testi: yapılmadıysa ya da atlanmadıysa oraya git.
  if (!t.placementDone) redirect("/placement");
  const locale = await getLocale();
  const m = messagesFor(locale);
  const target = getTargetLanguage(profile.targetLanguage);
  const targetName = languageName(target.code, locale) ?? target.native;

  const now = new Date(t.date);
  const date = now.toLocaleDateString(INTL_LOCALE[locale], { weekday: "long", day: "numeric", month: "long" });
  const planned = t.blocks.filter((b) => b.planned);
  const optional = t.blocks.filter((b) => !b.planned);
  // Hatalar önce: dünün düzeltmesi, bugünkü çalışmadan önce hatırlanınca en çok işe yarar
  const nextKey = t.dueMistakes > 0 ? "mistakes" : t.next?.key;

  return (
    <>
      <header className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3">
        <div>
          <Logo className="mb-4 lg:hidden" markClassName="size-7" />
          <p className="text-muted-foreground text-sm first-letter:uppercase">{date}</p>
          <h1 className="text-[1.75rem] leading-tight font-bold sm:text-[2rem]">{m.today.greeting(now.getHours())}</h1>
        </div>
        <Link
          href="/profiles"
          title={m.profiles.switch}
          className="bg-card border-border hover:bg-accent inline-flex max-w-56 items-center gap-2 rounded-full border py-1 pr-3 pl-1.5 text-sm font-semibold transition-colors"
        >
          <span aria-hidden className="text-lg leading-none">
            {profile.avatar}
          </span>
          <span className="truncate">{profile.name || m.profiles.unnamed}</span>
          <LangBadge code={target.code} />
          {target.beta && <BetaBadge />}
        </Link>
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_19rem]">
        <div className="flex flex-col gap-8">
          {target.alphabetCourse && <AlphabetHomeCard profileId={profile.id} />}

          <section aria-labelledby="route" className="flex flex-col gap-3">
            <div className="flex items-baseline justify-between gap-3">
              <h2 id="route" className="text-lg font-bold">
                {m.today.plan}
              </h2>
              <p className="text-muted-foreground text-sm tabular-nums">
                {t.doneMinutes} / {m.common.minutes(t.plannedMinutes)}
              </p>
            </div>
            <ol>
              {t.dueMistakes > 0 && (
                <Stop line="var(--foreground)" next icon={<RotateCcw aria-hidden className="size-5" />}>
                  <StopCard
                    href="/mistakes"
                    title={m.today.mistakesTitle}
                    detail={m.today.mistakesDue(t.dueMistakes)}
                    cta={m.common.start.replace(/\s*→$/, "")}
                    next
                  />
                </Stop>
              )}
              {planned.map((b) => (
                <Stop
                  key={b.key}
                  line={b.color}
                  next={nextKey === b.key}
                  done={b.status === "done"}
                  icon={<BlockIcon block={b.key} className="size-5" />}
                >
                  <BlockStop block={b} next={nextKey === b.key} m={m} />
                </Stop>
              ))}
            </ol>
            {!t.next && t.dueMistakes === 0 && <p className="text-success font-semibold">{m.today.allDone}</p>}
          </section>

          {optional.length > 0 && (
            <section aria-labelledby="optional" className="flex flex-col gap-3">
              <div>
                <h2 id="optional" className="text-base font-bold">
                  {m.today.optional}
                </h2>
                <p className="text-muted-foreground text-sm">{m.today.optionalHint}</p>
              </div>
              <ul className="grid gap-2 sm:grid-cols-2">
                {optional.map((b) => (
                  <li key={b.key}>
                    <Link
                      href={b.href}
                      className="border-input hover:bg-card hover:border-foreground/40 flex h-full items-center gap-3 rounded-xl border border-dashed p-3 transition-colors"
                    >
                      <span style={{ color: b.color }}>
                        <BlockIcon block={b.key} className="size-5" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold">{m.blocks[b.key as keyof Messages["blocks"]]}</span>
                        <span className="text-muted-foreground line-clamp-2 text-xs">{b.detail}</span>
                      </span>
                      <span className="text-muted-foreground shrink-0 text-xs tabular-nums">
                        {b.status === "done" ? <Check aria-label={m.today.status.done} className="text-success size-4" /> : m.common.minutes(b.minutes)}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <aside className="flex flex-col gap-4">
          <Card>
            <CardContent className="flex flex-col gap-4">
              <Link href="/progress" className="group flex flex-col gap-3">
                <span className="flex items-baseline justify-between gap-2">
                  <span className="text-3xl font-bold tracking-tight">{t.level}</span>
                  {t.nextLevel && (
                    <span className="text-muted-foreground group-hover:text-foreground text-sm transition-colors">
                      {t.nextLevel} · {m.common.percent(t.levelProgress)}
                    </span>
                  )}
                </span>
                <LevelLine
                  level={t.level}
                  progress={t.levelProgress}
                  label={`${m.progress.yourLevel}: ${t.level}, ${m.common.percent(t.levelProgress)}`}
                />
              </Link>
              <div className="border-border flex items-center justify-between gap-2 border-t pt-4">
                <span className="flex shrink-0 items-center gap-2 font-semibold" title={m.today.longestStreak(t.streak.longest)}>
                  <Flame
                    aria-hidden
                    className={cn("size-5", t.streak.current > 0 ? "text-coral" : "text-muted-foreground")}
                    fill={t.streak.todayDone ? "currentColor" : "none"}
                  />
                  {m.today.streakDays(t.streak.current)}
                </span>
                <span className="text-muted-foreground text-right text-sm">
                  {t.remainingMinutes > 0 ? m.today.minutesLeft(t.remainingMinutes, false) : ""}
                </span>
              </div>
              <p className="text-muted-foreground flex items-center justify-between gap-2 text-sm">
                {m.today.goal(t.goal)}
                <Link href={`/profiles?edit=${profile.id}`} className="text-primary font-semibold hover:underline">
                  {m.today.changeGoal}
                </Link>
              </p>
            </CardContent>
          </Card>

          {target.beta && (
            <p className="text-muted-foreground px-1 text-xs leading-relaxed">
              <BetaBadge className="mr-1.5 align-middle" />
              {m.profiles.betaNote(targetName)}{" "}
              <a href={ISSUES_URL} target="_blank" rel="noreferrer" className="text-foreground font-semibold underline">
                {m.profiles.betaReport}
              </a>
            </p>
          )}

          <p className="text-muted-foreground flex flex-wrap gap-x-3 gap-y-1 px-1 text-xs">
            <Link href="/setup" className="underline">
              {getProvider() === "local" ? m.today.aiLocal : getProvider() === "openai" ? m.today.aiApi : m.today.aiClaude}
            </Link>
            <Link href="/placement" className="underline">
              {m.today.placementTest}
            </Link>
          </p>
        </aside>
      </div>
    </>
  );
}

/** Rotadaki bir durak: solda hattın rengi ve durak işareti, sağda içeriği. */
function Stop({
  line,
  icon,
  next,
  done,
  children,
}: {
  line: string;
  icon: React.ReactNode;
  next?: boolean;
  done?: boolean;
  children: React.ReactNode;
}) {
  return (
    <li className="route-stop py-1.5" style={{ "--line": line } as React.CSSProperties}>
      <span
        aria-hidden
        className={cn(
          "absolute top-3 left-0 z-10 flex size-10 items-center justify-center rounded-full border-4",
          done ? "text-card" : "bg-card",
        )}
        style={{ borderColor: "var(--line)", color: done ? undefined : "var(--line)", background: done ? "var(--line)" : undefined }}
      >
        {done ? <Check className="size-5" strokeWidth={3} /> : icon}
      </span>
      <div className={cn(next && "py-1.5")}>{children}</div>
    </li>
  );
}

function StopCard({
  href,
  title,
  detail,
  meta,
  pct,
  cta,
  next,
  color,
}: {
  href: string;
  title: string;
  detail: string;
  meta?: string;
  /** Başlanmış blokta ilerleme yüzdesi */
  pct?: number;
  cta: string;
  next?: boolean;
  color?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group flex items-center gap-4 rounded-2xl border transition-colors",
        next ? "bg-card border-foreground/80 border-2 p-4 sm:p-5" : "hover:bg-card hover:border-border border-transparent px-4 py-2.5",
      )}
    >
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline justify-between gap-3">
          <span className={cn("font-semibold", next ? "text-xl font-bold" : "text-base")}>{title}</span>
          {meta && <span className="text-muted-foreground shrink-0 text-sm tabular-nums">{meta}</span>}
        </span>
        <span className={cn("text-muted-foreground block text-sm", !next && "truncate")}>{detail}</span>
        {pct !== undefined && pct > 0 && pct < 100 && (
          <span className="bg-muted mt-2 block h-1.5 overflow-hidden rounded-full">
            <span className="block h-full rounded-full" style={{ width: `${pct}%`, background: color }} />
          </span>
        )}
        {next && (
          <span className={cn(buttonVariants({ size: "lg" }), "group-hover:bg-primary/90 mt-4 w-full sm:w-auto")}>
            {cta}
            <ArrowRight aria-hidden />
          </span>
        )}
      </span>
    </Link>
  );
}

function BlockStop({ block: b, next, m }: { block: TodayBlock; next: boolean; m: Messages }) {
  const done = b.status === "done";
  return (
    <StopCard
      href={b.href}
      title={m.blocks[b.key as keyof Messages["blocks"]]}
      detail={b.detail}
      meta={done ? undefined : `${b.minutesDone > 0 ? `${b.minutesDone}/` : ""}${m.common.minutes(b.minutes)}`}
      pct={done ? undefined : Math.min(100, Math.round((b.minutesDone / b.minutes) * 100))}
      color={b.color}
      cta={m.common.start.replace(/\s*→$/, "")}
      next={next}
    />
  );
}
