/**
 * Konuşma tanıma ölçümü (gerçek model; `npm test`e dahil değil):
 *   npx tsx --conditions=react-server tests/eval-stt.mts en
 *   npx tsx --conditions=react-server tests/eval-stt.mts de <klasör>   (16 kHz wav + aynı adlı .txt)
 * İngilizce örnekleri Kokoro üretir: temiz sestir, gerçek öğrenci konuşmasından kolaydır.
 */
import fs from "node:fs";
import path from "node:path";
const { loadForEval, runWhisper } = await import("@/lib/stt");
const { decodeWav, resample } = await import("@/lib/stt-filter");

const EN = [
  "Yesterday I have finished the report and sent it to my manager.",
  "She don't like coffee, but she drinks tea every morning.",
  "I would like to rent an apartment near the city center.",
  "Could you tell me how much it costs?",
  "I'm working as a software developer since three years.",
  "Yes, I think so.",
];
const words = (t: string) => t.toLowerCase().replace(/[^\p{L}\p{N}' ]/gu, " ").split(/\s+/).filter(Boolean);
function errors(ref: string[], hyp: string[]) {
  let prev = hyp.map((_, i) => i + 1);
  prev.unshift(0);
  for (let i = 1; i <= ref.length; i++) {
    const row = [i];
    for (let j = 1; j <= hyp.length; j++) row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + (ref[i - 1] === hyp[j - 1] ? 0 : 1));
    prev = row;
  }
  return prev[hyp.length];
}

const lang = process.argv[2] ?? "en";
const dir = process.argv[3];
const samples: { text: string; audio: Float32Array }[] = [];
if (dir) {
  for (const f of fs.readdirSync(dir).filter((f) => f.endsWith(".wav"))) {
    const raw = fs.readFileSync(path.join(dir, f));
    samples.push({ text: fs.readFileSync(path.join(dir, f.replace(/\.wav$/, ".txt")), "utf8").trim(), audio: decodeWav(new Uint8Array(raw).buffer)! });
  }
} else {
  const { createRequire } = await import("node:module");
  const { env } = await import("@huggingface/transformers");
  const { HF_CACHE_DIR } = await import("@/lib/settings");
  env.cacheDir = HF_CACHE_DIR;
  const { KokoroTTS } = createRequire(path.join(process.cwd(), "package.json"))("kokoro-js") as typeof import("kokoro-js");
  const tts = await KokoroTTS.from_pretrained("onnx-community/Kokoro-82M-v1.0-ONNX", { dtype: "q8", device: "cpu" });
  for (const text of EN) {
    const a = await tts.generate(text, { voice: "am_michael" });
    samples.push({ text, audio: resample(a.audio as Float32Array, a.sampling_rate) });
  }
}
const seconds = samples.reduce((n, s) => n + s.audio.length / 16000, 0);
console.log(`${lang}: ${samples.length} örnek, ${seconds.toFixed(1)} sn ses`);
for (const id of ["onnx-community/whisper-base", "onnx-community/whisper-small"]) {
  const pipe = await loadForEval(id);
  await runWhisper(pipe, samples[0].audio, lang); // ısınma
  let err = 0;
  let total = 0;
  const ms: number[] = [];
  for (const s of samples) {
    const t = Date.now();
    const out = await runWhisper(pipe, s.audio, lang);
    ms.push(Date.now() - t);
    const ref = words(s.text);
    const e = errors(ref, words(out));
    err += e;
    total += ref.length;
    if (e) console.log(`  ✗ ${s.text}\n    ${out}`);
  }
  ms.sort((a, b) => a - b);
  console.log(`${id}: kelime hatası %${((err / total) * 100).toFixed(1)}, süre ortanca ${ms[ms.length >> 1]} ms, en uzun ${ms.at(-1)} ms`);
  await pipe.dispose();
}
