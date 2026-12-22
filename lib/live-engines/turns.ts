/**
 * Mikrofon akışını konuşma turlarına böler (saf; testler: tests/live.test.ts).
 * Eşik ortam gürültüsüne uyar; öğrenci düşünürken verdiği kısa ara turu bitirmez.
 */
export type TurnOptions = {
  /** Bu kadar sessizlik turu bitirir */
  silenceMs: number;
  /** Bundan kısa sesler (öksürük, tık) tur sayılmaz */
  minSpeechMs?: number;
  maxMs?: number;
};

export type TurnEvent = { type: "start" } | { type: "end"; audio: Float32Array } | { type: "cancel" };

const PRE_ROLL_MS = 400;

export class TurnDetector {
  private noise = 0.004;
  private speaking = false;
  private voicedMs = 0;
  private quietMs = 0;
  private lengthMs = 0;
  private loudRunMs = 0;
  private chunks: Float32Array[] = [];
  private pre: Float32Array[] = [];

  constructor(
    private rate: number,
    public options: TurnOptions,
  ) {}

  get active() {
    return this.speaking;
  }

  /** Bir ses parçası ekle (10–100 ms). */
  push(frame: Float32Array): TurnEvent | null {
    const ms = (frame.length / this.rate) * 1000;
    const level = rms(frame);
    // Başlamak için belirgin ses, sürmek için daha azı yeter (kelime sonları kısılır)
    const loud = level > Math.max(0.012, this.noise * (this.speaking ? 2 : 3.2));

    if (!this.speaking) {
      // Gürültü tabanı: hızla iner, yavaş çıkar
      this.noise = level < this.noise ? this.noise * 0.8 + level * 0.2 : Math.min(0.05, this.noise * 0.99 + level * 0.01);
      this.pre.push(frame);
      while (this.pre.length > 1 && length(this.pre) - this.pre[0].length > (PRE_ROLL_MS / 1000) * this.rate) this.pre.shift();
      this.loudRunMs = loud ? this.loudRunMs + ms : 0;
      if (this.loudRunMs < 60) return null;
      this.speaking = true;
      this.chunks = this.pre;
      this.pre = [];
      this.voicedMs = this.loudRunMs;
      this.quietMs = 0;
      this.lengthMs = (length(this.chunks) / this.rate) * 1000;
      return { type: "start" };
    }

    this.chunks.push(frame);
    this.lengthMs += ms;
    if (loud) {
      this.voicedMs += ms;
      this.quietMs = 0;
    } else this.quietMs += ms;
    if (this.quietMs >= this.options.silenceMs || this.lengthMs >= (this.options.maxMs ?? 55_000)) return this.finish();
    return null;
  }

  /** Turu şimdi bitir (bas-konuş bırakıldı). */
  finish(): TurnEvent | null {
    if (!this.speaking) return null;
    const enough = this.voicedMs >= (this.options.minSpeechMs ?? 250);
    const audio = join(this.chunks);
    this.reset();
    return enough ? { type: "end", audio } : { type: "cancel" };
  }

  /** Bas-konuş: ses beklemeden kaydı başlat. */
  begin() {
    this.reset();
    this.speaking = true;
    this.voicedMs = 0;
  }

  reset() {
    this.speaking = false;
    this.voicedMs = this.quietMs = this.lengthMs = this.loudRunMs = 0;
    this.chunks = [];
    this.pre = [];
  }
}

export function rms(frame: Float32Array): number {
  let sum = 0;
  for (const x of frame) sum += x * x;
  return Math.sqrt(sum / Math.max(1, frame.length));
}
const length = (list: Float32Array[]) => list.reduce((n, c) => n + c.length, 0);
function join(list: Float32Array[]) {
  const out = new Float32Array(length(list));
  let at = 0;
  for (const c of list) {
    out.set(c, at);
    at += c.length;
  }
  return out;
}
