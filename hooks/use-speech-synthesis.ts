"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useTargetLanguage } from "@/components/i18n-provider";

const AUTO_KEY = "speak.autoRead";
/** Bir ses çalmaya başlayınca diğer tüm okuyucular sussun (iki ses üst üste binmesin). */
const STOP_OTHERS = "tts:stop-others";
const RATE_KEY = "speak.rate";

/** Cihazın (işletim sistemi/tarayıcı) bu dil için en iyi sesi: "Natural/Neural" sesler önce. */
export function pickDeviceVoice(lang: string): SpeechSynthesisVoice | null {
  if (typeof window === "undefined" || !window.speechSynthesis) return null;
  const base = lang.split("-")[0].toLowerCase();
  const voices = window.speechSynthesis
    .getVoices()
    .filter((v) => v.lang.toLowerCase().replace("_", "-").startsWith(base));
  if (!voices.length) return null;
  const score = (v: SpeechSynthesisVoice) =>
    (/natural|neural|online|premium|enhanced/i.test(v.name) ? 4 : 0) +
    (v.lang.toLowerCase() === lang.toLowerCase() ? 2 : 0) +
    (v.localService ? 1 : 0);
  return [...voices].sort((a, b) => score(b) - score(a))[0];
}

function subscribeVoices(cb: () => void) {
  if (typeof window === "undefined" || !window.speechSynthesis) return () => {};
  window.speechSynthesis.addEventListener("voiceschanged", cb);
  return () => window.speechSynthesis.removeEventListener("voiceschanged", cb);
}

/** Cihazda bu dil için ses var mı (sesler geç yüklenir, değişince güncellenir). */
export function useDeviceVoiceAvailable(lang: string) {
  return useSyncExternalStore(
    subscribeVoices,
    () => Boolean(pickDeviceVoice(lang)),
    () => true,
  );
}

/**
 * Sesli okuma. İngilizce: sunucudaki Kokoro yapay zekâ sesi (/api/tts); tarayıcının kendi İngilizce
 * sesine bilerek düşülmez (telaffuzu kötü, yanlış öğretir). Diğer diller: Kokoro'da henüz yok,
 * cihazın kendi sesi (speechSynthesis) kullanılır.
 * `voice`: Kokoro ses adı (senaryoya göre değişir; cihaz sesinde yok sayılır).
 */
export function useSpeechSynthesis(voice?: string) {
  const target = useTargetLanguage();
  const device = target.code !== "en";
  const deviceVoice = useDeviceVoiceAvailable(target.bcp47);
  const [speakingText, setSpeakingText] = useState<string | null>(null);
  const [loadingText, setLoadingText] = useState<string | null>(null);
  // Ayarlar tarayıcıda saklanır. Bu hook yalnızca istemcide açılan sohbet ekranında kullanılıyor.
  const [autoRead, setAutoReadState] = useState(
    () => typeof window === "undefined" || localStorage.getItem(AUTO_KEY) !== "false",
  );
  const [rate, setRateState] = useState(
    () => (typeof window !== "undefined" && Number(localStorage.getItem(RATE_KEY))) || 0.95,
  );

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const requestRef = useRef<AbortController | null>(null);
  const urlCache = useRef(new Map<string, string>());

  const stop = useCallback(() => {
    if (typeof window !== "undefined" && window.speechSynthesis?.speaking) window.speechSynthesis.cancel();
    requestRef.current?.abort();
    requestRef.current = null;
    audioRef.current?.pause();
    audioRef.current = null;
    setSpeakingText(null);
    setLoadingText(null);
  }, []);

  const idRef = useRef(Symbol("tts"));
  useEffect(() => {
    const onOther = (e: Event) => {
      if ((e as CustomEvent<symbol>).detail !== idRef.current) stop();
    };
    window.addEventListener(STOP_OTHERS, onOther);
    return () => window.removeEventListener(STOP_OTHERS, onOther);
  }, [stop]);

  // Ekrandan çıkınca sesi durdur. Kontrol bir sonraki tick'e bırakılıyor: React geliştirme
  // modunda bileşeni bir kez söküp hemen geri takıyor; o sahte sökme sesi kesmesin.
  const mountedRef = useRef(false);
  useEffect(() => {
    mountedRef.current = true;
    const cache = urlCache.current;
    return () => {
      mountedRef.current = false;
      setTimeout(() => {
        if (mountedRef.current) return;
        stop();
        for (const url of cache.values()) URL.revokeObjectURL(url);
        cache.clear();
      }, 0);
    };
  }, [stop]);

  const speak = useCallback(
    /**
     * voiceOverride: bu okuma için farklı bir Kokoro sesi (ör. seçili metnin bulunduğu sohbetin sesi).
     * speedOverride: yalnızca bu okuma için hız (ör. "yavaş dinle"); kayıtlı hız ayarı değişmez.
     */
    async (text: string, voiceOverride?: string, speedOverride?: number) => {
      const v = voiceOverride ?? voice;
      const speed = speedOverride ?? rate;
      stop();
      window.dispatchEvent(new CustomEvent(STOP_OTHERS, { detail: idRef.current }));
      setSpeakingText(text);
      if (device) {
        const synth = window.speechSynthesis;
        if (!synth) return setSpeakingText(null);
        const u = new SpeechSynthesisUtterance(text);
        u.lang = target.bcp47;
        const dv = pickDeviceVoice(target.bcp47);
        if (dv) u.voice = dv;
        u.rate = speed;
        u.onend = u.onerror = () => setSpeakingText((t) => (t === text ? null : t));
        synth.speak(u);
        return;
      }
      const key = `${v}|${speed}|${text}`;
      try {
        let url = urlCache.current.get(key);
        if (!url) {
          setLoadingText(text);
          const controller = new AbortController();
          requestRef.current = controller;
          const res = await fetch("/api/tts", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text, voice: v, speed }),
            signal: controller.signal,
          });
          if (!res.ok) throw new Error(`TTS ${res.status}`);
          url = URL.createObjectURL(await res.blob());
          urlCache.current.set(key, url);
          setLoadingText(null);
        }
        const audio = new Audio(url);
        audioRef.current = audio;
        audio.onended = () => setSpeakingText((t) => (t === text ? null : t));
        await audio.play();
      } catch (err) {
        setLoadingText(null);
        setSpeakingText((t) => (t === text ? null : t));
        const name = (err as Error).name;
        if (name === "AbortError") return; // kullanıcı durdurdu
        // NotAllowedError: tarayıcı, sayfaya henüz dokunulmadan ses çalmaya izin vermiyor (otomatik okuma).
        // Ses önbellekte kalır; 🔊'ye basınca hemen çalar.
        if (name !== "NotAllowedError") console.warn("Yapay zekâ sesi çalınamadı:", err);
      }
    },
    [voice, rate, stop, device, target.bcp47],
  );

  const setAutoRead = useCallback((v: boolean) => {
    setAutoReadState(v);
    localStorage.setItem(AUTO_KEY, String(v));
  }, []);

  const setRate = useCallback((v: number) => {
    setRateState(v);
    localStorage.setItem(RATE_KEY, String(v));
  }, []);

  return {
    supported: !device || deviceVoice,
    deviceVoiceMissing: device && !deviceVoice,
    speak,
    stop,
    speakingText,
    loadingText,
    autoRead,
    setAutoRead,
    rate,
    setRate,
  };
}
