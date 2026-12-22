import "server-only";
import { AIError } from "@/lib/ai";
import { getLive, livePrompt, toLiveDTO } from "@/lib/live";
import type { LiveConnection } from "@/lib/live-types";
import { buildRealtimeInstructions } from "@/lib/prompts/live";
import { allApis, liveSettings } from "@/lib/settings";
import { getTargetLanguage } from "@/lib/target-languages";

/**
 * Canlı ses API'lerine bağlantı (docs/yol-haritasi/12-canli-konusma.md):
 * - OpenAI Realtime: tarayıcının WebRTC teklifi (SDP) sunucudan geçer; anahtar tarayıcıya gitmez.
 * - Gemini Live: sunucu tek kullanımlık, kısa ömürlü bir belirteç alır; tarayıcı WebSocket'e onunla bağlanır.
 * Belgeler: developers.openai.com/api/docs/guides/realtime-webrtc, ai.google.dev/gemini-api/docs/live-api
 */
const TIMEOUT_MS = 20_000;

/** Öğrenci düşünürken sözü kesilmesin: iki API'de de uzun bekleme seçilir. */
const GEMINI_SILENCE_MS = 1300;
/** Konuşma dökümü: ilki kabul edilmezse ikincisi denenir. */
const OPENAI_TRANSCRIBERS = ["gpt-transcribe", "gpt-realtime-whisper"] as const;

function failure(status: number, message: string) {
  const kind =
    status === 401 || status === 403 || /api key not valid/i.test(message)
      ? "invalid_key"
      : status === 402 || /insufficient_quota|exceeded your current quota|billing/i.test(message)
        ? "no_credit"
        : status === 429
          ? "rate_limit"
          : "api";
  return new AIError(`${status}: ${message}`, kind);
}

async function send(url: string, init: RequestInit) {
  try {
    return await fetch(url, { ...init, signal: AbortSignal.timeout(TIMEOUT_MS) });
  } catch (err) {
    throw new AIError(`API'ye ulaşılamadı: ${(err as Error).message}`, "connection");
  }
}

const errorText = async (res: Response) => {
  const text = await res.text().catch(() => "");
  try {
    return (JSON.parse(text) as { error?: { message?: string } }).error?.message ?? res.statusText;
  } catch {
    return text.slice(0, 200) || res.statusText;
  }
};

export async function connectLive(id: number, sdp: string | undefined): Promise<LiveConnection> {
  const c = await getLive(id);
  const { engine, models } = liveSettings();
  if (engine === "local") throw new AIError("Canlı ses servisi seçili değil", "config");
  const key = allApis()[engine].key;
  if (!key) throw new AIError("Anahtar yok", "config");
  const { system, profile, scenario } = await livePrompt(c.scenario);
  const instructions = buildRealtimeInstructions(system, toLiveDTO(c).messages);
  const lang = getTargetLanguage(profile.targetLanguage);
  const male = /^[ab]m_/.test(scenario.voice);

  if (engine === "gemini") {
    const now = Date.now();
    const res = await send("https://generativelanguage.googleapis.com/v1beta/auth_tokens", {
      method: "POST",
      headers: { "x-goog-api-key": key, "Content-Type": "application/json" },
      body: JSON.stringify({
        uses: 1,
        expireTime: new Date(now + 60 * 60_000).toISOString(),
        newSessionExpireTime: new Date(now + 60_000).toISOString(),
      }),
    });
    if (!res.ok) throw failure(res.status, await errorText(res));
    const { name } = (await res.json()) as { name?: string };
    if (!name) throw new AIError("Belirteç alınamadı", "api");
    return {
      engine,
      url: `wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContentConstrained?access_token=${encodeURIComponent(name)}`,
      setup: {
        model: `models/${models.gemini}`,
        generationConfig: {
          responseModalities: ["AUDIO"],
          speechConfig: {
            languageCode: lang.bcp47,
            voiceConfig: { prebuiltVoiceConfig: { voiceName: male ? "Puck" : "Kore" } },
          },
        },
        systemInstruction: { parts: [{ text: instructions }] },
        inputAudioTranscription: { languageCodes: [lang.bcp47] },
        outputAudioTranscription: {},
        contextWindowCompression: { slidingWindow: {} },
        realtimeInputConfig: { automaticActivityDetection: { silenceDurationMs: GEMINI_SILENCE_MS } },
      },
    };
  }

  if (!sdp?.startsWith("v=0")) throw new AIError("SDP eksik", "api");
  for (const [i, transcriber] of OPENAI_TRANSCRIBERS.entries()) {
    const form = new FormData();
    form.set("sdp", sdp);
    form.set(
      "session",
      JSON.stringify({
        type: "realtime",
        model: models.openai,
        instructions,
        output_modalities: ["audio"],
        audio: {
          input: {
            noise_reduction: { type: "near_field" },
            // Anlamsal bitiş algılama, "low": öğrenci cümle ortasında düşünürken daha uzun bekler
            turn_detection: { type: "semantic_vad", eagerness: "low" },
            transcription:
              transcriber === "gpt-transcribe"
                ? { model: transcriber, languages: [lang.code] }
                : { model: transcriber, language: lang.code },
          },
          output: { voice: male ? "cedar" : "marin" },
        },
      }),
    );
    const res = await send("https://api.openai.com/v1/realtime/calls", { method: "POST", headers: { Authorization: `Bearer ${key}` }, body: form });
    if (res.ok) return { engine, sdp: await res.text() };
    const message = await errorText(res);
    if (res.status === 400 && /transcri/i.test(message) && i + 1 < OPENAI_TRANSCRIBERS.length) continue;
    throw failure(res.status, message);
  }
  throw new AIError("Bağlanamadı", "api");
}
