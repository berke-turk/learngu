"use client";

import { useEffect } from "react";
import type { BlockKey } from "@/lib/blocks";

const TICK_MS = 60_000;
/** Son etkileşimden bu kadar süre sonra "aktif değil" sayılır (okuma/dinleme payı dahil). */
const IDLE_MS = 3 * 60_000;

/**
 * Bu sayfada geçirilen aktif süreyi StudySession'a yazar: sekme görünürken ve
 * kullanıcı son 3 dakikada bir şey yaptıysa dakikada bir +1 dk.
 */
export function useStudyTimer(block: BlockKey) {
  useEffect(() => {
    let lastActive = Date.now();
    const mark = () => {
      lastActive = Date.now();
    };
    // Ses çalmaya başlaması ve okunan metinde paragraf geçişi de aktiflik sayılır (dinlerken dokunmuyorsun).
    const events = ["pointerdown", "keydown", "scroll", "touchstart", "tts:stop-others", "study:active"] as const;
    events.forEach((e) => window.addEventListener(e, mark, { passive: true }));

    const id = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      if (Date.now() - lastActive > IDLE_MS) return;
      fetch("/api/study", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ block }),
        keepalive: true,
      }).catch(() => {});
    }, TICK_MS);

    return () => {
      window.clearInterval(id);
      events.forEach((e) => window.removeEventListener(e, mark));
    };
  }, [block]);
}
