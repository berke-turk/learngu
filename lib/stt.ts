import "server-only";
import type { AutomaticSpeechRecognitionPipeline } from "@huggingface/transformers";
import { HF_CACHE_DIR } from "@/lib/settings";
import { cleanTranscript, hasSpeech } from "@/lib/stt-filter";

/**
 * Yerel konuşma tanıma: Whisper small (çok dilli, Apache 2.0), işlemcide çalışır; ses bilgisayardan çıkmaz
 * ve hiçbir yere kaydedilmez. Model kullanıcı isteyince Hugging Face'ten bir kez iner (~250 MB).
 * Kokoro ile aynı paketi (transformers.js) kullanır. Ölçüm: tests/eval-stt.mts
 */
export const STT_MODEL = "onnx-community/whisper-small";
export const STT_SIZE_MB = 250;
export const SAMPLE_RATE = 16_000;

export type STTState = { status: "missing" | "downloading" | "ready" | "error"; percent: number };

const g = globalThis as unknown as {
  whisper?: Promise<AutomaticSpeechRecognitionPipeline>;
  whisperQueue?: Promise<unknown>;
  whisperState?: STTState;
};

async function load(modelId: string, localOnly: boolean, onProgress?: (percent: number) => void) {
  const { env, pipeline } = await import("@huggingface/transformers");
  env.cacheDir = HF_CACHE_DIR;
  const files = new Map<string, { loaded: number; total: number }>();
  const started = Date.now();
  const pipe = await pipeline("automatic-speech-recognition", modelId, {
    dtype: "q8",
    device: "cpu",
    local_files_only: localOnly,
    progress_callback: (p) => {
      if (p.status !== "progress") return;
      files.set(p.file, { loaded: p.loaded, total: p.total });
      const all = [...files.values()];
      const total = Math.max(STT_SIZE_MB * 1e6, all.reduce((n, f) => n + f.total, 0));
      onProgress?.(Math.min(99, Math.round((all.reduce((n, f) => n + f.loaded, 0) / total) * 100)));
    },
  });
  console.log(`[stt] ${modelId} yüklendi (${Date.now() - started} ms)`);
  return pipe as AutomaticSpeechRecognitionPipeline;
}

/** Yalnızca ölçüm betiği başka bir modeli denemek için kullanır. */
export const loadForEval = (modelId: string) => load(modelId, false);

/** Model inmiş mi? İnmişse yüklemeyi de başlatır (ilk cümlede beklenmesin). */
export async function sttState(): Promise<STTState> {
  if (g.whisperState && g.whisperState.status !== "missing") return g.whisperState;
  try {
    g.whisper ??= load(STT_MODEL, true);
    await g.whisper;
    g.whisperState = { status: "ready", percent: 100 };
  } catch {
    // Başka bir istek bu arada indirmeyi başlatmış olabilir: onun durumunu ezme
    if (!g.whisperState || g.whisperState.status === "missing") {
      g.whisper = undefined;
      g.whisperState = { status: "missing", percent: 0 };
    }
  }
  return g.whisperState!;
}

/** Modeli arka planda indir; ekran ilerlemeyi sorar. */
export function startSTTDownload(): STTState {
  if (g.whisperState?.status === "downloading" || g.whisperState?.status === "ready") return g.whisperState;
  g.whisperState = { status: "downloading", percent: 0 };
  g.whisper = load(STT_MODEL, false, (percent) => {
    if (g.whisperState?.status === "downloading") g.whisperState = { status: "downloading", percent };
  });
  g.whisper.then(
    () => (g.whisperState = { status: "ready", percent: 100 }),
    (err: Error) => {
      console.error("[stt] indirilemedi:", err.message);
      g.whisper = undefined;
      g.whisperState = { status: "error", percent: 0 };
    },
  );
  return g.whisperState;
}

export async function runWhisper(pipe: AutomaticSpeechRecognitionPipeline, audio: Float32Array, language: string) {
  // Dil sabit: otomatik algılama aksanlı konuşmayı başka dile çevirebiliyor
  const out = await pipe(audio, { language, task: "transcribe", max_new_tokens: 200 });
  return cleanTranscript((Array.isArray(out) ? out[0] : out).text);
}

/** 16 kHz mono sesi metne çevirir. Konuşma yoksa boş metin döner. */
export async function transcribe(audio: Float32Array, language: string): Promise<string> {
  if (!hasSpeech(audio)) return "";
  if (!g.whisper) await sttState();
  if (!g.whisper) return Promise.reject(new Error("Whisper indirilmemiş"));
  const pipe = await g.whisper;
  const run = (g.whisperQueue ?? Promise.resolve()).then(() => runWhisper(pipe, audio, language));
  g.whisperQueue = run.catch(() => undefined);
  return run;
}
