"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, ChevronUp, Trash2 } from "lucide-react";
import { TargetKeys, useTargetInput } from "@/components/target-keys";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useFillLang, useIntlLocale, useT } from "@/components/i18n-provider";
import { useSpeechSynthesis } from "@/hooks/use-speech-synthesis";
import { useStudyTimer } from "@/hooks/use-study-timer";
import { api } from "@/lib/api-client";
import type { AnswerResult, CompletedLessonDTO, ExerciseDTO, LessonDTO, LessonStateDTO } from "@/lib/lesson-types";
import { cn } from "@/lib/utils";

type Tts = ReturnType<typeof useSpeechSynthesis>;

export function LessonClient() {
  const m = useT();
  const intl = useIntlLocale();
  const [state, setState] = useState<LessonStateDTO | null>(null);
  const [lesson, setLesson] = useState<LessonDTO | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  // Ders bittikten sonra "başka bir ders" seçicisini göstermek için
  const [choosing, setChoosing] = useState(false);
  const tts = useSpeechSynthesis("af_heart");
  useStudyTimer("lesson");

  async function refreshState() {
    const s = await api<LessonStateDTO>("/api/lesson");
    setState(s);
    return s;
  }

  useEffect(() => {
    refreshState()
      .then((s) => setLesson(s.lesson))
      .catch((e: Error) => setError(e.message));
  }, []);

  async function create(topic: string) {
    setCreating(true);
    setError(null);
    try {
      const l = await api<LessonDTO>("/api/lesson", {
        method: "POST",
        body: JSON.stringify({ topic }),
      });
      setLesson(l);
      setChoosing(false);
      void refreshState().catch(() => {});
      window.scrollTo({ top: 0 });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setCreating(false);
    }
  }

  async function openCompleted(id: number) {
    setError(null);
    try {
      const l = await api<LessonDTO>(`/api/lesson/${id}`);
      setLesson(l);
      setChoosing(false);
      window.scrollTo({ top: 0 });
    } catch (e) {
      setError((e as Error).message);
    }
  }

  async function removeLesson(id: number) {
    setError(null);
    try {
      await api(`/api/lesson/${id}`, { method: "DELETE" });
      if (lesson?.id === id) setLesson(null);
      setState((prev) =>
        prev
          ? {
              ...prev,
              lesson: prev.lesson?.id === id ? null : prev.lesson,
              completedLessons: prev.completedLessons.filter((c) => c.id !== id),
            }
          : prev,
      );
    } catch (e) {
      setError((e as Error).message);
    }
  }

  const showChooser = state && (!lesson || choosing);

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-4 p-4 sm:p-6">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-3xl font-extrabold">{m.lesson.title}</h1>
        {lesson && !choosing && <Progress lesson={lesson} />}
      </div>

      {error && (
        <div className="border-destructive/50 bg-destructive/10 text-destructive rounded-md border px-3 py-2 text-sm">
          {error}
        </div>
      )}

      {!state && !error && <p className="text-muted-foreground">{m.common.loading}</p>}

      {lesson && !choosing && (
        <LessonView
          key={lesson.id}
          lesson={lesson}
          tts={tts}
          // Aynı anda gönderilen cevapların yanıtları birbirini silmesin
          onChange={(l) => {
            setLesson((prev) => (prev?.id === l.id ? { ...l, answers: { ...prev.answers, ...l.answers } } : l));
            if (l.score !== null) void refreshState().catch(() => {});
          }}
          onError={setError}
          onAnother={() => setChoosing(true)}
        />
      )}

      {showChooser && (
        <>
          <TopicChooser
            state={state}
            creating={creating}
            onCreate={create}
            onCancel={lesson ? () => setChoosing(false) : undefined}
          />
          {state.completedLessons.length > 0 && (
            <CompletedLessonsList
              items={state.completedLessons}
              intl={intl}
              onOpen={openCompleted}
              onDelete={removeLesson}
            />
          )}
        </>
      )}
    </main>
  );
}

function Progress({ lesson }: { lesson: LessonDTO }) {
  const answered = Object.keys(lesson.answers).length;
  const correct = Object.values(lesson.answers).filter((a) => a.correct).length;
  return (
    <span className="text-muted-foreground text-sm">
      {answered}/{lesson.exercises.length} · ✓ {correct}
    </span>
  );
}

