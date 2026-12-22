import "server-only";
import { API_PRESETS, apiReady, LIVE_MODELS, withApi, type ApiId, type LiveEngine } from "@/lib/ai-config";
import { allApis, anthropicKeySetting, liveSettings, readSettings, writeSettings } from "@/lib/settings";
import { UserError } from "@/lib/user-error";

/** Yapay zekâ servislerinin ayarları (web ve telefon ortak). Yerel model kısmı: lib/setup.ts */

const isApi = (v: unknown): v is ApiId => v === "openai" || v === "gemini" || v === "custom";

/** Claude API anahtarını kaydet ve genel modeli Claude yap. */
export function setAnthropicKey(key: string) {
  const k = key.trim();
  if (!/^sk-ant-[\w-]{20,}$/.test(k)) throw new UserError("notClaudeKey");
  writeSettings({ provider: "anthropic", anthropicKey: k });
}

/** ChatGPT, Gemini ya da OpenAI uyumlu bir API'yi kaydet ve genel model yap. Anahtar boşsa kayıtlı olan kalır. */
export function setOpenAI(input: { preset?: string; baseUrl?: string; model?: string; key?: string }) {
  const id = isApi(input.preset) ? input.preset : "custom";
  const baseUrl = (id === "custom" ? String(input.baseUrl ?? "") : API_PRESETS[id].baseUrl).trim();
  const model = String(input.model ?? "").trim() || API_PRESETS[id].model;
  const key = String(input.key ?? "").trim();
  if (!/^https?:\/\/\S+$/.test(baseUrl) || !model) throw new UserError("badApiConfig");
  // Hazır servislerde anahtar zorunlu (yerel sunucularda gerekmeyebilir)
  if (id !== "custom" && !key && !allApis()[id].key) throw new UserError("badApiConfig");
  writeSettings({ provider: "openai", openaiPreset: id, ...withApi(readSettings(), id, { baseUrl, model, ...(key ? { key } : {}) }) });
}

/** Daha önce ayarlanmış bir servise geç: anahtar yeniden istenmez. */
export function switchToApi(id: string) {
  if (id === "anthropic") {
    if (!anthropicKeySetting() && !process.env.ANTHROPIC_AUTH_TOKEN) throw new UserError("noApiKey");
    writeSettings({ provider: "anthropic" });
    return;
  }
  if (!isApi(id) || !apiReady(id, allApis()[id])) throw new UserError("badApiConfig");
  writeSettings({ provider: "openai", openaiPreset: id });
}

/** Kayıtlı anahtarı bu cihazdan sil. */
export function forgetKey(id: string) {
  if (id === "anthropic") writeSettings({ anthropicKey: undefined });
  else if (isApi(id)) {
    writeSettings(withApi(readSettings(), id, { key: "" }));
    // Anahtarı silinen servis canlı konuşmada seçili kalmasın
    if (readSettings().liveEngine === id) writeSettings({ liveEngine: "local" });
  }
}

/** Canlı konuşma motoru. Yeni anahtar verilirse aynı servisin anahtarı olur; genel model değişmez. */
export function setLive(input: { engine?: string; model?: string; key?: string }) {
  const engine: LiveEngine = input.engine === "openai" || input.engine === "gemini" ? input.engine : "local";
  if (engine === "local") {
    writeSettings({ liveEngine: engine });
    return;
  }
  const key = String(input.key ?? "").trim();
  if (!key && !allApis()[engine].key) throw new UserError("badApiConfig");
  const model = String(input.model ?? "").trim() || liveSettings().models[engine] || LIVE_MODELS[engine][0];
  if (!/^[\w.:/-]+$/.test(model)) throw new UserError("badApiConfig");
  const s = readSettings();
  writeSettings({
    liveEngine: engine,
    liveModels: { ...s.liveModels, [engine]: model },
    ...(key ? withApi(s, engine, { key }) : {}),
  });
}

/** Ayarlar ekranı için: anahtarların kendisi değil, var olup olmadığı. */
export function apiState() {
  const all = allApis();
  const one = (id: ApiId) => ({ model: all[id].model, baseUrl: all[id].baseUrl, hasKey: Boolean(all[id].key), ready: apiReady(id, all[id]) });
  return {
    apis: { openai: one("openai"), gemini: one("gemini"), custom: one("custom") },
    anthropicReady: Boolean(anthropicKeySetting() || process.env.ANTHROPIC_AUTH_TOKEN),
    live: liveSettings(),
  };
}
