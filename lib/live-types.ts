import type { LiveEngine } from "@/lib/ai-config";
import type { ChatMessage } from "@/lib/coach-types";

/** Canlı konuşma: istemci ve sunucu arasında paylaşılan tipler (sunucu importu yok). */

export type LiveSummary = {
  seconds: number;
  words: number;
  newWords: { word: string; meaningTr: string; example: string; added: boolean }[];
};

export type LiveDTO = {
  id: number;
  scenario: string;
  messages: ChatMessage[];
  createdAt: string;
  /** null: henüz bitirilmedi ya da özeti çıkarılmadı */
  summary: LiveSummary | null;
  /** Denetlenmeyi bekleyen öğrenci mesajı sayısı */
  pending: number;
};

/** Sohbeti başlatırken ekranın bilmesi gerekenler */
export type LiveConfig = {
  engine: LiveEngine;
  model: string | null;
  /** Yerel motorda konuşma tanıma modeli; telefonda null (telefonun kendi tanıması) */
  stt: { status: "missing" | "downloading" | "ready" | "error"; percent: number } | null;
};

/** API motorunun bağlantı bilgisi: anahtarın kendisi tarayıcıya hiç gitmez */
export type LiveConnection =
  | { engine: "openai"; sdp: string }
  | { engine: "gemini"; url: string; setup: Record<string, unknown> };

/** Bir sohbette saklanan en fazla mesaj */
export const MAX_LIVE_MESSAGES = 400;