function TopicChooser({
  state,
  creating,
  onCreate,
  onCancel,
}: {
  state: LessonStateDTO;
  creating: boolean;
  onCreate: (topic: string) => void;
  onCancel?: () => void;
}) {
  const t = useT().lesson;
  const common = useT().common;
  const [topic, setTopic] = useState(state.suggestedTopic);
  const selected = state.topics.find((t) => t.type === topic);
  const isSuggested = topic === state.suggestedTopic;
  const reason = isSuggested
    ? selected && selected.score > 0
      ? t.reasonWeak
      : t.reasonCurriculum
    : selected && selected.score > 0
      ? t.ownChoiceScore(selected.score)
      : t.ownChoice;

  return (
    <Card>
      <CardHeader>
        <CardTitle>{onCancel ? t.another : t.todays}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <div>
          <p className="text-lg font-medium">{selected?.label ?? topic}</p>
          <p className="text-muted-foreground text-sm">{reason}</p>
        </div>
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-muted-foreground">{t.topic}</span>
          <select
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            disabled={creating}
            className="border-input bg-background h-9 rounded-md border px-2"
          >
            {state.topics.map((o) => (
              <option key={o.type} value={o.type}>
                {o.label}
                {o.score > 0 ? t.weaknessScore(o.score) : ""}
                {o.type === state.suggestedTopic ? t.suggested : ""}
              </option>
            ))}
          </select>
        </label>
        <div className="flex gap-2">
          <Button className="flex-1" onClick={() => onCreate(topic)} disabled={creating}>
            {creating ? t.preparing : t.prepare}
          </Button>
          {onCancel && (
            <Button variant="outline" onClick={onCancel} disabled={creating}>
              {common.cancel}
            </Button>
          )}
        </div>
        {creating && <p className="text-muted-foreground text-xs">{t.preparingHint}</p>}
      </CardContent>
    </Card>
  );
}

function LessonView({
  lesson,
  tts,
  onChange,
  onError,
  onAnother,
}: {
  lesson: LessonDTO;
  tts: Tts;
  onChange: (l: LessonDTO) => void;
  onError: (msg: string | null) => void;
  onAnother: () => void;
}) {
  const t = useT().lesson;
  const started = Object.keys(lesson.answers).length > 0 || lesson.score !== null;
  const [topicOpen, setTopicOpen] = useState(!started);
  return (
    <>
      <Card>
        <CardHeader className="gap-2">
          <div className="flex items-start justify-between gap-2">
            <div className="flex min-w-0 flex-col gap-1.5">
              <Badge variant="secondary" className="w-fit">
                {lesson.topicLabel}
              </Badge>
              <CardTitle className="text-xl">{lesson.titleTr}</CardTitle>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              aria-expanded={topicOpen}
              onClick={() => setTopicOpen((v) => !v)}
              className="text-muted-foreground shrink-0 gap-1"
            >
              <span>{topicOpen ? t.hideTopic : t.showTopic}</span>
              {topicOpen ? <ChevronUp className="size-4" aria-hidden /> : <ChevronDown className="size-4" aria-hidden />}
            </Button>
          </div>
        </CardHeader>
        {topicOpen && (
          <CardContent className="flex flex-col gap-4">
            <Explanation text={lesson.explanationTr} />
            <div className="flex flex-col gap-2">
              <h2 className="font-medium">{t.examples}</h2>
              <ul className="flex flex-col gap-2">
                {lesson.examples.map((ex, i) => (
                  <li key={i} className="bg-muted/50 rounded-md px-3 py-2">
                    <div className="flex items-start justify-between gap-2">
                      <span data-speak>{ex.en}</span>
                      <SpeakIcon text={ex.en} tts={tts} />
                    </div>
                    <div className="text-muted-foreground text-sm">{ex.tr}</div>
                  </li>
                ))}
              </ul>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setTopicOpen(false)}
              className="text-muted-foreground mx-auto w-fit gap-1"
            >
              <span>{t.hideTopic}</span>
              <ChevronUp className="size-4" aria-hidden />
            </Button>
          </CardContent>
        )}
      </Card>

      <h2 className="mt-2 text-lg font-semibold">{t.exercises}</h2>
      {lesson.exercises.map((ex, i) => (
        <ExerciseCard
          key={`${lesson.id}-${i}`}
          lessonId={lesson.id}
          index={i}
          exercise={ex}
          result={lesson.answers[i]}
          flagged={lesson.flags.includes(i)}
          onChange={onChange}
          onError={onError}
        />
      ))}

      {lesson.score !== null && <ResultCard lesson={lesson} onAnother={onAnother} />}
    </>
  );
}

