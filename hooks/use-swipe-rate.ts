"use client";

import { useRef, useState } from "react";

const THRESHOLD = 90;

/**
 * Dokunmatik ekranda kartı kaydırarak puanlama (sola: Tekrar, sağa: İyi). Fikir: korayaclan, PR #8.
 * Yalnızca parmakla ve yalnızca cevap görüldükten sonra çalışır: farede sürüklemek metin seçmek içindir
 * (seç → dinle/çevir), cevabı görmeden puanlamak da tekrarı bozar.
 */
export function useSwipeRate(enabled: boolean, onSwipe: (dir: "left" | "right") => void) {
  const start = useRef<{ x: number; y: number; axis: "x" | "y" | null } | null>(null);
  const [dx, setDx] = useState(0);

  const end = (commit: boolean) => {
    const horizontal = start.current?.axis === "x";
    start.current = null;
    if (commit && horizontal && Math.abs(dx) >= THRESHOLD) onSwipe(dx < 0 ? "left" : "right");
    setDx(0);
  };

  return {
    dx,
    /** -1 … 1: eşiğe ne kadar yaklaşıldı */
    ratio: Math.max(-1, Math.min(1, dx / THRESHOLD)),
    handlers: {
      onPointerDown: (e: React.PointerEvent) => {
        if (enabled && e.pointerType === "touch") start.current = { x: e.clientX, y: e.clientY, axis: null };
      },
      onPointerMove: (e: React.PointerEvent) => {
        const s = start.current;
        if (!s) return;
        const x = e.clientX - s.x;
        const y = e.clientY - s.y;
        if (!s.axis && Math.hypot(x, y) > 10) s.axis = Math.abs(x) > Math.abs(y) * 1.2 ? "x" : "y";
        if (s.axis === "x") setDx(x);
      },
      onPointerUp: () => end(true),
      onPointerCancel: () => end(false),
    },
  };
}
