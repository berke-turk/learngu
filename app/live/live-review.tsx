"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { FeedbackBox } from "@/app/speak/speak-client";
import { useLocale, useT } from "@/components/i18n-provider";
import { ErrorNote, PageHeader } from "@/components/page-header";
import { SpeakButton } from "@/components/speak-button";
import { Button, buttonVariants } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useSpeechSynthesis } from "@/hooks/use-speech-synthesis";
import { api } from "@/lib/api-client";
import type { ChatMessage } from "@/lib/coach-types";
import { mistakeLabel } from "@/lib/mistake-types";
import type { LiveDTO } from "@/lib/live-types";

/** Konuşma bitince: düzeltmeler geldikçe dökümün altında görünür, sonunda kelimeler ve öneri. */
export function LiveReview({
  initial,
  seconds,
  title,
  voice,
  onBack,
  onAgain,
}: {
  initial: LiveDTO;
  seconds: number;
  title: string;
  voice?: string;
  onBack: () => void;
  onAgain: () => void;
}) {
  const t = useT().live;
  const locale = useLocale();
  const tts = useSpeechSynthesis(voice);
  const [live, setLive] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<{ index: number; text: string } | null>(null);
  const [run, setRun] = useState(0);
  const url = `/api/live/${live.id}`;
  const done = live.summary !== null && live.pending === 0;
  const users = live.messages.filter((m): m is Extract<ChatMessage, { role: "user" }> => m.role === "user");

  // Mesaj mesaj denetle. Düzenleme açıkken bekle: kullanıcı değiştirmek üzere olduğu cümleyi düzelttirmesin.
  const busy = useRef(false);
  const paused = editing !== null;
  useEffect(() => {
    if (done || paused || error || busy.current) return;
    let current = true;
    busy.current = true;
    api<LiveDTO>(`${url}/review`, { method: "POST", body: JSON.stringify({ seconds }) })
      .then((next) => current && setLive(next))
      .catch((e: Error) => current && setError(e.message))
      .finally(() => {
        busy.current = false;
        setRun((n) => n + 1);
      });
    return () => {
      current = false;
    };
  }, [done, paused, error, url, seconds, run]);

  const change = useCallback(
    async (index: number, text: string | null) => {
      setError(null);
      try {
        setLive(await api<LiveDTO>(url, { method: "PATCH", body: JSON.stringify({ index, text }) }));
        setEditing(null);
      } catch (e) {
        setError((e as Error).message);
      }
    },
    [url],
  );

  async function flag(mistakeId: number, flaggedWrong: boolean) {
    try {
      await api(`/api/mistakes/${mistakeId}`, { method: "PATCH", body: JSON.stringify({ flaggedWrong }) });
      setLive((l) => ({
        ...l,
        messages: l.messages.map((m) =>
          m.role === "user" && m.feedback
            ? { ...m, feedback: { ...m.feedback, corrections: m.feedback.corrections.map((c) => (c.mistakeId === mistakeId ? { ...c, flaggedWrong } : c)) } }
            : m,
        ),
      }));
    } catch (e) {
      setError((e as Error).message);
    }
  }

  const fixes = users.reduce((n, m) => n + (m.feedback?.corrections.filter((c) => !c.flaggedWrong).length ?? 0), 0);
  // Yeni bir cümle uydurmak yerine kendi cümlelerinin doğrusu: sesli tekrar için en faydalı malzeme
  const valid = users.map((m) => ({ better: m.feedback?.betterVersion ?? "", types: m.feedback?.corrections.filter((c) => !c.flaggedWrong).map((c) => c.type) ?? [] }));
  const practice = valid.filter((m) => m.types.length && m.better).map((m) => m.better).slice(0, 4);
  const counts = new Map<string, number>();
  for (const type of valid.flatMap((m) => m.types)) counts.set(type, (counts.get(type) ?? 0) + 1);
  const topType = [...counts].sort((a, b) => b[1] - a[1])[0];
  const words = users.reduce((n, m) => n + m.content.split(/\s+/).filter(Boolean).length, 0);
  const time = live.summary?.seconds ?? seconds;

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 p-4 sm:p-6" data-speak-voice={voice}>
      <PageHeader title={t.reviewTitle} intro={title} />

      <dl className="grid grid-cols-3 gap-3">
        {[
          [t.statTime, t.minutes(Math.max(1, Math.round(time / 60)))],
          [t.statWords, String(words)],
          [t.statFixes, done ? String(fixes) : `${fixes}…`],
        ].map(([label, value]) => (
          <div key={label} className="bg-card border-border rounded-2xl border p-3">
            <dt className="text-muted-foreground text-xs">{label}</dt>
            <dd className="text-xl font-bold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>

      {error && (
        <div className="flex flex-col items-start gap-2">
          <ErrorNote>{error}</ErrorNote>
          <Button variant="outline" onClick={() => setError(null)}>
            {t.retry}
          </Button>
        </div>
      )}
      {!done && !error && (
        <p className="text-muted-foreground text-sm" role="status">
          {live.pending ? t.checking(users.length - live.pending + 1, users.length) : t.summarizing}
        </p>
      )}

      {done && practice.length > 0 && (
        <section className="bg-accent text-accent-foreground flex flex-col gap-2 rounded-2xl p-4">
          <h2 className="font-bold">{t.practice}</h2>
          {topType && topType[1] > 1 && <p className="text-sm">{t.focus(mistakeLabel(topType[0], locale), topType[1])}</p>}
          <ul className="flex flex-col gap-1">
            {practice.map((s) => (
              <li key={s} className="flex items-start gap-1">
                <SpeakButton text={s} tts={tts} className="mt-0.5" />
                <span data-speak className="font-medium">
                  {s}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {live.summary && live.summary.newWords.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="text-base font-bold">{t.newWords}</h2>
          <ul className="bg-card border-border divide-border divide-y rounded-2xl border">
            {live.summary.newWords.map((w) => (
              <li key={w.word} className="flex items-center gap-2 px-4 py-2.5">
                <SpeakButton text={w.word} tts={tts} />
                <span className="min-w-0 flex-1">
                  <span data-speak className="font-semibold">
                    {w.word}
                  </span>{" "}
                  <span className="text-muted-foreground">— {w.meaningTr}</span>
                </span>
                {w.added && <span className="text-success text-xs font-semibold">{t.wordAdded}</span>}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="flex flex-col gap-3">
        <h2 className="text-base font-bold">{t.transcript}</h2>
        <p className="text-muted-foreground -mt-2 text-sm">{t.transcriptNote}</p>
        {live.messages.map((m, i) =>
          m.role === "assistant" ? (
            <div key={i} className="flex max-w-[85%] items-start gap-1 self-start">
              <p data-speak className="bg-card border-border rounded-2xl rounded-bl-md border px-4 py-2.5">
                {m.content}
              </p>
              <SpeakButton text={m.content} tts={tts} className="mt-1.5" />
            </div>
          ) : editing?.index === i ? (
            <form
              key={i}
              className="flex w-full max-w-[85%] flex-col gap-2 self-end"
              onSubmit={(e) => {
                e.preventDefault();
                if (editing.text.trim()) void change(i, editing.text);
              }}
            >
              <Textarea autoFocus aria-label={t.whatISaid} value={editing.text} onChange={(e) => setEditing({ index: i, text: e.target.value })} rows={2} />
              <div className="flex flex-wrap justify-end gap-2">
                <Button type="button" variant="ghost" size="sm" onClick={() => setEditing(null)}>
                  {t.cancel}
                </Button>
                <Button type="button" variant="outline" size="sm" onClick={() => change(i, null)}>
                  {t.discard}
                </Button>
                <Button type="submit" size="sm" disabled={!editing.text.trim()}>
                  {t.saveFix}
                </Button>
              </div>
            </form>
          ) : (
            <div key={i} className="flex w-full flex-col items-end gap-1">
              <p data-speak className="bg-primary text-primary-foreground max-w-[85%] rounded-2xl rounded-br-md px-4 py-2.5">
                {m.content}
              </p>
              <button
                type="button"
                onClick={() => setEditing({ index: i, text: m.content })}
                className="text-muted-foreground hover:text-foreground text-xs underline underline-offset-2"
              >
                {t.notSaid}
              </button>
              {m.feedback && <FeedbackBox said={m.content} feedback={m.feedback} onFlag={flag} tts={tts} />}
            </div>
          ),
        )}
      </section>

      <div className="flex flex-wrap gap-2">
        <Button size="lg" onClick={onAgain}>
          {t.again}
        </Button>
        {done && fixes > 0 && (
          <Link href="/mistakes" className={buttonVariants({ variant: "outline", size: "lg" })}>
            {t.toMistakes}
          </Link>
        )}
        <Button size="lg" variant="ghost" onClick={onBack}>
          {t.back}
        </Button>
      </div>
    </main>
  );
}
