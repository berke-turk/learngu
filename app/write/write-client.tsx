"use client";

import { LoaderCircle } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useFillLang, useLocale, useT } from "@/components/i18n-provider";
import { HistoryList } from "@/components/history-list";
import { ErrorNote, PageHeader } from "@/components/page-header";
import { SpeakButton } from "@/components/speak-button";
import { TargetKeys, useTargetInput } from "@/components/target-keys";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { useSpeechSynthesis } from "@/hooks/use-speech-synthesis";
import { useStudyTimer } from "@/hooks/use-study-timer";
import { api } from "@/lib/api-client";
import { mistakeLabel } from "@/lib/mistake-types";
import { countWords } from "@/lib/sentences";
import { cn } from "@/lib/utils";
import type { WritingDTO, WritingStateDTO } from "@/lib/writing-types";

/** Taslak tarayıcıda durur: sekme kapanırsa yazı kaybolmasın. */
const draftKey = (task: string) => `write.draft.${task}`;

export function WriteClient() {
  const m = useT();
  const t = m.write;
  const [state, setState] = useState<WritingStateDTO | null>(null);
  const [task, setTask] = useState<string | null>(null);
  const [result, setResult] = useState<WritingDTO | null>(null);
  /** Aynı görevin önceki denemesi: yeniden yazınca karşılaştırmak için */
  const [previous, setPrevious] = useState<WritingDTO | null>(null);
  const [error, setError] = useState<string | null>(null);
  useStudyTimer("writing");

  useEffect(() => {
    api<WritingStateDTO>("/api/write")
      .then((s) => {
        setState(s);
        setTask(s.suggestedTask);
      })
      .catch((e: Error) => setError(e.message));
  }, []);

  function show(w: WritingDTO | null) {
    setResult(w);
    window.scrollTo({ top: 0 });
  }

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-5 p-4 sm:p-6 lg:p-8">
      <PageHeader title={t.title} intro={result ? undefined : t.intro} />
      {error && <ErrorNote>{error}</ErrorNote>}
      {!state && !error && <p className="text-muted-foreground">{m.common.loading}</p>}

      {state && task && !result && (
        <>
          <Editor
            key={task}
            task={task}
            state={state}
            onTask={(key) => {
              setPrevious(null);
              setTask(key);
            }}
            onDone={(w) => {
              setState({ ...state, recent: [w, ...state.recent].slice(0, 5) });
              show(w);
            }}
            onError={setError}
          />
          <HistoryList
            title={t.recent}
            items={state.recent.map((w) => ({
              id: w.id,
              date: w.date,
              title: t.tasks[w.task]?.title ?? w.task,
              detail: t.score(w.score),
            }))}
            onOpen={(id) => {
              setPrevious(null);
              show(state.recent.find((w) => w.id === id) ?? null);
            }}
            onDelete={async (id) => {
              try {
                await api(`/api/write/${id}`, { method: "DELETE" });
                setState({ ...state, recent: state.recent.filter((w) => w.id !== id) });
              } catch (e) {
                setError((e as Error).message);
              }
            }}
          />
        </>
      )}

      {result && (
        <Result
          writing={result}
          previous={previous}
          onError={setError}
          onRewrite={() => {
            setPrevious(result);
            setTask(result.task);
            show(null);
          }}
          onNew={() => {
            setPrevious(null);
            show(null);
          }}
        />
      )}
    </main>
  );
}

function Editor({
  task,
  state,
  onTask,
  onDone,
  onError,
}: {
  task: string;
  state: WritingStateDTO;
  onTask: (key: string) => void;
  onDone: (w: WritingDTO) => void;
  onError: (msg: string | null) => void;
}) {
  const t = useT().write;
  const L = useFillLang();
  const [text, setText] = useState(() => localStorage.getItem(draftKey(task)) ?? "");
  const [busy, setBusy] = useState(false);
  const ref = useRef<HTMLTextAreaElement>(null);
  const keys = useTargetInput();
  const words = countWords(text);
  const [min, max] = state.wordGoal;

  function change(v: string) {
    setText(v);
    localStorage.setItem(draftKey(task), v);
  }

  async function submit() {
    setBusy(true);
    onError(null);
    try {
      const w = await api<WritingDTO>("/api/write", { method: "POST", body: JSON.stringify({ task, text }) });
      localStorage.removeItem(draftKey(task));
      onDone(w);
    } catch (e) {
      onError((e as Error).message);
      setBusy(false);
    }
  }

  return (
    <Card>
      <CardContent className="flex flex-col gap-4">
        <div>
          <h2 className="text-xl font-bold">{t.tasks[task]?.title}</h2>
          <p className="mt-1 text-base">{t.tasks[task]?.about}</p>
        </div>
        <Textarea
          ref={ref}
          value={text}
          onChange={(e) => change(keys.transform(e.target.value))}
          placeholder={L(t.placeholder)}
          aria-label={t.tasks[task]?.title}
          disabled={busy}
          maxLength={3000}
          spellCheck={false}
          autoCorrect="off"
          className="min-h-48 text-lg leading-relaxed"
        />
        <TargetKeys inputRef={ref} input={keys} compact className="items-start" />
        <p className="text-muted-foreground flex justify-between gap-2 text-sm tabular-nums">
          <span>{t.goal(min, max)}</span>
          <span className={cn(words >= min && "text-success font-semibold")}>{t.words(words)}</span>
        </p>
        <Button size="lg" onClick={submit} disabled={busy || words < 5}>
          {busy && <LoaderCircle aria-hidden className="animate-spin" />}
          {busy ? t.checking : t.submit}
        </Button>
        {busy && <p className="text-muted-foreground text-center text-xs">{t.checkingHint}</p>}
        <label className="border-border flex flex-col gap-1 border-t pt-4 text-sm">
          <span className="text-muted-foreground">{t.another}</span>
          <select
            value={task}
            onChange={(e) => onTask(e.target.value)}
            disabled={busy}
            className="border-input bg-card h-10 rounded-lg border px-2 text-base"
          >
            {state.tasks.map((o) => (
              <option key={o.key} value={o.key}>
                {o.level} · {t.tasks[o.key]?.title ?? o.key}
              </option>
            ))}
          </select>
        </label>
      </CardContent>
    </Card>
  );
}

