import "server-only";
import { z } from "zod";
import { AIError, type ChatTurn } from "@/lib/ai";
import { openAISettings } from "@/lib/settings";

/**
 * OpenAI uyumlu sohbet API'leri: ChatGPT (OpenAI), Gemini (Google'ın OpenAI uyumlu uç noktası),
 * OpenRouter, Ollama, LM Studio ... Hepsi aynı /chat/completions biçimini konuşur.
 * Cevap JSON şemasıyla istenir; sağlayıcı şemayı desteklemezse JSON modu + şema prompt'ta.
 */

export const OPENAI_PRESETS = {
  openai: {
    label: "ChatGPT (OpenAI)",
    baseUrl: "https://api.openai.com/v1",
    model: "gpt-5-mini",
    keyUrl: "platform.openai.com",
  },
  gemini: {
    label: "Gemini (Google)",
    baseUrl: "https://generativelanguage.googleapis.com/v1beta/openai",
    model: "gemini-2.5-flash",
    keyUrl: "aistudio.google.com",
  },
  custom: { label: "OpenAI uyumlu (OpenRouter, Ollama, LM Studio…)", baseUrl: "", model: "", keyUrl: "" },
} as const;

export type OpenAIPreset = keyof typeof OPENAI_PRESETS;

type ChatResponse = {
  choices?: { message?: { content?: string | null; refusal?: string | null }; finish_reason?: string }[];
  error?: { message?: string };
};

function stripFences(text: string) {
  return text
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "")
    .trim();
}

const RETRYABLE_STATUSES = new Set([429, 500, 502, 503, 504, 529]);
const BACKOFF_MS = [1200, 2800];
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

function parseRetryAfterMs(headers: Headers): number | null {
  const raw = headers.get("retry-after");
  if (!raw) return null;
  const sec = Number(raw);
  if (Number.isFinite(sec) && sec > 0) return Math.min(sec * 1000, 10_000);
  const dateMs = Date.parse(raw);
  if (Number.isFinite(dateMs) && dateMs > Date.now()) return Math.min(dateMs - Date.now(), 10_000);
  return null;
}

export async function callOpenAICompat<S extends z.ZodType>(opts: {
  system?: string;
  history: ChatTurn[];
  prompt: string;
  schema: S;
  maxTokens: number;
}): Promise<z.infer<S>> {
  const cfg = openAISettings();
  if (!cfg.baseUrl || !cfg.model)
    throw new AIError("API adresi ya da model adı tanımlı değil. Kurulum ekranından ekle.", "config");
  const jsonSchema = z.toJSONSchema(opts.schema, { target: "draft-7" }) as Record<string, unknown>;
  const official = cfg.baseUrl.includes("api.openai.com");

  const request = async (mode: "schema" | "json", modelOverride?: string) => {
    const model = modelOverride ?? cfg.model;
    const system =
      mode === "schema"
        ? opts.system
        : `${opts.system ?? ""}\n\nAnswer with ONE JSON object that matches this JSON schema exactly:\n${JSON.stringify(jsonSchema)}`;
    let lastNetworkErr: unknown;
    for (let attempt = 0; attempt <= BACKOFF_MS.length; attempt++) {
      try {
        const res = await fetch(`${cfg.baseUrl.replace(/\/+$/, "")}/chat/completions`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(cfg.key ? { Authorization: `Bearer ${cfg.key}` } : {}),
          },
          body: JSON.stringify({
            model,
            messages: [
              ...(system ? [{ role: "system", content: system }] : []),
              ...opts.history,
              { role: "user", content: opts.prompt },
            ],
            response_format:
              mode === "schema"
                ? { type: "json_schema", json_schema: { name: "response", schema: jsonSchema, strict: false } }
                : { type: "json_object" },
            // OpenAI'nin yeni modelleri max_tokens yerine max_completion_tokens ister
            ...(official
              ? { max_completion_tokens: Math.max(opts.maxTokens, 4000) }
              : { max_tokens: Math.max(opts.maxTokens, 4000) }),
          }),
          signal: AbortSignal.timeout(180_000),
        });
        const body = (await res.json().catch(() => ({}))) as ChatResponse;
        if (!RETRYABLE_STATUSES.has(res.status) || attempt === BACKOFF_MS.length) {
          return { res, body };
        }
        await wait(parseRetryAfterMs(res.headers) ?? BACKOFF_MS[attempt]);
      } catch (err) {
        lastNetworkErr = err;
        if (attempt === BACKOFF_MS.length) {
          throw new AIError(`Ağ hatası: ${err instanceof Error ? err.message : String(err)}`, "network");
        }
        await wait(BACKOFF_MS[attempt]);
      }
    }
    throw new AIError(`Ağ hatası: ${String(lastNetworkErr)}`, "network");
  };

  let { res, body } = await request("schema");
  // Şemalı cevabı desteklemeyen sağlayıcılar (bazı yerel sunucular) 400 döner: JSON moduna düş
  if (res.status === 400) ({ res, body } = await request("json"));
  // Gemini geçici yoğunluk (503/529) verirse hafif modele tek seferlik yedek geçiş dene
  const isGemini = cfg.baseUrl.includes("generativelanguage.googleapis.com");
  if (isGemini && (res.status === 503 || res.status === 529) && cfg.model !== "gemini-2.5-flash-lite") {
    ({ res, body } = await request("schema", "gemini-2.5-flash-lite"));
    if (res.status === 400) ({ res, body } = await request("json", "gemini-2.5-flash-lite"));
  }
  if (!res.ok) {
    const msg = body.error?.message ?? res.statusText;
    const kind =
      res.status === 401 || res.status === 403
        ? "config"
        : res.status === 429
          ? "rate_limit"
          : res.status === 503 || res.status === 529
            ? "overload"
            : res.status === 500 || res.status === 502 || res.status === 504
              ? "network"
              : "parse";
    throw new AIError(`API hatası (${res.status}): ${msg}`, kind);
  }

  const choice = body.choices?.[0];
  if (choice?.message?.refusal) throw new AIError("Model bu isteği yanıtlamadı (refusal).", "refusal");
  if (choice?.finish_reason === "length") throw new AIError("Cevap token sınırında kesildi.", "max_tokens");
  const text = choice?.message?.content;
  if (!text) throw new AIError("API boş cevap döndü.", "parse");

  let parsed: unknown;
  try {
    parsed = JSON.parse(stripFences(text));
  } catch {
    throw new AIError("Cevap JSON değil.", "parse");
  }
  const result = opts.schema.safeParse(parsed);
  if (!result.success) throw new AIError("Cevap beklenen JSON şemasına uymadı.", "parse");
  return result.data;
}
