import "server-only";
import fs from "node:fs";
import path from "node:path";
import { apiProfiles, LIVE_MODELS, type LiveEngine, type StoredApis } from "@/lib/ai-config";

/**
 * Uygulama ayarları ve veri klasörü.
 *
 * - Masaüstü uygulaması (Electron) sunucuyu LEARNGU_DATA_DIR ile başlatır: veritabanı, modeller,
 *   ses önbelleği ve settings.json kullanıcının uygulama veri klasöründe durur.
 * - Kaynak koddan çalıştırırken (npm run app) settings.json yoksa .env.local'deki değerler kullanılır.
 *
 * settings.json, kurulum ekranında (/setup) yapılan seçimleri tutar ve .env değerlerinin önüne geçer.
 */

export const DATA_DIR = process.env.LEARNGU_DATA_DIR ?? path.join(process.cwd(), ".learngu");
export const MODELS_DIR = path.join(DATA_DIR, "models");
/** Hugging Face önbelleği (Kokoro sesi). Kaynak koddan çalışırken eski yerinde kalır. */
export const HF_CACHE_DIR = process.env.LEARNGU_DATA_DIR
  ? path.join(DATA_DIR, "cache", "hf")
  : path.join(process.cwd(), ".cache", "hf");

const SETTINGS_FILE = path.join(DATA_DIR, "settings.json");

export type Settings = StoredApis & {
  provider?: "local" | "anthropic" | "openai";
  /** Yerel GGUF modelinin tam yolu */
  localModelPath?: string;
  /** Claude API anahtarı (yalnızca bu bilgisayarda, düz metin olarak saklanır) */
  anthropicKey?: string;
  /** Kullanıcının elle gösterdiği GGUF: başka modele geçince unutulmasın */
  ownModelPath?: string;
  /** Canlı konuşma: genel modelden bağımsız seçilir (lib/live.ts) */
  liveEngine?: LiveEngine;
  liveModels?: Partial<Record<LiveEngine, string>>;
};

export function readSettings(): Settings {
  try {
    return JSON.parse(fs.readFileSync(SETTINGS_FILE, "utf8")) as Settings;
  } catch {
    return {};
  }
}

export function writeSettings(patch: Settings) {
  const next = { ...readSettings(), ...patch };
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(SETTINGS_FILE, JSON.stringify(next, null, 2));
  return next;
}

export function aiProviderSetting(): "local" | "anthropic" | "openai" {
  const p = readSettings().provider ?? process.env.AI_PROVIDER;
  return p === "anthropic" || p === "openai" ? p : "local";
}

/** Kayıtlı bütün API ayarları (.env: OPENAI_BASE_URL, OPENAI_MODEL, OPENAI_API_KEY → "custom"). */
export function allApis() {
  const all = apiProfiles(readSettings());
  const env = process.env;
  const baseUrl = all.custom.baseUrl || env.OPENAI_BASE_URL || "";
  // .env'deki anahtar yalnızca .env'deki adrese aittir
  const envKey = baseUrl === env.OPENAI_BASE_URL ? (env.OPENAI_API_KEY ?? "") : "";
  all.custom = { baseUrl, model: all.custom.model || env.OPENAI_MODEL || "", key: all.custom.key || envKey };
  return all;
}

/** Genel model olarak seçili API servisi. */
export function openAISettings() {
  const preset = readSettings().openaiPreset ?? "custom";
  return { preset, ...allApis()[preset] };
}

/** Canlı konuşma ayarı. API motorları, aynı servisin genel anahtarını kullanır. */
export function liveSettings() {
  const s = readSettings();
  const engine = s.liveEngine ?? "local";
  const models = {
    openai: s.liveModels?.openai || LIVE_MODELS.openai[0],
    gemini: s.liveModels?.gemini || LIVE_MODELS.gemini[0],
  };
  return { engine, models };
}

export function localModelPathSetting(): string | undefined {
  return readSettings().localModelPath || process.env.LOCAL_MODEL_PATH || undefined;
}

export function anthropicKeySetting(): string | undefined {
  return readSettings().anthropicKey || process.env.ANTHROPIC_API_KEY || undefined;
}

/** Yapay zekâ kullanıma hazır değilse kurulum ekranı gösterilir. */
export function needsSetup(): boolean {
  if (aiProviderSetting() === "anthropic") return !anthropicKeySetting() && !process.env.ANTHROPIC_AUTH_TOKEN;
  if (aiProviderSetting() === "openai") {
    const o = openAISettings();
    return !o.baseUrl || !o.model || (o.preset !== "custom" && !o.key);
  }
  const modelPath = localModelPathSetting();
  return !modelPath || !fs.existsSync(/*turbopackIgnore: true*/ modelPath);
}
