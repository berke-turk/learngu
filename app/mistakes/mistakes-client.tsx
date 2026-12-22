"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useT } from "@/components/i18n-provider";
import { ErrorNote, PageHeader } from "@/components/page-header";
import { SpeakButton } from "@/components/speak-button";
import { TargetKeys, useTargetInput } from "@/components/target-keys";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { useSpeechSynthesis } from "@/hooks/use-speech-synthesis";
import { useStudyTimer } from "@/hooks/use-study-timer";
import { api } from "@/lib/api-client";
import { MASTERED_STAGE } from "@/lib/mistake-review-rules";
import type { MistakeAnswerDTO, MistakeReviewDTO, MistakeReviewItem } from "@/lib/mistake-review-types";
import { cn } from "@/lib/utils";

/** "Hatalarını düzelt": kendi hatalarını ezberden düzelt; aralıklı olarak geri gelirler. */
export function MistakesClient() {
  const m = useT();
  const t = m.mistakes;
  const [data, setData] = useState<MistakeReviewDTO | null>(null);
  const [index, setIndex] = useState(0);
  const [right, setRight] = useState(0);
  const [error, setError] = useState<string | null>(null);
  useStudyTimer("vocab");

  function load() {
    api<MistakeReviewDTO>("/api/mistakes/review")
      .then((d) => {
        setData(d);
        setIndex(0);
        setRight(0);
      })
      .catch((e: Error) => setError(e.message));
  }
  useEffect(load, []);

  const total = data?.items.length ?? 0;
  const item = data?.items[index];
  const waiting = (data?.dueCount ?? 0) - total;

  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-5 p-4 sm:p-6 lg:p-8">
      <PageHeader
        title={t.title}
        intro={t.intro}
        aside={item && <span className="text-muted-foreground text-sm tabular-nums">{t.count(index + 1, total)}</span>}
      />
      {error && <ErrorNote>{error}</ErrorNote>}
      {!data && !error && <p className="text-muted-foreground">{m.common.loading}</p>}

      {item && (
        <ReviewCard
          key={item.id}
          item={item}
          onError={setError}
          onNext={(ok) => {
            if (ok) setRight((n) => n + 1);
            setIndex((i) => i + 1);
          }}
        />
      )}

      {data && !item && (
        <Card>
          <CardContent className="flex flex-col items-start gap-3">
            <h2 className="text-xl font-bold">{total ? t.doneTitle : t.emptyTitle}</h2>
            <p className="text-muted-foreground text-base">{total ? t.done(right, total) : t.empty}</p>
            <div className="flex flex-wrap gap-2">
              <Link href="/" className={buttonVariants()}>
                {t.home}
              </Link>
              {total > 0 && waiting > 0 && (
                <Button variant="outline" onClick={load}>
                  {t.more(waiting)}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </main>
  );
}

function ReviewCard({
  item,
  onNext,
  onError,
}: {
  item: MistakeReviewItem;
  onNext: (correct: boolean) => void;
  onError: (msg: string | null) => void;
}) {
  const t = useT().mistakes;
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<MistakeAnswerDTO | null>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const keys = useTargetInput();
  const tts = useSpeechSynthesis("af_heart");

  useEffect(() => inputRef.current?.focus(), []);
  useEffect(() => {
    if (result) nextRef.current?.focus();
  }, [result]);

  async function send(answer: string, accept = false) {
    if (busy) return;
    setBusy(true);
    onError(null);
    try {
      setResult(
        await api<MistakeAnswerDTO>(`/api/mistakes/review/${item.id}`, {
          method: "POST",
          body: JSON.stringify({ answer, accept }),
        }),
      );
    } catch (e) {
      onError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  /** Düzeltmenin kendisi yanlış: bir daha sorulmaz ve zayıf konu puanına sayılmaz. */
  async function flag() {
    setBusy(true);
    onError(null);
    try {
      await api(`/api/mistakes/${item.id}`, { method: "PATCH", body: JSON.stringify({ flaggedWrong: true }) });
      onNext(true);
    } catch (e) {
      onError((e as Error).message);
      setBusy(false);
    }
  }

  return (
    <Card>
      <CardContent className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <Badge variant="secondary">{item.typeLabel}</Badge>
          <span className="text-muted-foreground text-xs">{t.stage(item.stage + 1, MASTERED_STAGE)}</span>
        </div>
        <div>
          <p className="text-muted-foreground text-sm">{t.youWrote}</p>
          <p data-speak className="text-xl leading-snug font-medium">
            {item.original}
          </p>
        </div>

        {!result ? (
          <form
            className="flex flex-col gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              if (value.trim()) void send(value);
            }}
          >
            <Textarea
              ref={inputRef}
              value={value}
              onChange={(e) => setValue(keys.transform(e.target.value))}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  if (value.trim()) void send(value);
                }
              }}
              placeholder={t.placeholder}
              aria-label={t.placeholder}
              rows={2}
              autoCapitalize="off"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              className="text-lg"
            />
            <TargetKeys inputRef={inputRef} input={keys} compact className="items-start" />
            <div className="flex gap-2">
              <Button type="submit" size="lg" className="flex-1" disabled={busy || !value.trim()}>
                {t.check}
              </Button>
              <Button type="button" size="lg" variant="outline" disabled={busy} onClick={() => send("")}>
                {t.dontKnow}
              </Button>
            </div>
          </form>
        ) : (
          <div className="flex flex-col gap-4">
            <div
              role="status"
              className={cn("border-l-4 pl-3", result.correct ? "border-success" : "border-destructive")}
            >
              <p className={cn("font-semibold", result.correct ? "text-success" : "text-destructive")}>
                {result.correct ? t.right : t.wrong}
              </p>
              <p className="flex items-center gap-1 text-xl leading-snug font-medium">
                <span data-speak>{result.corrected}</span>
                <SpeakButton text={result.corrected} tts={tts} />
              </p>
              <p className="text-muted-foreground mt-1">{result.explanationTr}</p>
              {result.mastered && <p className="text-success mt-1 font-medium">{t.mastered}</p>}
            </div>
            <div className="flex flex-wrap gap-2">
              <Button ref={nextRef} size="lg" className="flex-1" disabled={busy} onClick={() => onNext(result.correct)}>
                {t.next}
              </Button>
              {!result.correct && value.trim() && (
                <Button size="lg" variant="outline" disabled={busy} onClick={() => send(value, true)}>
                  {t.accept}
                </Button>
              )}
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={flag}
              className="text-muted-foreground hover:text-foreground self-start text-sm underline"
            >
              {t.flag}
            </button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
