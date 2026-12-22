/**
 * Yapay zekâ servislerinin hazır ayarları ve kayıtlı ayarların okunması (saf; istemci, sunucu ve telefon paylaşır).
 * Her servisin anahtarı ve modeli ayrı saklanır: birinden diğerine geçmek hiçbir şeyi silmez.
 */
export type ApiId = "openai" | "gemini" | "custom";
export type LiveEngine = "local" | "openai" | "gemini";
export type ApiProfile = { baseUrl: string; model: string; key: string };

export const API_IDS = ["openai", "gemini", "custom"] as const;

export const API_PRESETS: Record<ApiId, { label: string; baseUrl: string; model: string; keyUrl: string }> = {
  openai: { label: "ChatGPT (OpenAI)", baseUrl: "https://api.openai.com/v1", model: "gpt-6-luna", keyUrl: "platform.openai.com" },
  gemini: {
    label: "Gemini (Google)",
    baseUrl: "https://generativelanguage.googleapis.com/v1beta/openai",
    model: "gemini-helium",
    keyUrl: "aistudio.google.com",
  },
  custom: { label: "OpenAI uyumlu / OpenAI-compatible", baseUrl: "", model: "", keyUrl: "" },
};

/** Canlı konuşma: sesi doğrudan anlayıp sesle cevap veren modeller. İlki varsayılan. */
export const LIVE_MODELS: Record<Exclude<LiveEngine, "local">, readonly string[]> = {
  openai: ["gpt-realtime-2.1-mini", "gpt-realtime-2.1"],
  gemini: ["gemini-live-1"],
};

/** Sağlayıcının kapattığı modeller: eski ayar dosyasında kalmışsa yerine geçeni kullan. */
const RETIRED: Record<string, string> = {
  "gpt-5-mini": "gpt-6-luna",
  "gemini-2.5-flash": "gemini-3.5-flash-lite",
};

export type StoredApis = {
  openaiPreset?: ApiId;
  /** 0.3 öncesi: tek servisin ayarları */
  openaiBaseUrl?: string;
  openaiModel?: string;
  openaiKey?: string;
  apis?: Partial<Record<ApiId, Partial<ApiProfile>>>;
};

/** Üç servisin kayıtlı ayarı. 0.3 öncesinin tek kayıtlık biçimi, seçili olduğu servise sayılır. */
export function apiProfiles(s: StoredApis): Record<ApiId, ApiProfile> {
  const one = (id: ApiId): ApiProfile => {
    const legacy = (s.openaiPreset ?? "custom") === id ? { baseUrl: s.openaiBaseUrl, model: s.openaiModel, key: s.openaiKey } : {};
    const saved = s.apis?.[id] ?? legacy;
    const model = saved.model || API_PRESETS[id].model;
    return {
      baseUrl: id === "custom" ? (saved.baseUrl ?? "") : API_PRESETS[id].baseUrl,
      model: id === "custom" ? model : (RETIRED[model] ?? model),
      key: saved.key ?? "",
    };
  };
  return { openai: one("openai"), gemini: one("gemini"), custom: one("custom") };
}

/** Bir servisin ayarını değiştirir; diğerlerine dokunmaz ve eski biçimi yenisine taşır. */
export function withApi(s: StoredApis, id: ApiId, patch: Partial<ApiProfile>): StoredApis {
  const all = apiProfiles(s);
  const next = { ...all[id], ...patch };
  // Kayıtlı anahtar yalnızca aynı adres için geçerli: adres değişirse yeni sunucuya gönderilmez
  if (patch.key === undefined && patch.baseUrl !== undefined && patch.baseUrl !== all[id].baseUrl) next.key = "";
  return { apis: { ...all, [id]: next }, openaiBaseUrl: undefined, openaiModel: undefined, openaiKey: undefined };
}

export function apiReady(id: ApiId, p: ApiProfile): boolean {
  return Boolean(p.baseUrl && p.model && (id === "custom" || p.key));
}
