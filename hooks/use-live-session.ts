"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useTargetLanguage } from "@/components/i18n-provider";
import { useSpeechSynthesis } from "@/hooks/use-speech-synthesis";
import { api } from "@/lib/api-client";
import type { ChatMessage } from "@/lib/coach-types";
import { createGeminiSession } from "@/lib/live-engines/gemini";
import { createLocalSession } from "@/lib/live-engines/local";
import { createOpenAISession } from "@/lib/live-engines/openai";
import { createPhoneSession } from "@/lib/live-engines/phone";
import type { LiveEvents, LiveSession, LiveState } from "@/lib/live-engines/types";
import type { LiveConfig, LiveConnection, LiveDTO } from "@/lib/live-types";
import { IS_MOBILE_APP } from "@/lib/platform";
import { splitSentences } from "@/lib/sentences";

export type LivePrefs = { silenceMs: number; pushToTalk: boolean };

/** API motorlarında dökümü saklama sıklığı */
const SAVE_MS = 1500;

/** Seçili motoru çalıştırır, dökümü saklar, konuşma süresini sayar. */
export function useLiveSession(live: LiveDTO, config: LiveConfig, prefs: LivePrefs, voice?: string) {
  const tts = useSpeechSynthesis(voice);
  const { bcp47 } = useTargetLanguage();
  const [state, setState] = useState<LiveState>("connecting");
  const [messages, setMessages] = useState<ChatMessage[]>(live.messages);
  const [error, setError] = useState<Parameters<LiveEvents["onError"]>[0] | null>(null);
  const [seconds, setSeconds] = useState(0);
  const levelRef = useRef(0);
  const sessionRef = useRef<LiveSession | null>(null);
  const messagesRef = useRef(live.messages);
  const saveRef = useRef<{ timer: number; job: Promise<unknown> }>({ timer: 0, job: Promise.resolve() });
  const ttsRef = useRef(tts);
  useEffect(() => {
    ttsRef.current = tts;
  });

  const url = `/api/live/${live.id}`;
  const local = config.engine === "local";

  const saveNow = useCallback(() => {
    window.clearTimeout(saveRef.current.timer);
    const body = JSON.stringify({ messages: messagesRef.current.map(({ role, content }) => ({ role, content })) });
    // Sırayla: gecikmiş eski bir kayıt yenisinin üstüne yazmasın
    saveRef.current.job = saveRef.current.job.then(() => api(url, { method: "PUT", body })).catch((e: Error) => console.warn("[live]", e.message));
    return saveRef.current.job;
  }, [url]);

  const start = useCallback(async () => {
    await sessionRef.current?.stop();
    setError(null);
    setState("connecting");
    const on: LiveEvents = {
      onState: (s) => {
        setState(s);
        if (s === "hearing" || s === "listening") setError((e) => (e?.fatal ? e : null));
        // Ekrana dokunulmadan da çalışma süresi sayılsın (hooks/use-study-timer.ts)
        window.dispatchEvent(new Event("study:active"));
      },
      onLevel: (l) => (levelRef.current = l),
      onMessages: (m) => {
        messagesRef.current = m;
        setMessages(m);
        if (local) return;
        window.clearTimeout(saveRef.current.timer);
        saveRef.current.timer = window.setTimeout(saveNow, SAVE_MS);
      },
      onError: (e) => {
        setError(e);
        if (e.fatal) setState("ended");
      },
    };

    // Uzun cevap cümle cümle okunur: ilk ses çabuk gelir, sıradaki bu arada hazırlanır
    let speaking = 0;
    const say = async (text: string) => {
      const mine = ++speaking;
      const parts = splitSentences(text);
      if (!ttsRef.current.supported) {
        // Bu dil için ses yok: okuyacak kadar bekle
        await new Promise((r) => setTimeout(r, 900 + text.length * 55));
        return;
      }
      for (const [i, part] of parts.entries()) {
        if (mine !== speaking) return;
        if (parts[i + 1]) setTimeout(() => mine === speaking && ttsRef.current.prefetch(parts[i + 1]), 50);
        // Bazı tarayıcı sesleri bittiğini bildirmez: takılıp kalma
        let timer = 0;
        await Promise.race([
          ttsRef.current.speak(part),
          new Promise<void>((r) => (timer = window.setTimeout(r, 10_000 + part.length * 140))),
        ]);
        window.clearTimeout(timer);
      }
    };
    const hush = () => {
      speaking++;
      ttsRef.current.stop();
    };
    const reply = async (text: string) =>
      (await api<LiveDTO>(`${url}/reply`, { method: "POST", body: JSON.stringify({ text }) })).messages;
    const connect = (sdp?: string) => api<LiveConnection>(`${url}/connect`, { method: "POST", body: JSON.stringify({ sdp }) });

    const seed = messagesRef.current;
    const session =
      config.engine === "openai"
        ? createOpenAISession(seed, connect, on)
        : config.engine === "gemini"
          ? createGeminiSession(seed, connect, on)
          : IS_MOBILE_APP
            ? createPhoneSession(seed, { say, hush, reply, lang: bcp47 }, on)
            : createLocalSession(
                seed,
                {
                  say,
                  hush,
                  reply,
                  ...prefs,
                  transcribe: async (wav) =>
                    (await api<{ text: string }>("/api/stt", { method: "POST", body: wav, headers: { "Content-Type": "audio/wav" } })).text,
                },
                on,
              );
    sessionRef.current = session;
    await session.start();
  }, [bcp47, config.engine, local, prefs, saveNow, url]);

  // Konuşma süresi: duraklatılınca ve bağlantı yokken sayılmaz
  const running = !["connecting", "paused", "ended"].includes(state);
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [running]);

  // Ekrandan çıkılınca mikrofon kapansın
  // (bir tick beklenir: React geliştirme modunda bileşeni söküp hemen geri takar)
  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
    const pending = saveRef.current;
    return () => {
      mounted.current = false;
      setTimeout(() => {
        if (mounted.current) return;
        void sessionRef.current?.stop();
        if (pending.timer && !local) void saveNow();
      }, 0);
    };
  }, [local, saveNow]);

  const finish = useCallback(async () => {
    await sessionRef.current?.stop();
    setState("ended");
    if (!local) await saveNow();
  }, [local, saveNow]);

  return {
    state,
    messages,
    error,
    seconds,
    levelRef,
    noVoice: local && !tts.supported,
    start,
    finish,
    interrupt: () => sessionRef.current?.interrupt(),
    setPaused: (p: boolean) => sessionRef.current?.setPaused(p),
    hold: (down: boolean) => sessionRef.current?.hold?.(down),
  };
}