function CompletedLessonsList({
  items,
  intl,
  onOpen,
  onDelete,
}: {
  items: CompletedLessonDTO[];
  intl: string;
  onOpen: (id: number) => void;
  onDelete: (id: number) => void;
}) {
  const t = useT().lesson;
  return (
    <section className="flex flex-col gap-2.5">
      <div className="flex items-center gap-2">
        <h2 className="text-base font-bold">{t.completedLessons}</h2>
        <span className="text-muted-foreground text-xs">{items.length}</span>
      </div>
      <div className="flex flex-col gap-2">
        {items.map((item) => (
          <div
            key={item.id}
            className="bg-card flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5"
          >
            <button
              type="button"
              onClick={() => onOpen(item.id)}
              className="min-w-0 flex-1 text-left transition-opacity hover:opacity-80"
            >
              <span className="block truncate text-sm font-semibold">{item.titleTr}</span>
              <span className="text-muted-foreground block text-xs">
                {item.topicLabel} · {item.score}/{item.total} · {new Date(item.date).toLocaleDateString(intl)}
              </span>
            </button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => onDelete(item.id)}
              aria-label={t.deleteLesson}
              title={t.deleteLesson}
              className="text-muted-foreground hover:text-destructive size-8 shrink-0"
            >
              <Trash2 className="size-4" aria-hidden />
            </Button>
          </div>
        ))}
      </div>
    </section>
  );
}

/** Kısa paragraflar ve "- " ile başlayan satırlar için basit gösterim. */
function Explanation({ text }: { text: string }) {
  const blocks: { list: boolean; lines: string[] }[] = [];
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (!line) continue;
    const isItem = /^[-•*]\s+/.test(line);
    const last = blocks.at(-1);
    const content = line.replace(/^[-•*]\s+/, "");
    if (last && last.list === isItem && isItem) last.lines.push(content);
    else blocks.push({ list: isItem, lines: [content] });
  }
  return (
    <div className="flex flex-col gap-2 leading-relaxed">
      {blocks.map((b, i) =>
        b.list ? (
          <ul key={i} className="list-disc pl-5">
            {b.lines.map((l, j) => (
              <li key={j}>{l}</li>
            ))}
          </ul>
        ) : (
          <p key={i}>{b.lines[0]}</p>
        ),
      )}
    </div>
  );
}

