import "server-only";
import { z } from "zod";
import { AIError, type ChatTurn } from "@/lib/ai";
import { openAISettings } from "@/lib/settings";

/**
 * OpenAI uyumlu sohbet API'leri: ChatGPT (OpenAI), Gemini (Google'ın OpenAI uyumlu uç noktası),
 * OpenRouter, Ollama, LM Studio ... Hepsi aynı /chat/completions biçimini konuşur.
 * Cevap JSON şemasıyla istenir; sağlayıcı şemayı desteklemezse JSON modu + şema prompt'ta.
 */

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

/** Geçici hatalar: sunucu yoğun ya da hız sınırı. Kısa bir beklemeyle iki kez daha denenir (korayaclan, PR #6). */
const RETRYABLE = new Set([429, 500, 502, 503, 504, 529]);
const BACKOFF_MS = [1200, 2800];
const MAX_WAIT_MS = 10_000;

function retryAfterMs(headers: Headers): number | null {
  const raw = headers.get("retry-after");
  if (!raw) return null;
  const ms = Number.isFinite(Number(raw)) ? Number(raw) * 1000 : Date.parse(raw) - Date.now();
  return ms > 0 ? ms : null;
}

async function fetchWithRetry(send: () => Promise<Response>): Promise<Response> {
  for (let attempt = 0; ; attempt++) {
    const last = attempt >= BACKOFF_MS.length;
    const res = await send().catch((err: Error) => {
      // Zaman aşımı yeniden denenmez: kullanıcı zaten dakikalarca bekledi
      if (last || err.name === "TimeoutError") throw new AIError(`API'ye ulaşılamadı: ${err.message}`, "connection");
      return null;
    });
    if (res && (last || !RETRYABLE.has(res.status))) return res;
    const wait = (res && retryAfterMs(res.headers)) ?? BACKOFF_MS[attempt];
    if (res && wait > MAX_WAIT_MS) return res; // uzun bekleme istiyorsa hatayı hemen göster
    await new Promise((r) => setTimeout(r, wait));
  }
}

export async function callOpenAICompat<S extends z.ZodType>(opts: {
  system?: string;
  history: ChatTurn[];
  prompt: string;
  schema: S;
  maxTokens: number;
  effort?: "low" | "medium" | "high";
}): Promise<z.infer<S>> {
  const cfg = openAISettings();
  if (!cfg.baseUrl || !cfg.model)
    throw new AIError("API adresi ya da model adı tanımlı değil. Kurulum ekranından ekle.", "config");
  const jsonSchema = z.toJSONSchema(opts.schema, { target: "draft-7" }) as Record<string, unknown>;
  const official = cfg.preset === "openai" || cfg.baseUrl.includes("api.openai.com");
  const gemini = cfg.preset === "gemini";
  // Düşünen modeller varsayılan ayarda sohbet için yavaş kalır; düşünme token'ları da sınıra sayılır
  const thinks = gemini || /^(gpt-[6-9]|gpt-5\.|o\d)/.test(cfg.model);
  const limit = Math.max(opts.maxTokens + (thinks ? 4000 : 0), 4000);

  const request = async (mode: "schema" | "json") => {
    const system =
      mode === "schema"
        ? opts.system
        : `${opts.system ?? ""}\n\nAnswer with ONE JSON object that matches this JSON schema exactly:\n${JSON.stringify(jsonSchema)}`;
    const send = () => fetch(`${cfg.baseUrl.replace(/\/+$/, "")}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(cfg.key ? { Authorization: `Bearer ${cfg.key}` } : {}),
      },
      body: JSON.stringify({
        model: cfg.model,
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
          ? { max_completion_tokens: limit }
          : { max_tokens: limit }),
        ...(thinks && mode === "schema" && (official || gemini) ? { reasoning_effort: opts.effort ?? "low" } : {}),
      }),
      signal: AbortSignal.timeout(180_000),
    });
    const res = await fetchWithRetry(send);
    const body = (await res.json().catch(() => ({}))) as ChatResponse;
    return { res, body };
  };

  let { res, body } = await request("schema");
  // Şemalı cevabı desteklemeyen sağlayıcılar (bazı yerel sunucular) 400 döner: JSON moduna düş
  if (res.status === 400) ({ res, body } = await request("json"));
  if (!res.ok) {
    const msg = body.error?.message ?? res.statusText;
    const kind =
      res.status === 401 || res.status === 403
        ? "invalid_key"
        : res.status === 402 || /insufficient_quota|exceeded your current quota|billing/i.test(msg)
          ? "no_credit"
          : res.status === 429
            ? "rate_limit"
            : "api";
    throw new AIError(kind === "api" ? `${res.status}: ${msg}` : `API hatası (${res.status}): ${msg}`, kind);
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
