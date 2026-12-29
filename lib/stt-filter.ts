/**
 * Whisper'ın çevresindeki saf yardımcılar (testler: tests/live.test.ts).
 * Whisper sessizlikte ve gürültüde metin uydurur ("Thank you for watching"): konuşma içermeyen kayıt modele
 * hiç gönderilmez, bilinen uydurmalar da atılır.
 */

const RATE = 16_000;
const FRAME = 320; // 20 ms
/** Bir çerçevenin konuşma sayılacağı en düşük ses düzeyi (RMS) */
const MIN_RMS = 0.006;
const MIN_SPEECH_MS = 240;

export function hasSpeech(audio: Float32Array): boolean {
  let voiced = 0;
  for (let i = 0; i + FRAME <= audio.length; i += FRAME) {
    let sum = 0;
    for (let j = i; j < i + FRAME; j++) sum += audio[j] * audio[j];
    if (Math.sqrt(sum / FRAME) > MIN_RMS) voiced += 20;
  }
  return voiced >= MIN_SPEECH_MS;
}

/** Altyazılardan öğrenilmiş, konuşma olmayınca çıkan kalıplar (yalnızca metnin TAMAMI buysa atılır) */
const HALLUCINATIONS = [
  /^(thanks?( you)?( so much| very much)? for watching|please subscribe|subtitles? by .*|see you (in the )?next (time|video))[.! ]*$/i,
  /^(untertitel(ung)?( |:).*|vielen dank fürs zuschauen|danke fürs zuschauen|copyright wdr.*|swr \d{4}.*|bis zum nächsten mal)[.! ]*$/i,
  /^(ondertitel(s|ing|d)?( |:).*|bedankt voor het kijken.*)$/i,
  /^(sous-titrage.*|sous-titres.*|merci d'avoir regardé.*|abonnez-vous.*)$/i,
  /^(продолжение следует|субтитры .*|редактор субтитров.*|спасибо за просмотр)[.! …]*$/i,
];

export function cleanTranscript(raw: string): string {
  let text = raw
    .replace(/<\|[^|]*\|>/g, "")
    // [Music], (Lachen), *applause*, ♪
    .replace(/\[[^\]]*\]|\([^)]*\)|\*[^*]*\*|[♪♫]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!/[\p{L}\p{N}]/u.test(text)) return "";
  if (HALLUCINATIONS.some((h) => h.test(text))) return "";
  // Döngüye girme: aynı 1–6 kelimelik parça art arda 4+ kez → bir kez
  text = text.replace(/((?:[^\s]+\s+){0,5}[^\s]+)(?:\s+\1){3,}/giu, "$1");
  return text;
}

/** 16 kHz mono 16 bit WAV → örnekler. Uygun değilse null. */
export function decodeWav(buffer: ArrayBuffer): Float32Array | null {
  const v = new DataView(buffer);
  const tag = (o: number) => String.fromCharCode(v.getUint8(o), v.getUint8(o + 1), v.getUint8(o + 2), v.getUint8(o + 3));
  if (buffer.byteLength < 44 || tag(0) !== "RIFF" || tag(8) !== "WAVE") return null;
  let ok = false;
  for (let o = 12; o + 8 <= buffer.byteLength; ) {
    const size = v.getUint32(o + 4, true);
    if (tag(o) === "fmt ") {
      ok = v.getUint16(o + 8, true) === 1 && v.getUint16(o + 10, true) === 1 && v.getUint32(o + 12, true) === RATE && v.getUint16(o + 22, true) === 16;
    } else if (tag(o) === "data") {
      if (!ok) return null;
      const n = Math.floor(Math.min(size, buffer.byteLength - o - 8) / 2);
      const out = new Float32Array(n);
      for (let i = 0; i < n; i++) out[i] = v.getInt16(o + 8 + i * 2, true) / 32768;
      return out;
    }
    o += 8 + size + (size % 2);
  }
  return null;
}

/** decodeWav'ın tersi (tarayıcıda kayıt gönderilirken). */
export function encodeWav(samples: Float32Array): ArrayBuffer {
  const buf = new ArrayBuffer(44 + samples.length * 2);
  const v = new DataView(buf);
  const str = (o: number, s: string) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  str(0, "RIFF");
  v.setUint32(4, 36 + samples.length * 2, true);
  str(8, "WAVEfmt ");
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 1, true);
  v.setUint32(24, RATE, true);
  v.setUint32(28, RATE * 2, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  str(36, "data");
  v.setUint32(40, samples.length * 2, true);
  for (let i = 0; i < samples.length; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, samples[i])) * 32767, true);
  return buf;
}

/** Doğrusal yeniden örnekleme (Kokoro 24 kHz ya da mikrofon 48 kHz → 16 kHz). Küçültürken ortalama alır. */
export function resample(input: Float32Array, from: number, to = RATE): Float32Array {
  if (from === to) return input;
  const ratio = from / to;
  const out = new Float32Array(Math.floor(input.length / ratio));
  for (let i = 0; i < out.length; i++) {
    const start = i * ratio;
    const end = Math.min(input.length, start + Math.max(1, ratio));
    let sum = 0;
    let n = 0;
    for (let j = Math.floor(start); j < end; j++, n++) sum += input[j];
    out[i] = sum / Math.max(1, n);
  }
  return out;
}