/** "___" kısmını vurgulayarak göster. */
function Prompt({ text }: { text: string }) {
  const parts = text.split(/(_{2,})/);
  return (
    <p data-speak className="text-lg">
      {parts.map((p, i) =>
        /^_{2,}$/.test(p) ? (
          <span key={i} className="text-primary mx-1 inline-block min-w-12 border-b-2 border-current text-center">
            &nbsp;
          </span>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </p>
  );
}

function ExerciseCard({
  lessonId,
  index,
  exercise,
  result,
  flagged,
  onChange,
  onError,
}: {
  lessonId: number;
  index: number;
  exercise: ExerciseDTO;
  result?: AnswerResult;
  flagged: boolean;
  onChange: (l: LessonDTO) => void;
  onError: (msg: string | null) => void;
}) {
  const m = useT();
  const t = m.lesson;
  const L = useFillLang();
  const [value, setValue] = useState("");
  const valueRef = useRef<HTMLInputElement>(null);
  const keys = useTargetInput();
  const [busy, setBusy] = useState(false);

  async function submit(answer: string) {
    if (busy || result) return;
    setBusy(true);
    onError(null);
    try {
      onChange(
        await api<LessonDTO>(`/api/lesson/${lessonId}/answer`, {
          method: "POST",
          body: JSON.stringify({ index, answer }),
        }),
      );
    } catch (e) {
      onError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  /** "Bu soru hatalı": dersi üreten modele kötü örnek etiketi; bu sorudaki hata zayıf konuya sayılmaz. */
  async function toggleFlag() {
    onError(null);
    try {
      onChange(
        await api<LessonDTO>(`/api/lesson/${lessonId}/flag`, {
          method: "POST",
          body: JSON.stringify({ index, flagged: !flagged }),
        }),
      );
    } catch (e) {
      onError((e as Error).message);
    }
  }

  return (
    <Card
      className={cn(
        result && (result.correct ? "border-green-400 dark:border-green-700" : "border-red-400 dark:border-red-700"),
      )}
    >
      <CardContent className="flex flex-col gap-3">
        <div className="text-muted-foreground flex items-center justify-between text-xs">
          <span>
            {index + 1}. {L(t.kinds[exercise.kind])}
          </span>
          {result && <span className="text-base">{result.correct ? "✅" : "❌"}</span>}
        </div>

        <Prompt text={exercise.prompt} />

        {exercise.kind === "multiple_choice" ? (
          <div className="grid gap-2 sm:grid-cols-3">
            {exercise.options.map((o) => {
              const picked = result?.given === o;
              const right = result && o === result.answer;
              return (
                <button
                  key={o}
                  type="button"
                  disabled={busy || Boolean(result)}
                  onClick={() => submit(o)}
                  className={cn(
                    "rounded-lg border-2 px-3 py-2 text-left transition-colors",
                    !result && "hover:bg-muted",
                    right && "border-green-400 bg-green-50 dark:bg-green-950",
                    picked && !result?.correct && "border-red-400 bg-red-50 dark:bg-red-950",
                  )}
                >
                  {o}
                </button>
              );
            })}
          </div>
        ) : result ? (
          <p>
            <span className="text-muted-foreground text-sm">{m.common.yourAnswer}</span>
            {result.given || "—"}
          </p>
        ) : (
          <form
            className="flex flex-col gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (value.trim()) submit(value);
            }}
          >
            <div className="flex gap-2">
              <Input
                ref={valueRef}
                value={value}
                onChange={(e) => setValue(keys.transform(e.target.value))}
                placeholder={exercise.kind === "translate" ? L(t.typeSentence) : t.typeGap}
                disabled={busy}
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
              />
              <Button type="submit" disabled={busy || !value.trim()}>
                {busy ? "…" : t.check}
              </Button>
            </div>
            <TargetKeys inputRef={valueRef} input={keys} compact />
          </form>
        )}

        {busy && <p className="text-muted-foreground text-xs">{t.checking}</p>}

        {result && (
          <div className="bg-muted/50 flex flex-col gap-1 rounded-md px-3 py-2 text-sm">
            {!result.correct && (
              <p>
                <span className="text-muted-foreground">{t.correctAnswer}</span>
                <span data-speak className="font-medium">
                  {result.answer}
                </span>
              </p>
            )}
            {result.corrected && (
              <p>
                <span className="text-muted-foreground">{t.corrected}</span>
                <span data-speak className="font-medium">
                  {result.corrected}
                </span>
              </p>
            )}
            {result.feedbackTr && <p>{result.feedbackTr}</p>}
            <p className={cn(result.feedbackTr && "text-muted-foreground")}>{result.explanationTr}</p>
            <button
              type="button"
              onClick={toggleFlag}
              className="text-muted-foreground hover:text-foreground self-end text-xs underline"
            >
              {flagged ? m.common.flagged : m.common.flagQuestion}
            </button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function ResultCard({ lesson, onAnother }: { lesson: LessonDTO; onAnother: () => void }) {
  const t = useT().lesson;
  const total = lesson.exercises.length;
  const score = lesson.score ?? 0;
  const wrong = total - score;
  const message = score >= 9 ? t.great : score >= 7 ? t.good : t.more;
  return (
    <Card className="border-primary/40">
      <CardContent className="flex flex-col gap-3 text-center">
        <p className="text-3xl font-semibold">
          {score}/{total}
        </p>
        <p>{message}</p>
        {wrong > 0 && <p className="text-muted-foreground text-sm">{t.wrongAdded(wrong)}</p>}
        <div className="flex flex-wrap justify-center gap-2">
          <Link href="/speak" className={buttonVariants()}>
            {t.toConversation}
          </Link>
          <Link href="/cards" className={buttonVariants({ variant: "outline" })}>
            {t.toCards}
          </Link>
          <Button variant="outline" onClick={onAnother}>
            {t.another}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function SpeakIcon({ text, tts }: { text: string; tts: Tts }) {
  const t = useT().cards;
  const active = tts.speakingText === text;
  const loading = tts.loadingText === text;
  return (
    <button
      type="button"
      onClick={() => (active ? tts.stop() : tts.speak(text))}
      className="text-muted-foreground hover:text-foreground shrink-0"
      aria-label={active ? t.stopReading : t.readAloud}
    >
      {loading ? <span className="inline-block animate-pulse">⏳</span> : active ? "⏹" : "🔊"}
    </button>
  );
}
