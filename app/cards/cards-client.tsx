"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useIntlLocale, useT } from "@/components/i18n-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useSpeechSynthesis } from "@/hooks/use-speech-synthesis";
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

type Mode = "flip" | "typing";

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

/** Çalışma biçimi tarayıcıda hatırlanır (sunucuda her zaman "flip"). */
function useMode(): [Mode, (m: Mode) => void] {
  const mode = useSyncExternalStore(
    subscribeMode,
    () => (localStorage.getItem(MODE_KEY) === "typing" ? "typing" : "flip"),
    () => "flip" as const,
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
  const [mode, setMode] = useMode();
  const [enrichLeft, setEnrichLeft] = useState(0);
  useStudyTimer("vocab");
  const card = queue?.card ?? null;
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
        <h1 className="text-3xl font-extrabold">{t.title}</h1>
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
          {(["flip", "typing"] as const).map((v) => (
            <button
              key={v}
              type="button"
              role="radio"
              aria-checked={mode === v}
              onClick={() => setMode(v)}
              className={cn(
                "rounded-md px-3 py-1 font-medium transition-colors",
                mode === v ? "bg-background shadow-sm" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {v === "flip" ? `🃏 ${t.typing.modeFlip}` : `⌨️ ${t.typing.modeTyping}`}
            </button>
          ))}
        </div>
        {queue && queue.totalCards > 0 && (
          <Link href="/cards/words" className="text-muted-foreground hover:text-foreground text-sm font-medium underline">
            {t.list.open(queue.totalCards)}
          </Link>
        )}
      </div>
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
        <FlipCard
          key={card.id}
          card={card}
          revealed={revealed}
          busy={busy}
          tts={tts}
          t={t}
          onToggleFlip={() => setRevealed((v) => !v)}
          onRate={rate}
          onDelete={remove}
        />
      ) : (
        <EmptyState queue={queue} />
      )}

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
          {queue.newToday >= queue.newLimit && t.limitReached}
        </p>
      </CardContent>
    </Card>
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
    <form onSubmit={add} className="flex flex-col gap-2 rounded-lg border p-3">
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
          {busy ? m.common.adding : t.add}
        </Button>
      </div>
      <p className="text-muted-foreground text-xs">{t.aiFills}</p>
      {result && <p className="text-sm">{result}</p>}
      {error && <p className="text-destructive text-sm">{error}</p>}
    </form>
  );
}

