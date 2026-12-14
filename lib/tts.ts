import "server-only";
import { createRequire } from "node:module";
import path from "node:path";
import type { KokoroTTS } from "kokoro-js";
import { HF_CACHE_DIR } from "@/lib/settings";

/**
 * Yerel seslendirme: Kokoro-82M (Apache 2.0), CPU'da çalışır, ücretsizdir.
 * Model ilk kullanımda Hugging Face'ten bir kez iner (~90 MB) ve HF_CACHE_DIR altında saklanır.
 */

const MODEL_ID = "onnx-community/Kokoro-82M-v1.0-ONNX";

/** Kullanılabilir sesler (Kokoro'nun en kaliteli İngilizce sesleri). */
export const TTS_VOICES = [
  "af_heart", // Amerikan, kadın (en doğal)
  "af_bella", // Amerikan, kadın
  "am_michael", // Amerikan, erkek
  "am_fenrir", // Amerikan, erkek
  "am_puck", // Amerikan, erkek
  "bf_emma", // İngiliz, kadın
  "bm_george", // İngiliz, erkek
] as const;
export type TTSVoice = (typeof TTS_VOICES)[number];
export const DEFAULT_VOICE: TTSVoice = "af_heart";

const g = globalThis as unknown as {
  kokoro?: Promise<KokoroTTS>;
  kokoroQueue?: Promise<unknown>;
  kokoroCache?: Map<string, ArrayBuffer>;
};

async function load() {
  const { env } = await import("@huggingface/transformers");
  env.cacheDir = HF_CACHE_DIR;
  // CommonJS sürümünü yükle: ESM sürümü ses dosyalarını global `__dirname` ile arıyor,
  // Prisma'nın üretilmiş istemcisi ise bu globali kendi klasörüne ayarlıyor.
  const require = createRequire(path.join(process.cwd(), "package.json"));
  const { KokoroTTS } = require("kokoro-js") as typeof import("kokoro-js");
  const started = Date.now();
  const tts = await KokoroTTS.from_pretrained(MODEL_ID, { dtype: "q8", device: "cpu" });
  console.log(`[tts] Kokoro yüklendi (${Date.now() - started} ms)`);
  return tts;
}

function getModel() {
  g.kokoro ??= load().catch((err) => {
    g.kokoro = undefined;
    throw err;
  });
  return g.kokoro;
}

/** Aynı anda tek üretim (CPU'yu boğmasın). */
function enqueue<T>(task: () => Promise<T>): Promise<T> {
  const run = (g.kokoroQueue ?? Promise.resolve()).then(task, task);
  g.kokoroQueue = run.catch(() => undefined);
  return run;
}

const CACHE_MAX = 200;

/** Metni WAV sese çevirir. Aynı metin tekrar istenirse bellekteki kopya döner. */
export async function synthesize(text: string, voice: TTSVoice, speed: number): Promise<ArrayBuffer> {
  const cache = (g.kokoroCache ??= new Map());
  const key = `${voice}|${speed}|${text}`;
  const hit = cache.get(key);
  if (hit) return hit;

  const tts = await getModel();
  const wav = await enqueue(async () => (await tts.generate(text, { voice, speed })).toWav());

  cache.set(key, wav);
  if (cache.size > CACHE_MAX) cache.delete(cache.keys().next().value!);
  return wav;
}

/** Ses modelini önceden indirip yükle (kurulum ekranı). */
export async function prepareTTS() {
  await getModel();
}
