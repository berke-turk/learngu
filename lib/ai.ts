import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import type { z } from "zod";
import { logCall, type AITask } from "@/lib/ai-log";
import { callLocal } from "@/lib/ai-local";
import { callOpenAICompat } from "@/lib/ai-openai";
import { IS_MOBILE_APP } from "@/lib/platform";
import { aiProviderSetting, anthropicKeySetting, localModelPathSetting, openAISettings } from "@/lib/settings";

/**
 * Yapay zekâ sağlayıcısı kurulum ekranında (/setup → settings.json) ya da .env.local'deki AI_PROVIDER ile seçilir:
 * - local:     ekran kartında çalışan GGUF model, ücretsiz
 * - anthropic: Claude API (API anahtarı), kullandıkça ücretli
 * - openai:    OpenAI uyumlu API: ChatGPT, Gemini, OpenRouter, Ollama... (lib/ai-openai.ts)
 */
export type AIProvider = "local" | "anthropic" | "openai";

export function getProvider(): AIProvider {
  return aiProviderSetting();
}

/**
 * Claude model kademeleri (PLAN.md "Maliyet ve riskler"):
 * - fast:  kart üretimi ve basit işler → Claude Haiku 5.5
 * - smart: konuşma koçu, ders, seviye testi → Claude Sonnet 5.5
 * Yerel sağlayıcıda iki kademe de aynı modeli kullanır.
 */
export const MODELS = {
  fast: "claude-haiku-5-5",
  smart: "claude-sonnet-5-5",
} as const;

export type ModelTier = keyof typeof MODELS;

export type ChatTurn = { role: "user" | "assistant"; content: string };

export type CallAIOptions = {
  /** Sistem promptu (lib/prompts/ içinden gelir). */
  system?: string;
  /** Önceki sohbet mesajları; `prompt` en sona kullanıcı mesajı olarak eklenir. */
  history?: ChatTurn[];
  model?: ModelTier;
  /** Claude için düşünme derinliği. Sohbet için "low" hızlı ve ucuzdur. */
  effort?: "low" | "medium" | "high";
  maxTokens?: number;
  /** Eğitim verisi için görev adı (lib/ai-log.ts). */
  task?: AITask;
};

export class AIError extends Error {
  constructor(
    message: string,
    readonly kind: "refusal" | "max_tokens" | "parse" | "config" | "invalid_key" | "rate_limit" | "no_credit" | "connection" | "api",
  ) {
    super(message);
    this.name = "AIError";
  }
}

/**
 * Seçili modeli çağırır ve cevabı verilen Zod şemasına göre doğrulanmış JSON olarak döndürür.
 * Yalnızca sunucu tarafında çalışır; anahtarlar tarayıcıya gitmez.
 */
export async function callAI<S extends z.ZodType>(
  prompt: string,
  schema: S,
  options: CallAIOptions = {},
): Promise<z.infer<S>> {
  return (await callAITracked(prompt, schema, options)).data;
}

/**
 * callAI ile aynı, ayrıca çağrının AiCall kaydını (callId) döndürür.
 * Sonradan etiket eklenecek çağrılar (kullanıcı geri bildirimi, otomatik kurallar) bunu kullanır.
 */
export async function callAITracked<S extends z.ZodType>(
  prompt: string,
  schema: S,
  options: CallAIOptions = {},
): Promise<{ data: z.infer<S>; callId: number | null }> {
  const { system, history = [], maxTokens, task = "other" } = options;
  const provider = getProvider();
  const model =
    provider === "local" ? localModelName() : provider === "openai" ? openAISettings().model : MODELS[options.model ?? "smart"];
  const started = Date.now();
  const log = (result: { output?: unknown; error?: string }) =>
    logCall({ task, provider, model, system, history, prompt, latencyMs: Date.now() - started, ...result });

  try {
    const data =
      provider === "local"
        ? await callLocal({ system, history, prompt, schema, maxTokens: maxTokens ?? 2000 })
        : provider === "openai"
          ? await callOpenAICompat({ system, history, prompt, schema, maxTokens: maxTokens ?? 4000, effort: options.effort })
          : await callClaude(prompt, schema, options);
    return { data, callId: await log({ output: data }) };
  } catch (err) {
    await log({ error: err instanceof Error ? err.message : String(err) });
    throw err;
  }
}

function localModelName() {
  return (localModelPathSetting() ?? "local").split(/[\\/]/).pop() ?? "local";
}

let client: { key: string | undefined; api: Anthropic } | null = null;

function getClient() {
  const key = anthropicKeySetting();
  if (!key && !process.env.ANTHROPIC_AUTH_TOKEN) {
    throw new AIError("Claude API anahtarı tanımlı değil. Ayarlar → Yapay zekâ bölümünden ekle.", "config");
  }
  // Anahtar kurulum ekranından değiştirilirse istemci yenilenir. Android'de bu kod telefonun içinde çalışır:
  // anahtar kullanıcının kendi cihazından çıkmaz, başka bir siteyle paylaşılmaz.
  if (!client || client.key !== key) client = { key, api: new Anthropic({ ...(key ? { apiKey: key } : {}), dangerouslyAllowBrowser: IS_MOBILE_APP }) };
  return client.api;
}

async function callClaude<S extends z.ZodType>(
  prompt: string,
  schema: S,
  options: CallAIOptions,
): Promise<z.infer<S>> {
  const { system, history = [], model = "smart", effort, maxTokens = 16000 } = options;

  const response = await getClient().beta.messages.parse({
    model: MODELS[model],
    max_tokens: maxTokens,
    ...(system ? { system } : {}),
    messages: [...history, { role: "user", content: prompt }],
    output_config: {
      format: betaZodOutputFormat(schema),
      ...(effort ? { effort } : {}),
    },
    // Sonnet 5.5 bir isteği güvenlik sınıflandırıcısı yüzünden reddederse,
    // API aynı isteği uygun bir yedek modelle otomatik olarak yeniden dener.
    ...(model === "smart"
      ? { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" as const }
      : {}),
  });

  if (response.stop_reason === "refusal") {
    throw new AIError("Model bu isteği yanıtlamadı (refusal).", "refusal");
  }
  if (response.stop_reason === "max_tokens") {
    throw new AIError("Cevap max_tokens sınırında kesildi.", "max_tokens");
  }
  if (response.parsed_output == null) {
    throw new AIError("Cevap beklenen JSON şemasına uymadı.", "parse");
  }
  return response.parsed_output as z.infer<S>;
}
