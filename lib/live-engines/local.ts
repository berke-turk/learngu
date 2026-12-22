import type { ChatMessage } from "@/lib/coach-types";
import { openMic, type Mic } from "@/lib/live-engines/mic";
import { rms, TurnDetector } from "@/lib/live-engines/turns";
import { micErrorKey, type LiveEvents, type LiveSession, type LiveState } from "@/lib/live-engines/types";
import { encodeWav, resample } from "@/lib/stt-filter";

/**
 * Yerel motor: konuşma → metin (Whisper) → genel model → ses. Sırayla konuşulur: koç konuşurken mikrofon
 * dinlenmez, böylece kendi sesine cevap vermez.
 */
export type LocalDeps = {
  /** Cevabı seslendirir; ses bittiğinde ya da kesildiğinde çözülür */
  say: (text: string) => Promise<void>;
  hush: () => void;
  transcribe: (wav: ArrayBuffer) => Promise<string>;
  reply: (text: string) => Promise<ChatMessage[]>;
  silenceMs: number;
  pushToTalk: boolean;
};

export function createLocalSession(initial: ChatMessage[], deps: LocalDeps, on: LiveEvents): LiveSession {
  let state: LiveState = "connecting";
  let mic: Mic | null = null;
  let detector: TurnDetector | null = null;
  let messages = initial;
  let held = false;
  /** Her sıra değişiminde artar: gecikmiş bir cevap ya da ses bitişi eski sırayı geri getirmesin */
  let turn = 0;

  const set = (s: LiveState) => {
    if (state === s || state === "ended") return;
    state = s;
    on.onState(s);
  };
  const listen = () => {
    detector?.reset();
    set("listening");
  };

  async function speak(text: string) {
    const mine = ++turn;
    set("speaking");
    await deps.say(text);
    if (mine === turn && state === "speaking") listen();
  }

  async function handle(audio: Float32Array) {
    const mine = ++turn;
    const alive = () => mine === turn && state === "thinking";
    set("thinking");
    try {
      const text = await deps.transcribe(encodeWav(resample(audio, mic!.rate)));
      if (!alive()) return;
      if (!text) {
        on.onError({ key: "notHeard", fatal: false });
        return listen();
      }
      on.onMessages([...messages, { role: "user", content: text }]);
      messages = await deps.reply(text);
      // Bu arada duraklatıldıysa ya da bitirildiyse kayıt durur, ses çalmaz
      on.onMessages(messages);
      if (!alive()) return;
      await speak(messages.at(-1)!.content);
    } catch (err) {
      on.onMessages(messages);
      on.onError({ message: (err as Error).message, fatal: false });
      if (alive()) listen();
    }
  }

  function onFrame(frame: Float32Array) {
    if (state !== "listening" && state !== "hearing") return;
    on.onLevel(Math.min(1, rms(frame) * 9));
    if (deps.pushToTalk && !held) return;
    const e = detector!.push(frame);
    if (e?.type === "start") set("hearing");
    else if (e?.type === "cancel") listen();
    else if (e?.type === "end") void handle(e.audio);
  }

  return {
    async start() {
      try {
        mic = await openMic(onFrame);
      } catch (err) {
        on.onError({ key: micErrorKey(err), fatal: true });
        return;
      }
      if (state === "ended") return mic.close(); // açılırken vazgeçildi
      detector = new TurnDetector(mic.rate, { silenceMs: deps.pushToTalk ? 60_000 : deps.silenceMs });
      const last = messages.at(-1);
      if (last?.role === "assistant") await speak(last.content);
      else listen();
    },
    interrupt() {
      if (state !== "speaking") return;
      turn++;
      deps.hush();
      listen();
    },
    setPaused(paused) {
      if (paused) {
        turn++;
        deps.hush();
        detector?.reset();
        set("paused");
      } else if (state === "paused") listen();
    },
    hold(down) {
      if (!deps.pushToTalk || down === held) return;
      if (down) {
        if (state === "speaking") this.interrupt();
        if (state !== "listening") return;
        held = true;
        detector!.begin();
        set("hearing");
        return;
      }
      held = false;
      const e = detector!.finish();
      if (e?.type === "end") void handle(e.audio);
      else if (state === "hearing") {
        on.onError({ key: "notHeard", fatal: false });
        listen();
      }
    },
    async stop() {
      turn++;
      deps.hush();
      set("ended");
      mic?.close();
    },
  };
}
