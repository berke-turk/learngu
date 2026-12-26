"use client";

import { LoaderCircle } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useIntlLocale, useTargetName, useT } from "@/components/i18n-provider";
import { SpeakButton } from "@/components/speak-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useSpeechSynthesis } from "@/hooks/use-speech-synthesis";
import { useSwipeRate } from "@/hooks/use-swipe-rate";
import { useStudyTimer } from "@/hooks/use-study-timer";
import { api } from "@/lib/api-client";
import type { QueueDTO } from "@/lib/card-types";
import type { Grade } from "@/lib/typing";
import { cn } from "@/lib/utils";
import { TypingCard } from "./typing-card";

const RATINGS = [
  { value: 1, key: "1", className: "border-red-300 hover:bg-red-50 dark:hover:bg-red-950" },
  { value: 2, key: "2", className: "border-orange-300 hover:bg-orange-50 dark:hover:bg-orange-950" },
  { value: 3, key: "3", className: "border-green-300 hover:bg-green-50 dark:hover:bg-green-950" },
  { value: 4, key: "4", className: "border-blue-300 hover:bg-blue-50 dark:hover:bg-blue-950" },
] as const;

/** auto: yeni kelime kartla tanınır, öğrenilmiş kelime yazarak üretilir */
const MODES = ["auto", "flip", "typing"] as const;
type Mode = (typeof MODES)[number];
/** Uzun ifadeler akıllı modda yazdırılmaz (telefonda yorucu) */
const MAX_AUTO_TYPING = 24;

/** Kart tamamlama döngüsü sayfa başına tek kopya çalışır (ekran yeniden bağlansa da). */
let enrichRunning = false;
const MODE_KEY = "cards.mode";
const MODE_EVENT = "cards:mode";

