"use client";

import Link from "next/link";
import { useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useLocale, useT } from "@/components/i18n-provider";
import { TargetKeys, useTargetInput } from "@/components/target-keys";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useSpeechSynthesis } from "@/hooks/use-speech-synthesis";
import { cyrillicToLatin, RU_ALPHABET, RU_LETTERS, type AlphabetGroup } from "@/lib/alphabets/ru";
import { cn } from "@/lib/utils";

const PASS = 0.8;

// ── İlerleme: profil başına tarayıcıda (localStorage) ─────────────

const storageKey = (profileId: number) => `lg.alphabet.ru.${profileId}`;
const listeners = new Set<() => void>();

function readDone(profileId: number): string[] {
  try {
    return JSON.parse(localStorage.getItem(storageKey(profileId)) ?? "[]") as string[];
  } catch {
    return [];
  }
}

function markDone(profileId: number, groupId: string) {
  const done = new Set(readDone(profileId));
  done.add(groupId);
  localStorage.setItem(storageKey(profileId), JSON.stringify([...done]));
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}

/** Tamamlanan adımlar (sunucuda boş). */
export function useAlphabetProgress(profileId: number) {
  const raw = useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(storageKey(profileId)) ?? "[]",
    () => "[]",
  );
  return useMemo(() => {
    try {
      return new Set(JSON.parse(raw) as string[]);
    } catch {
      return new Set<string>();
    }
  }, [raw]);
}

// ── Sorular ─────────────────────────────────────────────

type Question =
  | { kind: "sound"; letter: string; answer: string; options: string[] }
  | { kind: "read"; word: string; answer: string; options: string[] }
  | { kind: "write"; word: string; hint: string; meaning: string };

function shuffle<T>(xs: T[]): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function pickOthers<T>(pool: T[], exclude: T, n: number): T[] {
  return shuffle([...new Set(pool.filter((x) => x !== exclude))]).slice(0, n);
}

/** Bir adımın soruları: her harfin sesi, her örnek kelimenin okunuşu ve 3 yazma sorusu. */
function buildQuiz(group: AlphabetGroup, locale: "tr" | "en"): Question[] {
  const sounds = RU_LETTERS.map((l) => l.sound[locale]);
  const readings = RU_LETTERS.map((l) => cyrillicToLatin(l.word, locale));
  const sound: Question[] = group.letters.map((l) => ({
    kind: "sound",
    letter: Math.random() < 0.5 ? l.upper : l.lower,
    answer: l.sound[locale],
    options: shuffle([l.sound[locale], ...pickOthers(sounds, l.sound[locale], 3)]),
  }));
  const read: Question[] = group.letters.map((l) => {
    const answer = cyrillicToLatin(l.word, locale);
    return {
      kind: "read",
      word: l.word,
      answer,
      options: shuffle([answer, ...pickOthers(readings, answer, 2)]),
    };
  });
  const write: Question[] = shuffle(group.letters)
    .slice(0, 3)
    .map((l) => ({
      kind: "write",
      word: l.word,
      hint: cyrillicToLatin(l.word, locale),
      meaning: l.meaning[locale],
    }));
  return [...shuffle([...sound, ...read]), ...write];
}

const sameCyrillic = (a: string, b: string) =>
  a.trim().toLowerCase().replace(/ё/g, "е") === b.trim().toLowerCase().replace(/ё/g, "е");

// ── Ekran ───────────────────────────────────────────────

