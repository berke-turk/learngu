import "server-only";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { getSharedLlama, releaseLocal } from "@/lib/ai-local";
import { LOCAL_MODELS, dedicatedVram, isModelFile, recommendModel, type Hardware, type LocalModel, type LocalModelId } from "@/lib/local-models";
import { MODELS_DIR, aiProviderSetting, localModelPathSetting, needsSetup, openAISettings, readSettings, writeSettings } from "@/lib/settings";
import { apiState, switchToApi } from "@/lib/setup-api";
export { forgetKey, setAnthropicKey, setLive, setOpenAI } from "@/lib/setup-api";
import { startSTTDownload, sttState } from "@/lib/stt";
import { prepareTTS } from "@/lib/tts";
import { UserError } from "@/lib/user-error";

/**
 * İlk açılış kurulumu: ekran kartına uygun yerel modeli indir (ya da Claude API anahtarı gir),
 * sonra ses modelini (Kokoro) hazırla. İndirme sunucuda arka planda sürer; ekran ilerlemeyi sorar.
 */

export type DownloadState = {
  status: "idle" | "downloading" | "voice" | "done" | "error" | "canceled";
  modelId?: LocalModelId;
  downloadedBytes: number;
  totalBytes: number;
  /** saniye */
  etaSeconds?: number;
  error?: string;
};

type Running = { state: DownloadState; cancel?: () => Promise<void> };
const g = globalThis as unknown as { learnguSetup?: Running };
const running = (): Running => (g.learnguSetup ??= { state: { status: "idle", downloadedBytes: 0, totalBytes: 0 } });

const GB = 1024 ** 3;

export async function getHardware(): Promise<Hardware & { recommended: LocalModelId }> {
  const ramGB = Math.round(os.totalmem() / GB);
  let hw: Hardware = { gpu: null, gpuName: "", vramGB: 0, ramGB };
  try {
    const llama = await getSharedLlama();
    if (llama.gpu) {
      const vram = await llama.getVramState();
      const own = dedicatedVram(llama.gpu, vram.total / GB, vram.unifiedSize / GB);
      hw = { gpu: llama.gpu, gpuName: (await llama.getGpuDeviceNames()).join(", "), vramGB: Math.round(own * 10) / 10, ramGB };
    }
  } catch (err) {
    console.warn("[setup] ekran kartı algılanamadı:", (err as Error).message);
  }
  return { ...hw, recommended: recommendModel(hw) };
}

export async function getSetupState() {
  const modelPath = localModelPathSetting();
  return {
    needsSetup: needsSetup(),
    /** Seçili genel model: "local", "anthropic" ya da API servisi */
    active: aiProviderSetting() === "openai" ? openAISettings().preset : aiProviderSetting(),
    ...apiState(),
    modelFile: modelPath ? path.basename(modelPath) : null,
    /** Listede olmayan, kullanıcının kendi gösterdiği dosya */
    ownModel: ownModel(),
    /** Yerel konuşma tanıma (Whisper); telefonda null: telefonun kendi tanıması kullanılır */
    stt: await sttState(),
    /** Bu cihazda yerel model indirilebilir mi (telefonda hayır) */
    localModels: true,
    hardware: await getHardware(),
    choices: LOCAL_MODELS.map((c) => ({
      ...c,
      installed: installedPath(c) !== null,
      /** Seçili dosya bu model mi (indirilen dosyanın adı kaynağıyla başlar) */
      selected: modelPath ? isModelFile(path.basename(modelPath), c) : false,
    })),
    download: running().state,
  };
}

/** Model daha önce inmiş mi: uygulamanın klasöründe ya da seçili modelin yanında tam boyda duruyorsa evet. */
function installedPath(choice: LocalModel): string | null {
  const s = readSettings();
  const dirs = [MODELS_DIR, ...[s.localModelPath, process.env.LOCAL_MODEL_PATH].filter(Boolean).map((p) => path.dirname(p!))];
  for (const dir of new Set(dirs)) {
    try {
      for (const name of fs.readdirSync(/*turbopackIgnore: true*/ dir)) {
        if (!isModelFile(name, choice)) continue;
        const file = path.join(/*turbopackIgnore: true*/ dir, name);
        if (fs.statSync(/*turbopackIgnore: true*/ file).size > choice.sizeGB * 0.9e9) return file;
      }
    } catch {
      // klasör yok: sıradakine bak
    }
  }
  return null;
}

