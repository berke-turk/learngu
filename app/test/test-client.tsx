"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useFillLang, useIntlLocale, useT } from "@/components/i18n-provider";
import { LevelLine } from "@/components/level-line";
import { ErrorNote, PageHeader } from "@/components/page-header";
import { TargetKeys, useTargetInput } from "@/components/target-keys";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { useStudyTimer } from "@/hooks/use-study-timer";
import { api } from "@/lib/api-client";
import { cn } from "@/lib/utils";
import type { TestQuestionDTO, WeeklyResultDTO, WeeklyTestDTO, WeeklyTestStateDTO } from "@/lib/weekly-test-types";

/** Haftalık sınav: kendi kelimelerin, hataların ve derslerinden; sonuç seviyeyi oynatır. */
export function TestClient() {
  const m = useT();
  const t = m.test;
  const intl = useIntlLocale();
  const [state, setState] = useState<WeeklyTestStateDTO | null>(null);
  const [test, setTest] = useState<WeeklyTestDTO | null>(null);
  const [answers, setAnswers] = useState<string[]>([]);
  const [result, setResult] = useState<WeeklyResultDTO | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  useStudyTimer("test");

  useEffect(() => {
    api<WeeklyTestStateDTO>("/api/test")
      .then(setState)
      .catch((e: Error) => setError(e.message));
  }, []);

  async function start() {
    setBusy(true);
    setError(null);
    try {
      setTest(await api<WeeklyTestDTO>("/api/test", { method: "POST" }));
      setAnswers([]);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function answer(value: string) {
    if (!test || busy) return;
    const all = [...answers, value];
    if (all.length < test.questions.length) return setAnswers(all);
    setBusy(true);
    setError(null);
    try {
      setResult(await api<WeeklyResultDTO>(`/api/test/${test.id}`, { method: "POST", body: JSON.stringify({ answers: all }) }));
      window.scrollTo({ top: 0 });
    } catch (e) {
      setError((e as Error).message); // son cevap kaydedilmedi: soru ekranda kalır, yeniden gönderilebilir
    } finally {
      setBusy(false);
    }
  }

  const total = test?.questions.length ?? 0;
  const q = test && !result ? test.questions[answers.length] : null;

  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-5 p-4 sm:p-6 lg:p-8">
      <PageHeader
        title={t.title}
        intro={test ? undefined : t.intro}
        aside={q && <span className="text-muted-foreground text-sm tabular-nums">{t.question(answers.length + 1, total)}</span>}
      />
      {error && <ErrorNote>{error}</ErrorNote>}
      {!state && !error && <p className="text-muted-foreground">{m.common.loading}</p>}

      {state && !test && (
        <>
          <Card>
            <CardContent className="flex flex-col items-start gap-4 text-base">
              {state.ready ? (
                <>
                  <p>
                    {state.counts || !state.nextCountedAt
                      ? t.levelRule
                      : t.practice(new Date(state.nextCountedAt).toLocaleDateString(intl, { day: "numeric", month: "long" }))}
                  </p>
                  <Button size="lg" onClick={start} disabled={busy}>
                    {t.start}
                  </Button>
                </>
              ) : (
                <>
                  <p>{t.notReady(state.available, state.minimum)}</p>
                  <Link href="/" className={buttonVariants({ size: "lg" })}>
                    {t.home}
                  </Link>
                </>
              )}
            </CardContent>
          </Card>
          {state.history.length > 0 && (
            <section className="flex flex-col gap-2">
              <h2 className="text-base font-bold">{t.history}</h2>
              <ul className="bg-card border-border divide-border divide-y rounded-2xl border">
                {state.history.map((h) => (
                  <li key={h.id} className="flex items-center justify-between gap-3 px-4 py-3">
                    <span>{new Date(`${h.date}T00:00`).toLocaleDateString(intl, { day: "numeric", month: "long" })}</span>
                    <span className="text-muted-foreground text-sm">
                      {h.levelBefore === h.levelAfter ? h.levelAfter : `${h.levelBefore} → ${h.levelAfter}`}
                    </span>
                    <span className="font-semibold tabular-nums">{t.result(h.score)}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}

      {q && (
        <>
          <div
            role="progressbar"
            aria-valuenow={answers.length}
            aria-valuemin={0}
            aria-valuemax={total}
            aria-label={t.title}
            className="bg-muted h-1.5 overflow-hidden rounded-full"
          >
            <div className="bg-primary h-full transition-[width]" style={{ width: `${(answers.length / total) * 100}%` }} />
          </div>
          <Question key={answers.length} q={q} last={answers.length === total - 1} busy={busy} onAnswer={answer} />
        </>
      )}

      {result && <Result result={result} />}
    </main>
  );
}

function Question({ q, last, busy, onAnswer }: { q: TestQuestionDTO; last: boolean; busy: boolean; onAnswer: (v: string) => void }) {
  const t = useT().test;
  const L = useFillLang();
  const [value, setValue] = useState("");
  const ref = useRef<HTMLTextAreaElement>(null);
  const keys = useTargetInput();
  useEffect(() => ref.current?.focus(), []);
  const next = busy ? t.checking : last ? t.finish : t.next;

  return (
    <Card>
      <CardContent className="flex flex-col gap-4">
        <p className="text-muted-foreground text-sm">{L(t.kinds[q.kind])}</p>
        <p data-speak={q.kind === "word" ? undefined : true} className="text-2xl leading-snug font-semibold">
          {q.emoji && <span className="mr-2">{q.emoji}</span>}
          {q.prompt.replace(/_{2,}/g, "＿＿＿")}
        </p>
        {q.kind === "choice" ? (
          <div className="grid gap-2">
            {q.options.map((o) => (
              <Button key={o} variant="outline" size="lg" className="justify-start text-base" disabled={busy} onClick={() => onAnswer(o)}>
                {o}
              </Button>
            ))}
          </div>
        ) : (
          <form
            className="flex flex-col gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              if (value.trim()) onAnswer(value);
            }}
          >
            <Textarea
              ref={ref}
              value={value}
              onChange={(e) => setValue(keys.transform(e.target.value))}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  if (value.trim()) onAnswer(value);
                }
              }}
              aria-label={L(t.kinds[q.kind])}
              rows={q.kind === "mistake" ? 2 : 1}
              autoCapitalize="off"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              className="min-h-11 text-lg"
            />
            <TargetKeys inputRef={ref} input={keys} compact className="items-start" />
            <Button type="submit" size="lg" disabled={busy || !value.trim()}>
              {next}
            </Button>
          </form>
        )}
        <Button variant="ghost" disabled={busy} onClick={() => onAnswer("")}>
          {t.skip}
        </Button>
      </CardContent>
    </Card>
  );
}

function Result({ result: r }: { result: WeeklyResultDTO }) {
  const m = useT();
  const t = m.test;
  const missed = r.review.filter((x) => x.points < 1);
  return (
    <>
      <Card>
        <CardContent className="flex flex-col gap-4">
          <p className="text-5xl font-bold tracking-tight">{t.result(r.score)}</p>
          {r.leveledUp && <p className="text-success text-xl font-bold">{t.levelUp(r.levelAfter)}</p>}
          <LevelLine level={r.levelAfter} progress={r.progress} label={t.progress(r.levelAfter, r.progress)} />
          <p className="text-muted-foreground">{t.progress(r.levelAfter, r.progress)}</p>
          <Link href="/" className={cn(buttonVariants({ size: "lg" }), "self-start")}>
            {t.home}
          </Link>
        </CardContent>
      </Card>
      {missed.length === 0 ? (
        <p className="text-success font-semibold">{t.perfect}</p>
      ) : (
        <section className="flex flex-col gap-3">
          <div>
            <h2 className="text-lg font-bold">{t.missed}</h2>
            <p className="text-muted-foreground text-sm">{t.missedHint}</p>
          </div>
          <ul className="flex flex-col gap-3">
            {missed.map((x, i) => (
              <li key={i} className={cn("border-l-4 pl-3", x.points > 0 ? "border-coral" : "border-destructive")}>
                <p className="text-muted-foreground">{x.prompt}</p>
                <p className="text-lg font-semibold">
                  <span className="sr-only">{t.answer}</span>
                  <span data-speak>{x.answer}</span>
                </p>
                {x.given && (
                  <p className="text-muted-foreground text-sm">
                    {t.yours}
                    <span className={cn(x.points === 0 && "line-through")}>{x.given}</span>
                  </p>
                )}
                {x.points > 0 && <p className="text-sm">{t.half}</p>}
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