export function AlphabetClient({ profileId }: { profileId: number }) {
  const m = useT();
  const t = m.alphabet;
  const locale = useLocale();
  const done = useAlphabetProgress(profileId);
  const [open, setOpen] = useState<{
    index: number;
    stage: "learn" | "quiz";
  } | null>(null);
  const tts = useSpeechSynthesis();

  if (open) {
    const group = RU_ALPHABET[open.index];
    return (
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 p-4 sm:p-6">
        <Button variant="ghost" size="sm" className="self-start" onClick={() => setOpen(null)}>
          {t.back}
        </Button>
        <h1 className="text-2xl font-bold">
          {open.index + 1}. {group.title[locale]}
        </h1>
        {open.stage === "learn" ? (
          <Learn group={group} locale={locale} tts={tts} onQuiz={() => setOpen({ ...open, stage: "quiz" })} />
        ) : (
          <Quiz
            key={open.index}
            group={group}
            locale={locale}
            tts={tts}
            onPassed={() => markDone(profileId, group.id)}
            onList={() => setOpen(null)}
            onNext={
              open.index + 1 < RU_ALPHABET.length ? () => setOpen({ index: open.index + 1, stage: "learn" }) : undefined
            }
          />
        )}
      </main>
    );
  }

  const allDone = RU_ALPHABET.every((g) => done.has(g.id));
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 p-4 sm:p-6">
      <div>
        <h1 className="text-[1.75rem] leading-tight font-bold sm:text-[2rem]">{t.title}</h1>
        <p className="text-muted-foreground mt-2">{t.intro}</p>
        <p className="mt-2 text-sm font-semibold">
          {t.progress(RU_ALPHABET.filter((g) => done.has(g.id)).length, RU_ALPHABET.length)}
        </p>
      </div>
      {allDone && (
        <Card>
          <CardContent className="flex flex-col gap-3">
            <p>{t.allDone}</p>
            <Link href="/" className={cn(buttonVariants(), "w-fit")}>
              {m.nav.today} →
            </Link>
          </CardContent>
        </Card>
      )}
      <ol className="grid gap-3 sm:grid-cols-2">
        {RU_ALPHABET.map((g, i) => {
          const finished = done.has(g.id);
          return (
            <li key={g.id}>
              <Card className={cn(finished && "ring-primary/40")}>
                <CardContent className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-bold">
                      {i + 1}. {g.title[locale]}
                    </p>
                    {finished && <span className="text-primary text-sm font-semibold">✓ {t.done}</span>}
                  </div>
                  <p className="text-2xl tracking-wide" lang="ru">
                    {g.letters.map((l) => l.upper).join(" ")}
                  </p>
                  <p className="text-muted-foreground text-xs">{t.letters(g.letters.length)}</p>
                  <Button
                    size="sm"
                    variant={finished ? "outline" : "default"}
                    className="w-fit"
                    onClick={() => setOpen({ index: i, stage: "learn" })}
                  >
                    {finished ? t.repeat : t.start}
                  </Button>
                </CardContent>
              </Card>
            </li>
          );
        })}
      </ol>
    </main>
  );
}

type TTS = ReturnType<typeof useSpeechSynthesis>;