function ownModel(): string | null {
  const p = readSettings().ownModelPath;
  return p && fs.existsSync(/*turbopackIgnore: true*/ p) ? path.basename(p) : null;
}

/** Genel modeli değiştir: inmiş yerel model, kendi dosyan ya da ayarlı bir API. Hiçbir şey yeniden inmez. */
export function switchModel(id: string) {
  const choice = LOCAL_MODELS.find((c) => c.id === id);
  const file = choice ? installedPath(choice) : id === "own" ? readSettings().ownModelPath : id === "local" ? localModelPathSetting() : null;
  if (file) {
    if (!fs.existsSync(/*turbopackIgnore: true*/ file)) throw new UserError("fileNotGguf");
    writeSettings({ provider: "local", localModelPath: file });
    return;
  }
  if (choice || id === "own" || id === "local") throw new UserError("noModel");
  switchToApi(id);
  // Ekran kartı belleği boşalsın; geri dönünce dosyadan yeniden yüklenir
  releaseLocal();
}

export function downloadSTT() {
  startSTTDownload();
}

/** Modeli arka planda indirmeye başla (zaten iniyorsa bir şey yapma). */
export async function startModelDownload(id: LocalModelId) {
  const choice = LOCAL_MODELS.find((c) => c.id === id);
  if (!choice) throw new Error("Bilinmeyen model");
  if (installedPath(choice)) {
    switchModel(id);
    return running().state;
  }
  const r = running();
  if (r.state.status === "downloading" || r.state.status === "voice") return r.state;

  r.state = { status: "downloading", modelId: id, downloadedBytes: 0, totalBytes: choice.sizeGB * 1e9 };

  // İndirme başlayamazsa (paket yüklenemedi, klasör yazılamadı, sunucuya ulaşılamadı) durumu hataya
  // çevir: yoksa ekran sonsuza dek "indiriliyor"da kalır ve yeni deneme de engellenir.
  let downloader: Awaited<ReturnType<typeof import("node-llama-cpp").createModelDownloader>>;
  try {
    fs.mkdirSync(MODELS_DIR, { recursive: true });
    const { createModelDownloader } = await import("node-llama-cpp");
    downloader = await createModelDownloader({
      modelUri: choice.uri,
      dirPath: MODELS_DIR,
      deleteTempFileOnCancel: false, // yarıda kalırsa kaldığı yerden devam etsin
      onProgress: ({ totalSize, downloadedSize, estimatedTimeLeft }) => {
        if (r.state.status !== "downloading") return;
        r.state = {
          ...r.state,
          downloadedBytes: downloadedSize,
          totalBytes: totalSize || r.state.totalBytes,
          etaSeconds: Number.isFinite(estimatedTimeLeft) ? Math.round(estimatedTimeLeft / 1000) : undefined,
        };
      },
    });
  } catch (err) {
    console.error("[setup] indirme başlatılamadı:", err);
    r.state = { ...r.state, status: "error", error: (err as Error).message };
    return r.state;
  }
  r.cancel = () => downloader.cancel();

  void (async () => {
    try {
      const modelPath = await downloader.download();
      writeSettings({ provider: "local", localModelPath: modelPath });
      r.state = { ...r.state, status: "voice", downloadedBytes: r.state.totalBytes };
      await prepareTTS().catch((err) => console.warn("[setup] ses modeli hazırlanamadı:", err));
      r.state = { ...r.state, status: "done" };
    } catch (err) {
      if (r.state.status === "canceled") return;
      console.error("[setup] indirme hatası:", err);
      r.state = { ...r.state, status: "error", error: (err as Error).message };
    } finally {
      r.cancel = undefined;
    }
  })();
  return r.state;
}

export async function cancelModelDownload() {
  const r = running();
  if (r.state.status !== "downloading") return r.state;
  r.state = { ...r.state, status: "canceled" };
  await r.cancel?.().catch(() => undefined);
  return r.state;
}

/** Kendi GGUF dosyasını kullan. */
export function setLocalModelFile(filePath: string) {
  const p = filePath.trim().replace(/^"|"$/g, "");
  if (!p.toLowerCase().endsWith(".gguf") || !fs.existsSync(p)) {
    throw new UserError("fileNotGguf");
  }
  writeSettings({ provider: "local", localModelPath: p, ownModelPath: p });
}
