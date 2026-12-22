import type { ChatMessage } from "@/lib/coach-types";

/**
 * Canlı konuşma motorlarının ortak arayüzü. Ekran (app/live/live-call.tsx) hangi motorun çalıştığını bilmez.
 * Motorlar React'ten bağımsızdır; tarayıcıda çalışır.
 */
export type LiveState = "connecting" | "listening" | "hearing" | "thinking" | "speaking" | "paused" | "ended";

export type LiveEvents = {
  onState: (state: LiveState) => void;
  /** 0–1 arası anlık ses düzeyi (mikrofon ya da koç) */
  onLevel: (level: number) => void;
  /** Güncel döküm; son satır henüz kesinleşmemiş olabilir */
  onMessages: (messages: ChatMessage[]) => void;
  /** key: lib/i18n → live.errors; yoksa mesajın kendisi gösterilir. fatal: bağlantı bitti, yeniden bağlanmak gerekir */
  onError: (error: { key?: LiveErrorKey; message?: string; fatal: boolean }) => void;
};

export type LiveErrorKey = "micDenied" | "micMissing" | "micFailed" | "disconnected" | "notHeard" | "transcript";

export interface LiveSession {
  /** Kullanıcı hareketi (tıklama) içinde çağrılır: tarayıcı sesi ve mikrofonu ancak böyle açar */
  start(): Promise<void>;
  /** Koçun sözünü kes, dinlemeye geç */
  interrupt(): void;
  setPaused(paused: boolean): void;
  /** Bas-konuş: basılıyken kaydet, bırakınca gönder. Yalnızca yerel motorda */
  hold?(down: boolean): void;
  stop(): Promise<void>;
}

export function micErrorKey(err: unknown): LiveErrorKey {
  const name = (err as Error)?.name;
  return name === "NotAllowedError" || name === "SecurityError" ? "micDenied" : name === "NotFoundError" ? "micMissing" : "micFailed";
}
