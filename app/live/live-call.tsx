"use client";

import { useEffect, useRef, useState } from "react";
import { Hand, LifeBuoy, LoaderCircle, Mic, Pause, Play, Square, Volume2 } from "lucide-react";
import { HintPanel } from "@/app/speak/speak-client";
import { useT } from "@/components/i18n-provider";
import { ErrorNote } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { useLiveSession, type LivePrefs } from "@/hooks/use-live-session";
import { useSpeechSynthesis } from "@/hooks/use-speech-synthesis";
import { useStudyTimer } from "@/hooks/use-study-timer";
import { api } from "@/lib/api-client";
import type { Hint } from "@/lib/coach-types";
import type { LiveState } from "@/lib/live-engines/types";
import type { LiveConfig, LiveDTO } from "@/lib/live-types";
import { IS_MOBILE_APP } from "@/lib/platform";
import { cn } from "@/lib/utils";

const ICON: Record<LiveState, typeof Mic> = {
  connecting: LoaderCircle,
  listening: Mic,
  hearing: Mic,
  thinking: LoaderCircle,
  speaking: Volume2,
  paused: Pause,
  ended: Square,
};

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

export function LiveCall({
  live,
  config,
  prefs,
  title,
  voice,
  onLeave,
  onDone,
}: {
  live: LiveDTO;
  config: LiveConfig;
  prefs: LivePrefs;
  title: string;
  voice?: string;
  onLeave: () => void;
  onDone: (live: LiveDTO, seconds: number) => void;
}) {
  const t = useT().live;
  const s = useLiveSession(live, config, prefs, voice);
  const hintTts = useSpeechSynthesis(voice);
  const [hidden, setHidden] = useState(false);
  const [hint, setHint] = useState<Hint | "loading" | null>(null);
  const [hintError, setHintError] = useState<string | null>(null);
  /** Seçilen örnek cevap, öğrenci konuşana kadar ekranda kalır */
  const [trySaying, setTrySaying] = useState<{ text: string; at: number } | null>(null);
  const [ending, setEnding] = useState(false);
  const orb = useRef<HTMLDivElement>(null);
  useStudyTimer("speaking");

  const { start, levelRef } = s;
  // Mikrofon bir kez açılır; React geliştirme modundaki sahte söküp takma ikinci bir oturum açmasın
  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void start();
  }, [start]);

  // Ses düzeyi saniyede onlarca kez değişir: React'i yormadan doğrudan stile yazılır
  useEffect(() => {
    let id = 0;
    let shown = 0;
    const draw = () => {
      shown += ((levelRef.current ?? 0) - shown) * 0.25;
      levelRef.current *= 0.92;
      orb.current?.style.setProperty("--level", shown.toFixed(3));
      id = requestAnimationFrame(draw);
    };
    id = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(id);
  }, [levelRef]);

  const said = s.messages.some((m) => m.role === "user" && m.content);
  async function finish() {
    setEnding(true);
    await s.finish();
    if (!said) return onLeave();
    const fresh = await api<LiveDTO>(`/api/live/${live.id}`).catch(() => ({ ...live, messages: s.messages }));
    onDone(fresh, s.seconds);
  }

  async function askHint() {
    s.setPaused(true);
    setHint("loading");
    setHintError(null);
    try {
      setHint(await api<Hint>(`/api/speak/conversations/${live.id}/hint`, { method: "POST" }));
    } catch (e) {
      setHint(null);
      setHintError((e as Error).message);
    }
  }
  function closeHint(suggestion?: string) {
    setTrySaying(suggestion ? { text: suggestion, at: s.messages.length } : null);
    hintTts.stop();
    setHint(null);
    s.setPaused(false);
  }

  const Icon = ICON[s.state];
  const spin = Icon === LoaderCircle;
  const coach = s.messages.findLast((m) => m.role === "assistant" && m.content);
  const me = s.messages.findLast((m) => m.role === "user" && m.content);
  const ptt = config.engine === "local" && prefs.pushToTalk;
  // Bağlantı koptu ya da başka ekrana gidilip dönüldü: kaldığı yerden sürdürülebilir
  const lost = !ending && (s.error?.fatal || s.state === "ended");

  return (
    <main className="mx-auto flex h-[calc(100dvh-var(--nav-bottom))] w-full max-w-2xl flex-col gap-4 p-4 sm:p-6">
      <header className="flex items-center justify-between gap-3">
        <h1 className="min-w-0 truncate text-lg font-bold">{title}</h1>
        <p className="text-muted-foreground font-medium tabular-nums" aria-label={t.duration}>
          {clock(s.seconds)}
        </p>
      </header>

      <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-6 overflow-y-auto">
        <div ref={orb} className="relative grid size-44 shrink-0 place-items-center">
          <span
            aria-hidden
            className={cn(
              "absolute inset-0 rounded-full transition-colors motion-safe:[transform:scale(calc(0.78+var(--level,0)*0.34))]",
              s.state === "speaking" ? "bg-(--block-speaking)/25" : "bg-primary/18",
              (s.state === "paused" || s.state === "ended") && "bg-muted",
            )}
          />
          <span
            className={cn(
              "relative grid size-28 place-items-center rounded-full transition-colors",
              s.state === "speaking" ? "bg-(--block-speaking) text-white" : "bg-primary text-primary-foreground",
              (s.state === "paused" || s.state === "ended") && "bg-muted-foreground text-background",
            )}
          >
            <Icon aria-hidden className={cn("size-10", spin && "motion-safe:animate-spin")} />
          </span>
        </div>
        <p className="text-xl font-bold" role="status">
          {ptt && s.state === "listening" ? t.holdHint : t.states[s.state]}
        </p>

        {!hidden && (
          <div className="flex w-full max-w-md flex-col gap-3 text-center" data-speak-voice={voice}>
            {me && <p className="text-muted-foreground text-[0.9375rem]">“{me.content}”</p>}
            {coach && (
              <p data-speak className="text-lg leading-snug font-medium">
                {coach.content}
              </p>
            )}
          </div>
        )}
      </div>

      {trySaying && s.messages.length <= trySaying.at && (
        <p className="bg-accent text-accent-foreground rounded-xl px-4 py-3 text-center">
          <span className="block text-xs">{t.trySaying}</span>
          <span data-speak className="font-semibold">
            {trySaying.text}
          </span>
        </p>
      )}
      {s.noVoice && <p className="bg-muted text-muted-foreground rounded-lg px-3 py-2 text-sm">{IS_MOBILE_APP ? t.noVoicePhone : t.noVoice}</p>}
      {s.error && <ErrorNote>{s.error.key ? t.errors[s.error.key] : s.error.message}</ErrorNote>}
      {hintError && <ErrorNote>{hintError}</ErrorNote>}
      {hint === "loading" && <p className="text-muted-foreground text-center text-sm">{t.hintLoading}</p>}
      {hint && hint !== "loading" && <HintPanel hint={hint} onUse={closeHint} onClose={() => closeHint()} tts={hintTts} examples={t.hintExamples} />}

      {ptt && !lost && (
        <Button
          size="lg"
          className="h-16 touch-none"
          disabled={!["listening", "hearing", "speaking"].includes(s.state)}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            s.hold(true);
          }}
          onPointerUp={() => s.hold(false)}
          onPointerCancel={() => s.hold(false)}
          onKeyDown={(e) => {
            if (e.key === " " && !e.repeat) {
              e.preventDefault();
              s.hold(true);
            }
          }}
          onKeyUp={(e) => e.key === " " && s.hold(false)}
        >
          <Mic aria-hidden />
          {s.state === "hearing" ? t.release : t.hold}
        </Button>
      )}

      <div className="flex flex-wrap items-center justify-center gap-2">
        {lost ? (
          <Button size="lg" onClick={() => void start()}>
            {t.reconnect}
          </Button>
        ) : (
          <>
            {s.state === "speaking" && !ptt && (
              <Button variant="outline" onClick={s.interrupt}>
                <Hand aria-hidden />
                {t.interrupt}
              </Button>
            )}
            <Button
              variant="outline"
              onClick={askHint}
              disabled={hint !== null || !["listening", "hearing", "paused", "speaking"].includes(s.state)}
            >
              <LifeBuoy aria-hidden />
              {t.stuck}
            </Button>
            <Button variant="outline" onClick={() => s.setPaused(s.state !== "paused")} disabled={s.state === "connecting" || hint !== null}>
              {s.state === "paused" ? <Play aria-hidden /> : <Pause aria-hidden />}
              {s.state === "paused" ? t.resume : t.pause}
            </Button>
          </>
        )}
        <Button variant={said ? "default" : "ghost"} onClick={finish} disabled={ending}>
          {said ? t.finish : t.leave}
        </Button>
      </div>
      <button
        type="button"
        onClick={() => setHidden(!hidden)}
        className="text-muted-foreground hover:text-foreground self-center text-sm underline underline-offset-4"
      >
        {hidden ? t.showText : t.hideText}
      </button>
    </main>
  );
}
