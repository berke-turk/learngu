"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

/** use-speech-synthesis ile aynı olay: bir ses başlayınca diğerleri susar. */
const STOP_OTHERS = "tts:stop-others";
const RATE_KEY = "read.rate";
/** Kısa parçalar: ilk ses çabuk gelir (/api/tts sınırı 1000 karakter); sonrakiler önceden hazırlanır. */
const MAX_CHUNK = 260;

type Chunk = { paragraph: number; text: string };

/** Uzun paragrafları cümle sınırlarından böl. */
function chunksOf(paragraphs: string[]): Chunk[] {
  const out: Chunk[] = [];
  paragraphs.forEach((p, paragraph) => {
    const sentences = p.match(/[^.!?]+[.!?]+["')\]]*\s*|[^.!?]+$/g) ?? [p];
    let buf = "";
    for (const s of sentences) {
      if (buf && (buf + s).length > MAX_CHUNK) {
        out.push({ paragraph, text: buf.trim() });
        buf = "";
      }
      buf += s;
    }
    if (buf.trim()) out.push({ paragraph, text: buf.trim() });
  });
  return out;
}

/**
 * Metni yapay zekâ sesiyle paragraf paragraf okur (Kokoro, /api/tts).
 * Bir sonraki parçanın sesi önceden hazırlanır; böylece paragraflar arasında bekleme olmaz.
 */
export function usePassagePlayer(paragraphs: string[], voice: string) {
  const chunks = useMemo(() => chunksOf(paragraphs), [paragraphs]);
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  /** Okunan parça (chunks içindeki sıra); hiç başlamadıysa -1. */
  const [position, setPosition] = useState(-1);
  const [finished, setFinished] = useState(false);
  const [rate, setRateState] = useState(
    () => (typeof window !== "undefined" && Number(localStorage.getItem(RATE_KEY))) || 0.9,
  );

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const runRef = useRef(0);
  const cache = useRef(new Map<string, Promise<string>>());
  const idRef = useRef(Symbol("passage"));

  const urlFor = useCallback(
    (text: string) => {
      const key = `${voice}|${rate}|${text}`;
      let p = cache.current.get(key);
      if (!p) {
        p = fetch("/api/tts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text, voice, speed: rate }),
        }).then(async (res) => {
          if (!res.ok) throw new Error(`TTS ${res.status}`);
          return URL.createObjectURL(await res.blob());
        });
        p.catch(() => cache.current.delete(key));
        cache.current.set(key, p);
      }
      return p;
    },
    [voice, rate],
  );

  const pause = useCallback(() => {
    runRef.current++;
    audioRef.current?.pause();
    setPlaying(false);
    setLoading(false);
  }, []);

  /** from: parça sırası (varsayılan: kaldığı yer). */
  const play = useCallback(
    async (from?: number) => {
      const run = ++runRef.current;
      window.dispatchEvent(new CustomEvent(STOP_OTHERS, { detail: idRef.current }));
      setPlaying(true);
      setFinished(false);
      let i = from ?? (position >= 0 && position < chunks.length ? position : 0);

      // Aynı parçada duraklatılmışsa kaldığı yerden devam et
      const paused = audioRef.current;
      const resume = from === undefined && paused && paused.dataset.chunk === String(i) && paused.currentTime > 0;

      try {
        for (; i < chunks.length; i++) {
          if (run !== runRef.current) return;
          setPosition(i);
          let audio: HTMLAudioElement;
          if (resume && i === Number(paused!.dataset.chunk)) {
            audio = paused!;
          } else {
            setLoading(true);
            const url = await urlFor(chunks[i].text);
            if (run !== runRef.current) return;
            setLoading(false);
            audio = new Audio(url);
            audio.dataset.chunk = String(i);
            audioRef.current = audio;
          }
          if (chunks[i + 1]) urlFor(chunks[i + 1].text).catch(() => {}); // bir sonrakini hazırla
          await new Promise<void>((resolve, reject) => {
            audio.onended = () => resolve();
            audio.onerror = () => reject(new Error("Ses çalınamadı"));
            audio.play().catch(reject);
          });
          // Bir sonraki parçaya geçerken dinleme süresi aktif sayılsın
          window.dispatchEvent(new Event("study:active"));
        }
        if (run === runRef.current) {
          setPlaying(false);
          setFinished(true);
          setPosition(-1);
          audioRef.current = null;
        }
      } catch (err) {
        if (run !== runRef.current) return;
        setPlaying(false);
        setLoading(false);
        if ((err as Error).name !== "NotAllowedError") console.warn("Metin okunamadı:", err);
      }
    },
    [chunks, position, urlFor],
  );

  const restart = useCallback(() => {
    audioRef.current = null;
    void play(0);
  }, [play]);

  /** Bir paragrafın ilk parçasından başla. */
  const playParagraph = useCallback(
    (paragraph: number) => {
      const i = chunks.findIndex((c) => c.paragraph === paragraph);
      if (i >= 0) void play(i);
    },
    [chunks, play],
  );

  const setRate = useCallback(
    (v: number) => {
      pause();
      audioRef.current = null;
      setRateState(v);
      localStorage.setItem(RATE_KEY, String(v));
    },
    [pause],
  );

  // Başka bir ses başlayınca dur
  useEffect(() => {
    const onOther = (e: Event) => {
      if ((e as CustomEvent<symbol>).detail !== idRef.current) pause();
    };
    window.addEventListener(STOP_OTHERS, onOther);
    return () => window.removeEventListener(STOP_OTHERS, onOther);
  }, [pause]);

  // Ekrandan çıkınca sesi durdur ve önbelleği boşalt
  useEffect(() => {
    const store = cache.current;
    const runs = runRef;
    const audio = audioRef;
    return () => {
      runs.current++;
      audio.current?.pause();
      for (const p of store.values()) p.then((url) => URL.revokeObjectURL(url)).catch(() => {});
      store.clear();
    };
  }, []);

  return {
    play,
    pause,
    restart,
    playParagraph,
    playing,
    loading,
    finished,
    /** Şu an okunan paragraf; yoksa -1 */
    paragraph: position >= 0 ? (chunks[position]?.paragraph ?? -1) : -1,
    progress: { current: position >= 0 ? (chunks[position]?.paragraph ?? 0) + 1 : 0, total: paragraphs.length },
    rate,
    setRate,
  };
}