function Result({
  writing: w,
  previous,
  onRewrite,
  onNew,
  onError,
}: {
  writing: WritingDTO;
  previous: WritingDTO | null;
  onRewrite: () => void;
  onNew: () => void;
  onError: (msg: string | null) => void;
}) {
  const t = useT().write;
  const locale = useLocale();
  const tts = useSpeechSynthesis("af_heart");
  const [flagged, setFlagged] = useState<number[]>([]);
  const { sentences, review } = w.result;
  const perfect = sentences.every((s) => s.original === s.corrected);

  async function flag(id: number) {
    const on = !flagged.includes(id);
    setFlagged((f) => (on ? [...f, id] : f.filter((x) => x !== id)));
    try {
      await api(`/api/mistakes/${id}`, { method: "PATCH", body: JSON.stringify({ flaggedWrong: on }) });
    } catch (e) {
      onError((e as Error).message);
    }
  }

  return (
    <>
      <Card>
        <CardContent className="flex flex-col gap-3">
          <p className="text-2xl font-bold">
            {previous && previous.id !== w.id ? t.better(previous.score, w.score) : t.score(w.score)}
          </p>
          {perfect && <p className="text-success font-semibold">{t.allCorrect}</p>}
          {review && (
            <dl className="flex flex-col gap-2 text-base">
              {!review.taskDone && <p className="text-muted-foreground">{t.notDone}</p>}
              <div>
                <dt className="text-muted-foreground text-sm">{t.strength}</dt>
                <dd>{review.strengthTr}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground text-sm">{t.nextStep}</dt>
                <dd>{review.nextStepTr}</dd>
              </div>
            </dl>
          )}
        </CardContent>
      </Card>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-bold">{t.sentences}</h2>
        <ol className="flex flex-col gap-3">
          {sentences.map((s, i) => {
            const ok = s.original === s.corrected;
            return (
              <li key={i} className={cn("border-l-4 pl-3", ok ? "border-success" : "border-destructive")}>
                <p data-speak className={cn("text-lg leading-snug", !ok && "text-muted-foreground")}>
                  {s.original}
                </p>
                {!ok && (
                  <p className="flex items-start gap-1 text-lg leading-snug font-semibold">
                    <span data-speak>{s.corrected}</span>
                    <SpeakButton text={s.corrected} tts={tts} className="-my-0.5" />
                  </p>
                )}
                {s.errors.length > 0 && (
                  <ul className="mt-2 flex flex-col gap-2 text-sm">
                    {s.errors.map((e) => (
                      <li key={e.mistakeId} className={cn(flagged.includes(e.mistakeId) && "opacity-50")}>
                        <Badge variant="secondary" className="mr-2">
                          {mistakeLabel(e.type, locale)}
                        </Badge>
                        <span className="line-through">{e.original}</span> → <strong>{e.corrected}</strong>
                        <span className="text-muted-foreground block">{e.explanationTr}</span>
                        <button
                          type="button"
                          onClick={() => flag(e.mistakeId)}
                          className="text-muted-foreground hover:text-foreground text-xs underline"
                        >
                          {flagged.includes(e.mistakeId) ? t.unflag : t.flag}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
        </ol>
      </section>

      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap gap-2">
          {!perfect && (
            <Button size="lg" onClick={onRewrite}>
              {t.rewrite}
            </Button>
          )}
          <Button size="lg" variant={perfect ? "default" : "outline"} onClick={onNew}>
            {t.newTask}
          </Button>
        </div>
        {!perfect && <p className="text-muted-foreground text-sm">{t.rewriteHint}</p>}
      </div>

      {review?.naturalVersion && (
        // Önce kendin yeniden yaz: hazır metin kapalı gelir
        <details className="bg-card border-border rounded-2xl border p-4">
          <summary className="cursor-pointer font-semibold">{t.natural}</summary>
          <div className="mt-3 flex items-start gap-1">
            <p data-speak className="text-lg leading-relaxed whitespace-pre-line">
              {review.naturalVersion}
            </p>
            <SpeakButton text={review.naturalVersion} tts={tts} />
          </div>
        </details>
      )}
    </>
  );
}
