import { api } from "@/lib/api-client";
import { openMic, type Mic } from "@/lib/live-engines/mic";
import { TurnDetector } from "@/lib/live-engines/turns";
import type { LiveConfig } from "@/lib/live-types";
import { encodeWav, resample } from "@/lib/stt-filter";

/**
 * Tarayıcının SpeechRecognition arayüzüyle aynı, ama konuşmayı bilgisayardaki Whisper yazıya çevirir.
 * Masaüstü uygulamasında (Electron) ve konuşma tanıması olmayan tarayıcılarda mikrofonu açan budur.
 * Her kısa duraklamada o ana kadarki parça yazıya dökülür; kullanıcı durdurunca kalanı.
 */
type STT = NonNullable<LiveConfig["stt"]>;
let ready = false;

/** Model inmiş mi? Bir kez "evet" olunca bir daha sorulmaz. */
export async function whisperReady(): Promise<boolean> {
  ready ||= (await api<STT>("/api/stt").catch(() => null))?.status === "ready";
  return ready;
}

export class WhisperRecognition {
  lang = "";
  continuous = true;
  interimResults = true;
  onresult: ((e: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null = null;
  onerror: ((e: { error: string }) => void) | null = null;
  onend: (() => void) | null = null;
  private mic: Mic | null = null;
  private detector: TurnDetector | null = null;
  private jobs: Promise<void> = Promise.resolve();
  private done = false;
  private aborted = false;

  start() {
    openMic((frame) => {
      const e = this.done ? null : this.detector?.push(frame);
      if (e?.type === "end") this.send(e.audio);
    }).then(
      (mic) => {
        this.mic = mic;
        this.detector = new TurnDetector(mic.rate, { silenceMs: 900 });
        if (this.done) mic.close(); // açılırken vazgeçildi
      },
      (err: Error) => {
        this.onerror?.({ error: err.name === "NotAllowedError" ? "not-allowed" : "audio-capture" });
        this.finish();
      },
    );
  }

  private send(audio: Float32Array) {
    const wav = encodeWav(resample(audio, this.mic!.rate));
    // Sırayla: parçalar söylendiği sırada yazılsın
    this.jobs = this.jobs.then(async () => {
      if (this.aborted) return;
      try {
        const { text } = await api<{ text: string }>("/api/stt", { method: "POST", body: wav, headers: { "Content-Type": "audio/wav" } });
        if (text && !this.aborted) this.onresult?.({ resultIndex: 0, results: [{ isFinal: true, 0: { transcript: `${text} ` } }] });
      } catch {
        this.onerror?.({ error: "whisper-failed" });
      }
    });
  }

  private finish() {
    if (this.done) return;
    this.done = true;
    this.mic?.close();
    void this.jobs.then(() => this.onend?.());
  }

  stop() {
    if (this.done) return;
    const e = this.detector?.finish();
    if (e?.type === "end") this.send(e.audio);
    this.finish();
  }

  abort() {
    this.aborted = true;
    this.finish();
  }
}
