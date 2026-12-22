import { apiProfiles, LIVE_MODELS } from "../../../lib/ai-config";
import type { Settings } from "../../../lib/settings";

/**
 * lib/settings.ts'in telefondaki karşılığı: ayarlar uygulamanın kendi alanında (localStorage) durur.
 * Telefonda yerel model yoktur; ChatGPT, Gemini, Claude ya da OpenAI uyumlu bir adres kullanılır.
 */
export type { Settings };
const KEY = "settings";

export function readSettings(): Settings {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "{}") as Settings;
  } catch {
    return {};
  }
}

export function writeSettings(patch: Settings) {
  const next = { ...readSettings(), ...patch };
  localStorage.setItem(KEY, JSON.stringify(next));
  return next;
}

export function aiProviderSetting(): "local" | "anthropic" | "openai" {
  return readSettings().provider === "anthropic" ? "anthropic" : "openai";
}

export const allApis = () => apiProfiles(readSettings());

export function openAISettings() {
  const preset = readSettings().openaiPreset ?? "gemini";
  return { preset, ...allApis()[preset] };
}

export function liveSettings() {
  const s = readSettings();
  const models = {
    openai: s.liveModels?.openai || LIVE_MODELS.openai[0],
    gemini: s.liveModels?.gemini || LIVE_MODELS.gemini[0],
  };
  return { engine: s.liveEngine ?? "local", models };
}

export const localModelPathSetting = (): string | undefined => undefined;
export const anthropicKeySetting = (): string | undefined => readSettings().anthropicKey || undefined;

export function needsSetup(): boolean {
  if (aiProviderSetting() === "anthropic") return !anthropicKeySetting();
  const o = openAISettings();
  // Hazır servislerde adres ve model hep doludur: eksik olan anahtardır
  return !o.baseUrl || !o.model || (o.preset !== "custom" && !o.key);
}