function Learn({
  group,
  locale,
  tts,
  onQuiz,
}: {
  group: AlphabetGroup;
  locale: "tr" | "en";
  tts: TTS;
  onQuiz: () => void;
}) {
  const t = useT().alphabet;
  return (
    <>
      <p className="text-muted-foreground">{group.intro[locale]}</p>
      <p className="text-muted-foreground text-sm">{t.learnHint}</p>
      <div className="grid gap-3 sm:grid-cols-2">
        {group.letters.map((l) => (
          <Card key={l.upper}>
            <CardContent className="flex items-start gap-4">
              <p className="min-w-20 text-5xl font-bold" lang="ru">
                {l.upper}
                <span className="text-muted-foreground ml-1 text-3xl">{l.lower}</span>
              </p>
              <div className="flex min-w-0 flex-col gap-1">
                <p className="text-lg font-semibold">[{l.sound[locale]}]</p>
                <p>
                  <span lang="ru" className="font-semibold">
                    {l.word}
                  </span>{" "}
                  <span className="text-muted-foreground text-sm">
                    ({cyrillicToLatin(l.word, locale)}) · {l.meaning[locale]}
                  </span>
                </p>
                {l.note && <p className="text-muted-foreground text-xs">{l.note[locale]}</p>}
                {tts.supported && (
                  <Button variant="ghost" size="sm" className="w-fit px-1" onClick={() => tts.speak(l.word)}>
                    🔊 {t.listen}
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      <Button size="lg" className="self-start" onClick={onQuiz}>
        {t.toQuiz}
      </Button>
    </>
  );
}

function Quiz({
  group,
  locale,
  tts,
  onPassed,
  onList,
  onNext,
}: {
  group: AlphabetGroup;
  locale: "tr" | "en";
  tts: TTS;
  onPassed: () => void;
  onList: () => void;
  onNext?: () => void;
}) {
  const t = useT().alphabet;
  const [questions] = useState(() => buildQuiz(group, locale));
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState<{
    given: string;
    correct: boolean;
  } | null>(null);
  const [typed, setTyped] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  // Yazma sorusunda Latin → Kiril çevirisi kapalı: harfi ekran klavyesinden bulmak alıştırmanın kendisi
  const keys = useTargetInput(false);

  if (index >= questions.length) {
    const passed = score / questions.length >= PASS;
    return (
      <Card>
        <CardContent className="flex flex-col gap-3">
          <p className="text-2xl font-bold">{t.result(score, questions.length)}</p>
          <p>{passed ? t.passed : t.failed}</p>
          <div className="flex flex-wrap gap-2">
            {passed && onNext && <Button onClick={onNext}>{t.nextGroup}</Button>}
            <Button variant="outline" onClick={onList}>
              {t.toList}
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  const q = questions[index];
  const answer = q.kind === "write" ? q.word : q.answer;

  function submit(given: string) {
    if (answered) return;
    const correct = q.kind === "write" ? sameCyrillic(given, q.word) : given === answer;
    setAnswered({ given, correct });
    if (correct) setScore((s) => s + 1);
    if (q.kind !== "sound") tts.speak(q.word);
  }

  function next() {
    const last = index + 1 >= questions.length;
    if (last && score / questions.length >= PASS) onPassed();
    setAnswered(null);
    setTyped("");
    setIndex((i) => i + 1);
  }

  return (
    <Card>
      <CardContent className="flex flex-col gap-4">
        <p className="text-muted-foreground text-sm">{t.question(index + 1, questions.length)}</p>
        <p className="font-semibold">{q.kind === "sound" ? t.askSound : q.kind === "read" ? t.askRead : t.askWrite}</p>

        {q.kind === "sound" && (
          <p className="text-7xl font-bold" lang="ru">
            {q.letter}
          </p>
        )}
        {q.kind === "read" && (
          <p className="text-4xl font-bold" lang="ru">
            {q.word}
          </p>
        )}
        {q.kind === "write" && (
          <div className="flex flex-col gap-1">
            <p className="text-2xl font-bold">{q.hint}</p>
            <p className="text-muted-foreground text-sm">{q.meaning}</p>
            {tts.supported && (
              <Button variant="ghost" size="sm" className="w-fit px-1" onClick={() => tts.speak(q.word)}>
                🔊 {t.listen}
              </Button>
            )}
          </div>
        )}

        {q.kind !== "write" ? (
          <div className="grid gap-2 sm:grid-cols-2">
            {q.options.map((o) => (
              <Button
                key={o}
                variant="outline"
                size="lg"
                disabled={answered !== null}
                onClick={() => submit(o)}
                className={cn(
                  answered && o === answer && "border-green-600 bg-green-50 dark:bg-green-950",
                  answered && !answered.correct && o === answered.given && "border-red-600 bg-red-50 dark:bg-red-950",
                )}
              >
                {o}
              </Button>
            ))}
          </div>
        ) : (
          <form
            className="flex flex-col gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (typed.trim()) submit(typed);
            }}
          >
            <div className="flex gap-2">
              <Input
                ref={inputRef}
                lang="ru"
                value={typed}
                onChange={(e) => setTyped(keys.transform(e.target.value))}
                placeholder={t.writePlaceholder}
                disabled={answered !== null}
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                autoFocus
              />
              <Button type="submit" disabled={!typed.trim() || answered !== null}>
                {t.check}
              </Button>
            </div>
            {!answered && <TargetKeys inputRef={inputRef} input={keys} />}
          </form>
        )}

        {answered && (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p
              className={cn(
                "font-semibold",
                answered.correct ? "text-green-700 dark:text-green-400" : "text-red-700 dark:text-red-400",
              )}
            >
              {answered.correct ? t.correct : t.wrong(answer)}
            </p>
            <Button onClick={next} autoFocus>
              {t.next}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