function SpeakIcon({
  text,
  tts,
  t,
}: {
  text: string;
  tts: ReturnType<typeof useSpeechSynthesis>;
  t: { stopReading: string; readAloud: string };
}) {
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

const SWIPE_THRESHOLD = 90;

/**
 * 3D çevrilebilen kelime kartı:
 * - Masaüstünde karta tıklayarak veya Space ile 3D çevrilir; 1–4 tuşları ve alttaki butonlar korunur.
 * - Dokunmatik ekranlarda (veya fareyle sürükleyerek) sola = Tekrar (1), sağa = İyi (3) olarak değerlendirilir.
 */
function FlipCard({
  card,
  revealed,
  busy,
  tts,
  t,
  onToggleFlip,
  onRate,
  onDelete,
}: {
  card: QueueDTO["due"][number];
  revealed: boolean;
  busy: boolean;
  tts: ReturnType<typeof useSpeechSynthesis>;
  t: ReturnType<typeof useT>["cards"];
  onToggleFlip: () => void;
  onRate: (rating: 1 | 2 | 3 | 4) => Promise<void> | void;
  onDelete: () => Promise<void> | void;
}) {
  const [dragX, setDragX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [flying, setFlying] = useState<"left" | "right" | null>(null);
  const gestureRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    locked: "horizontal" | "vertical" | null;
    moved: boolean;
  } | null>(null);

  function isInteractiveTarget(target: EventTarget | null) {
    return target instanceof HTMLElement && Boolean(target.closest("button, a, input, textarea, select"));
  }

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (busy || flying) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    gestureRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      locked: null,
      moved: false,
    };
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const g = gestureRef.current;
    if (!g || g.pointerId !== e.pointerId || busy || flying) return;
    const dx = e.clientX - g.startX;
    const dy = e.clientY - g.startY;
    if (!g.locked) {
      if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.15) {
        g.locked = "horizontal";
        g.moved = true;
        setIsDragging(true);
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // yoksay
        }
      } else if (Math.abs(dy) > 10) {
        g.locked = "vertical";
        return;
      } else {
        return;
      }
    }
    if (g.locked === "horizontal") setDragX(dx);
  }

  function finishGesture(e: React.PointerEvent<HTMLDivElement>, cancelled = false) {
    const g = gestureRef.current;
    if (!g || g.pointerId !== e.pointerId) return;
    gestureRef.current = null;
    setIsDragging(false);

    if (!cancelled && g.locked === "horizontal") {
      if (dragX <= -SWIPE_THRESHOLD) {
        setFlying("left");
        setDragX(-360);
        window.setTimeout(() => {
          void Promise.resolve(onRate(1)).finally(() => {
            setFlying(null);
            setDragX(0);
          });
        }, 160);
        return;
      }
      if (dragX >= SWIPE_THRESHOLD) {
        setFlying("right");
        setDragX(360);
        window.setTimeout(() => {
          void Promise.resolve(onRate(3)).finally(() => {
            setFlying(null);
            setDragX(0);
          });
        }, 160);
        return;
      }
      setDragX(0);
      return;
    }

    if (!cancelled && !g.moved && !isInteractiveTarget(e.target)) {
      onToggleFlip();
    }
    setDragX(0);
  }

  const swipeRatio = Math.min(1, Math.abs(dragX) / SWIPE_THRESHOLD);
  const swipeTint =
    dragX < -16
      ? `oklch(0.65 0.2 25 / ${0.18 * swipeRatio})`
      : dragX > 16
        ? `oklch(0.68 0.16 150 / ${0.18 * swipeRatio})`
        : undefined;

  return (
    <div
      className="flip-scene touch-pan-y select-none"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={(e) => finishGesture(e, false)}
      onPointerCancel={(e) => finishGesture(e, true)}
      style={{
        transform: `translateX(${dragX}px) rotate(${dragX * 0.03}deg)`,
        transition: isDragging ? "none" : "transform 220ms cubic-bezier(0.22, 1, 0.36, 1)",
        opacity: flying ? 0.35 : 1,
      }}
    >
      <div className={cn("flip-inner", revealed && "is-flipped")}>
        {/* Ön yüz */}
        <Card
          className="flip-face cursor-pointer transition-shadow hover:shadow-md"
          style={swipeTint ? { backgroundColor: swipeTint } : undefined}
        >
          <CardContent className="flex min-h-60 flex-col items-center justify-center gap-4 py-8 text-center">
            <div className="flex items-center gap-3">
              <span data-speak className="text-3xl font-semibold">
                {card.front}
              </span>
              <SpeakIcon text={card.front} tts={tts} t={t} />
            </div>
            <Badge variant="secondary">{t.sources[card.source] ?? card.source}</Badge>
            <Button
              size="lg"
              className="mt-2 w-full"
              onClick={(e) => {
                e.stopPropagation();
                onToggleFlip();
              }}
            >
              {t.showMeaning} <span className="text-xs opacity-70">{t.space}</span>
            </Button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                void onDelete();
              }}
              className="text-muted-foreground hover:text-destructive text-xs underline"
            >
              {t.delete}
            </button>
          </CardContent>
        </Card>

        {/* Arka yüz */}
        <Card
          className="flip-face flip-back cursor-pointer transition-shadow hover:shadow-md"
          style={swipeTint ? { backgroundColor: swipeTint } : undefined}
        >
          <CardContent className="flex min-h-60 flex-col items-center justify-center gap-4 py-8 text-center">
            <div className="flex items-center gap-3">
              <span data-speak className="text-2xl font-semibold">
                {card.front}
              </span>
              <SpeakIcon text={card.front} tts={tts} t={t} />
            </div>
            <hr className="w-full" />
            <p className="text-xl font-medium">{card.back}</p>
            {card.example && (
              <div className="flex flex-col gap-1">
                <p className="text-muted-foreground flex items-start justify-center gap-2 italic">
                  <span data-speak>{card.example}</span>
                  <SpeakIcon text={card.example} tts={tts} t={t} />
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
                  onClick={(e) => {
                    e.stopPropagation();
                    void onRate(r.value);
                  }}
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
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                void onDelete();
              }}
              className="text-muted-foreground hover:text-destructive text-xs underline"
            >
              {t.delete}
            </button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