function subscribeMode(cb: () => void) {
  window.addEventListener(MODE_EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(MODE_EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

/** Çalışma biçimi tarayıcıda hatırlanır; seçilmediyse "auto". */
function useMode(): [Mode, (m: Mode) => void] {
  const mode = useSyncExternalStore(
    subscribeMode,
    () => MODES.find((m) => m === localStorage.getItem(MODE_KEY)) ?? "auto",
    () => "auto" as const,
  );
  const set = useCallback((m: Mode) => {
    localStorage.setItem(MODE_KEY, m);
    window.dispatchEvent(new Event(MODE_EVENT));
  }, []);
  return [mode, set];
}

export function CardsClient() {
  const m = useT();
  const t = m.cards;
  const [queue, setQueue] = useState<QueueDTO | null>(null);
  // "Gösterildi" durumu karta bağlı: yeni kart gelince kendiliğinden kapanır.
  const [revealedId, setRevealedId] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const tts = useSpeechSynthesis("af_heart");
  const [chosenMode, setMode] = useMode();
  const [enrichLeft, setEnrichLeft] = useState(0);
  useStudyTimer("vocab");
  const card = queue?.card ?? null;
  // Yanlış yapılan kart yeniden öğrenilirken önce tekrar tanınır (state 3), sonra yazılır
  const mode: "flip" | "typing" =
    chosenMode === "auto" ? (card?.state === 2 && [...card.front].length <= MAX_AUTO_TYPING ? "typing" : "flip") : chosenMode;
  const revealed = card !== null && revealedId === card.id;
  const reveal = useCallback(() => setRevealedId(card?.id ?? null), [card]);

  const load = useCallback(async () => {
    try {
      setQueue(await api<QueueDTO>("/api/cards"));
    } catch (e) {
      setError((e as Error).message);
    }
  }, []);

  useEffect(() => {
    api<QueueDTO>("/api/cards")
      .then(setQueue)
      .catch((e: Error) => setError(e.message));
  }, []);

  // Yeni kart gelince (ayar açıksa) kelimeyi seslendir. Yazarak modda okunmaz: cevabı söylemiş olur.
  const cardId = card?.id;
  const cardFront = card?.front;
  const { autoRead, speak } = tts;
  useEffect(() => {
    if (cardFront && autoRead && mode === "flip") speak(cardFront);
  }, [cardId, cardFront, autoRead, speak, mode]);

  // Emojisi ya da örnek cümle çevirisi eksik kartlar arka planda tamamlanır. Döngü ekrandan
  // bağımsız sürer (React geliştirme modunda efekt iki kez çalışır); durum yalnızca ekran açıkken güncellenir.
  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
    if (!enrichRunning) {
      enrichRunning = true;
      (async () => {
        for (let round = 0; round < 50; round++) {
          const { remaining } = await api<{ remaining: number }>("/api/cards/enrich", { method: "POST" });
          if (mounted.current) setEnrichLeft(remaining);
          if (remaining === 0) break;
          // Her grup sonrası kuyruğu yenile: o anki kartın emojisi ve çevirisi hemen görünsün
          if (mounted.current) setQueue(await api<QueueDTO>("/api/cards"));
        }
      })()
        .catch(() => mounted.current && setEnrichLeft(0)) // emoji ve çeviri olmadan da çalışır
        .finally(() => {
          enrichRunning = false;
        });
    }
    return () => {
      mounted.current = false;
    };
  }, []);

  const rate = useCallback(
    async (rating: Grade, typing?: { typed: string }) => {
      if (!card || busy) return;
      setBusy(true);
      setError(null);
      try {
        setQueue(
          await api<QueueDTO>(`/api/cards/${card.id}/review`, {
            method: "POST",
            body: JSON.stringify({ rating, typing }),
          }),
        );
      } catch (e) {
        setError((e as Error).message);
      } finally {
        setBusy(false);
      }
    },
    [card, busy],
  );

  const swipe = useSwipeRate(revealed && mode === "flip" && !busy, (dir) => rate(dir === "left" ? 1 : 3));

  async function remove() {
    if (!card || !confirm(t.confirmDelete(card.front))) return;
    try {
      setQueue(await api<QueueDTO>(`/api/cards/${card.id}`, { method: "DELETE" }));
    } catch (e) {
      setError((e as Error).message);
    }
  }

  // Klavye: Boşluk/Enter = göster, 1-4 = puanla (yazarak modda kendi kısayolları var)
  useEffect(() => {
    if (mode !== "flip") return;
    function onKey(e: KeyboardEvent) {
      if (!card || (e.target as HTMLElement).closest("input, textarea")) return;
      if (!revealed && (e.key === " " || e.key === "Enter")) {
        e.preventDefault();
        reveal();
      } else if (revealed && ["1", "2", "3", "4"].includes(e.key)) {
        rate(Number(e.key) as 1 | 2 | 3 | 4);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [card, revealed, rate, reveal, mode]);

  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-4 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-[1.75rem] leading-tight font-bold sm:text-[2rem]">{t.title}</h1>
        {queue && (
          <div className="flex items-center gap-1 text-sm">
            <Badge variant="outline" className="border-red-300" title={t.learning}>
              {queue.counts.learning}
            </Badge>
            <Badge variant="outline" className="border-green-300" title={t.due}>
              {queue.counts.review}
            </Badge>
            <Badge variant="outline" className="border-blue-300" title={t.newToday}>
              {queue.counts.new}
            </Badge>
            <span className="text-muted-foreground ml-1 text-xs">
              {t.newCount(queue.newToday, queue.newLimit)}
            </span>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between gap-2">
        <div role="radiogroup" aria-label={t.typing.modeLabel} className="bg-muted inline-flex rounded-lg p-1 text-sm">
          {MODES.map((v) => (
            <button
              key={v}
              type="button"
              role="radio"
              aria-checked={chosenMode === v}
              onClick={() => setMode(v)}
              className={cn(
                "rounded-md border border-transparent px-3 py-1.5 font-medium transition-colors",
                chosenMode === v ? "bg-card border-border border" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {{ auto: t.typing.modeAuto, flip: t.typing.modeFlip, typing: t.typing.modeTyping }[v]}
            </button>
          ))}
        </div>
        {queue && queue.totalCards > 0 && (
          <Link href="/cards/words" className="text-muted-foreground hover:text-foreground text-sm font-medium underline">
            {t.list.open(queue.totalCards)}
          </Link>
        )}
      </div>
      <p className="text-muted-foreground -mt-2 text-sm">{t.typing.modeHint[chosenMode]}</p>
      {enrichLeft > 0 && (
        <p className="text-muted-foreground -mt-2 animate-pulse text-xs">{t.typing.enriching(enrichLeft)}</p>
      )}

      {error && (
        <div className="border-destructive/50 bg-destructive/10 text-destructive rounded-md border px-3 py-2 text-sm">
          {error}
        </div>
      )}

      {!queue ? (
        <p className="text-muted-foreground">{m.common.loading}</p>
      ) : card && mode === "typing" ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-4 py-8 text-center">
            <TypingCard key={card.id} card={card} tts={tts} busy={busy} onRate={rate} />
            <button
              type="button"
              onClick={remove}
              className="text-muted-foreground hover:text-destructive text-xs underline"
            >
              {t.delete}
            </button>
          </CardContent>
        </Card>
      ) : card ? (
        <Card
          {...swipe.handlers}
          className="touch-pan-y"
          style={{
            transform: swipe.dx ? `translateX(${swipe.dx}px) rotate(${swipe.dx * 0.03}deg)` : undefined,
            boxShadow: swipe.ratio
              ? `inset 0 0 0 3px color-mix(in oklch, var(${swipe.ratio < 0 ? "--destructive" : "--success"}) ${Math.abs(swipe.ratio) * 100}%, transparent)`
              : undefined,
          }}
        >
          <CardContent className="flex flex-col items-center gap-4 py-8 text-center">
            <div className="flex items-center gap-3">
              <span data-speak className="text-3xl font-semibold">
                {card.front}
              </span>
              <SpeakButton text={card.front} tts={tts} />
            </div>
            <Badge variant="secondary">{t.sources[card.source] ?? card.source}</Badge>

            {revealed ? (
              <>
                <hr className="w-full" />
                <p className="text-xl">{card.back}</p>
                {card.example && (
                  <div className="flex flex-col gap-1">
                    <p className="text-muted-foreground flex items-start gap-2 italic">
                      <span data-speak>{card.example}</span>
                      <SpeakButton text={card.example} tts={tts} />
                    </p>
                    {card.exampleTr && <p className="text-muted-foreground/80 text-sm">{card.exampleTr}</p>}
                  </div>
                )}
                <div className="grid w-full grid-cols-4 gap-2 pt-2">
                  {RATINGS.map((r) => (
                    <button
                      key={r.value}
                      type="button"
                      disabled={busy}
                      onClick={() => rate(r.value)}
                      className={cn(
                        "flex flex-col items-center rounded-lg border-2 px-1 py-2 text-sm transition-colors disabled:opacity-50",
                        r.className,
                      )}
                    >
                      <span className="font-medium">{t.ratings[r.value]}</span>
                      <span className="text-muted-foreground text-xs">{card.intervals[r.value]}</span>
                    </button>
                  ))}
                </div>
                <p className="text-muted-foreground text-xs">{t.keyboard}</p>
              </>
            ) : (
              <Button size="lg" className="mt-2 w-full" onClick={reveal}>
                {t.showMeaning} <span className="text-xs opacity-70">{t.space}</span>
              </Button>
            )}
            <button
              type="button"
              onClick={remove}
              className="text-muted-foreground hover:text-destructive text-xs underline"
            >
              {t.delete}
            </button>
          </CardContent>
        </Card>
      ) : (
        <EmptyState queue={queue} />
      )}

      <CoreWords onAdded={load} />
      <AddWord onAdded={load} />
    </main>
  );
}

function EmptyState({ queue }: { queue: QueueDTO }) {
  const t = useT().cards;
  const intl = useIntlLocale();
  if (queue.totalCards === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col gap-2 py-8 text-center">
          <p className="text-lg font-medium">{t.emptyTitle}</p>
          <p className="text-muted-foreground text-sm">
            {t.emptyBefore}
            <Link href="/speak" className="underline">
              {t.emptyLink}
            </Link>
            {t.emptyAfter}
          </p>
        </CardContent>
      </Card>
    );
  }
  const next = queue.nextDueAt ? new Date(queue.nextDueAt) : null;
  return (
    <Card>
      <CardContent className="flex flex-col gap-2 py-8 text-center">
        <p className="text-lg font-medium">{t.doneTitle}</p>
        <p className="text-muted-foreground text-sm">
          {next
            ? t.nextReview(next.toLocaleString(intl, { weekday: "long", hour: "2-digit", minute: "2-digit" }))
            : t.newWordsHere}
          {queue.newToday >= queue.newLimit && t.limitReached(queue.newLimit)}
        </p>
      </CardContent>
    </Card>
  );
}

/** Temel kelimeler: en sık kelimeleri onar onar ekler; boş desteyle başlanmasın. */
function CoreWords({ onAdded }: { onAdded: () => void }) {
  const m = useT();
  const t = m.cards.core;
  const lang = useTargetName();
  const [deck, setDeck] = useState<{ total: number; added: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api<{ total: number; added: number }>("/api/cards/core")
      .then(setDeck)
      .catch(() => undefined); // deste olmadan da kartlar çalışır
  }, []);

  async function add() {
    setBusy(true);
    setError(null);
    try {
      setDeck(await api<{ total: number; added: number }>("/api/cards/core", { method: "POST", body: JSON.stringify({ count: 10 }) }));
      onAdded();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  if (!deck || deck.total === 0) return null;
  const done = deck.added >= deck.total;
  return (
    <section className="bg-card border-border flex flex-col gap-3 rounded-2xl border p-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="font-semibold">{t.title}</h2>
          <p className="text-muted-foreground text-sm">{done ? t.all : t.about(lang)}</p>
        </div>
        {!done && (
          <Button onClick={add} disabled={busy} className="shrink-0">
            {busy ? m.common.adding : t.add}
          </Button>
        )}
      </div>
      <div className="flex items-center gap-3">
        <div className="bg-muted h-1.5 flex-1 overflow-hidden rounded-full">
          <div className="h-full rounded-full" style={{ width: `${(deck.added / deck.total) * 100}%`, background: "var(--block-vocab)" }} />
        </div>
        <span className="text-muted-foreground text-xs tabular-nums">{t.progress(deck.added, deck.total)}</span>
      </div>
      {error && <p className="text-destructive text-sm">{error}</p>}
    </section>
  );
}

function AddWord({ onAdded }: { onAdded: () => void }) {
  const m = useT();
  const t = m.cards;
  const [word, setWord] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (!word.trim() || busy) return;
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const card = await api<{ front: string; back: string; created: boolean }>("/api/cards", {
        method: "POST",
        body: JSON.stringify({ word }),
      });
      setResult(card.created ? `✓ ${card.front} — ${card.back}` : t.alreadyThere(card.front));
      setWord("");
      onAdded();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={add} className="bg-card border-border flex flex-col gap-2 rounded-2xl border p-4">
      <label htmlFor="new-word" className="text-sm font-medium">
        {t.addWord}
      </label>
      <div className="flex gap-2">
        <Input
          id="new-word"
          value={word}
          onChange={(e) => setWord(e.target.value)}
          placeholder={t.placeholder}
        />
        <Button type="submit" disabled={!word.trim() || busy}>
          {busy && <LoaderCircle className="size-4 animate-spin" aria-hidden />}
          {busy ? m.common.adding : t.add}
        </Button>
      </div>
      <p className="text-muted-foreground text-xs">{t.aiFills}</p>
      {result && <p className="text-sm">{result}</p>}
      {error && <p className="text-destructive text-sm">{error}</p>}
    </form>
  );
}
