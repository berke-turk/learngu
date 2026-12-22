"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useFillLang, useTargetLanguage, useT } from "@/components/i18n-provider";
import { WhisperRecognition, whisperReady } from "@/lib/live-engines/whisper-recognition";
import { IS_MOBILE_APP } from "@/lib/platform";

// Web Speech API tipleri TypeScript'in DOM kütüphanesinde yok; kullandığımız kadarını tanımla.
type RecognitionResult = { isFinal: boolean; 0: { transcript: string } };
type RecognitionEvent = {
  resultIndex: number;
  results: ArrayLike<RecognitionResult>;
};
type RecognitionErrorEvent = { error: string };
interface Recognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: RecognitionEvent) => void) | null;
  onerror: ((e: RecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}
type RecognitionCtor = new () => Recognition;

function getCtor(): RecognitionCtor | undefined {
  if (typeof window === "undefined") return undefined;
  // Masaüstü uygulamasında (Electron) tarayıcının konuşma tanıması çalışmaz (Google sunucusu gerekir): yalnızca Whisper
  if (navigator.userAgent.includes("Electron")) return undefined;
  const w = window as unknown as {
    SpeechRecognition?: RecognitionCtor;
    webkitSpeechRecognition?: RecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
}

/** Mikrofon varsa Whisper indirilebilir; tarayıcının kendi tanıması şart değil. */
const canListen = () => Boolean(getCtor()) || (!IS_MOBILE_APP && Boolean(navigator.mediaDevices?.getUserMedia));

const noopSubscribe = () => () => {};

/**
 * Konuşma tanıma (öğrenilen dilde: en-US, fr-FR ...). Whisper inmişse bilgisayarda çalışır ve ses dışarı çıkmaz;
 * inmemişse tarayıcının kendi tanıması, telefonda telefonunki. Konuşulanlar `onText` ile canlı olarak bildirilir:
 * `final` kesinleşmiş metin, `interim` henüz kesinleşmemiş kısım.
 */
export function useSpeechRecognition(onText: (final: string, interim: string) => void) {
  const messages = useT().speech;
  const lang = useTargetLanguage().bcp47;
  const fill = useFillLang();
  const fillRef = useRef(fill);
  useEffect(() => {
    fillRef.current = fill;
  });
  const messagesRef = useRef(messages);
  useEffect(() => {
    messagesRef.current = messages;
  });
  const supported = useSyncExternalStore(
    noopSubscribe,
    canListen,
    () => false,
  );
  const [listening, setListening] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const recRef = useRef<Recognition | null>(null);
  const finalRef = useRef("");
  const onTextRef = useRef(onText);

  useEffect(() => {
    onTextRef.current = onText;
  });

  /** Motor seçilirken (kısa bir istek) durdurulursa başlatma */
  const attemptRef = useRef(0);
  useEffect(
    () => () => {
      attemptRef.current++;
      recRef.current?.abort();
    },
    [],
  );

  const start = useCallback(async () => {
    if (recRef.current) return;
    const attempt = ++attemptRef.current;
    setError(null);
    finalRef.current = "";
    setListening(true);
    const Ctor = !IS_MOBILE_APP && (await whisperReady()) ? (WhisperRecognition as unknown as RecognitionCtor) : getCtor();
    if (attempt !== attemptRef.current || recRef.current) return;
    if (!Ctor) {
      setListening(false);
      setError(messagesRef.current.errors["whisper-missing"]);
      return;
    }

    const rec = new Ctor();
    rec.lang = lang;
    rec.continuous = true;
    rec.interimResults = true;
    rec.onresult = (e) => {
      let interim = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) finalRef.current += r[0].transcript;
        else interim += r[0].transcript;
      }
      onTextRef.current(finalRef.current, interim);
    };
    rec.onerror = (e) => {
      if (e.error !== "no-speech" && e.error !== "aborted") {
        const m = messagesRef.current;
        setError(fillRef.current(m.errors[e.error] ?? m.generic(e.error)));
      }
    };
    rec.onend = () => {
      recRef.current = null;
      setListening(false);
    };

    recRef.current = rec;
    rec.start();
  }, [lang]);

  const stop = useCallback(() => {
    if (recRef.current) return recRef.current.stop();
    attemptRef.current++;
    setListening(false);
  }, []);

  return { supported, listening, error, start, stop };
}
