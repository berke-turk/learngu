import type { ChatMessage } from "@/lib/coach-types";
import type { LiveConnection } from "@/lib/live-types";
import { openMic, type Mic } from "@/lib/live-engines/mic";
import { Transcript } from "@/lib/live-engines/transcript";
import { rms, TurnDetector } from "@/lib/live-engines/turns";
import { micErrorKey, type LiveEvents, type LiveSession, type LiveState } from "@/lib/live-engines/types";
import { resample } from "@/lib/stt-filter";

/** Gemini Live, WebSocket: 16 kHz ses gider, 24 kHz ses gelir. Adres ve kısa ömürlü belirteç sunucudan alınır. */
const OUT_RATE = 24_000;

type ServerMessage = {
  setupComplete?: object;
  goAway?: object;
  serverContent?: {
    modelTurn?: { parts?: { inlineData?: { mimeType?: string; data?: string } }[] };
    inputTranscription?: { text?: string };
    outputTranscription?: { text?: string };
    interrupted?: boolean;
    turnComplete?: boolean;
  };
};

export function toBase64(samples: Float32Array): string {
  const pcm = new Uint8Array(samples.length * 2);
  const view = new DataView(pcm.buffer);
  samples.forEach((x, i) => view.setInt16(i * 2, Math.max(-1, Math.min(1, x)) * 32767, true));
  let bin = "";
  for (let i = 0; i < pcm.length; i += 8192) bin += String.fromCharCode(...pcm.subarray(i, i + 8192));
  return btoa(bin);
}
export function fromBase64(data: string): Float32Array<ArrayBuffer> {
  const bin = atob(data);
  const out = new Float32Array(bin.length >> 1);
  for (let i = 0; i < out.length; i++) {
    const v = bin.charCodeAt(i * 2) | (bin.charCodeAt(i * 2 + 1) << 8);
    out[i] = (v > 32767 ? v - 65536 : v) / 32768;
  }
  return out;
}

export function createGeminiSession(seed: ChatMessage[], connect: () => Promise<LiveConnection>, on: LiveEvents): LiveSession {
  const log = new Transcript(seed.length > 1 ? seed : []);
  let state: LiveState = "connecting";
  let mic: Mic | null = null;
  let ws: WebSocket | null = null;
  let player: AudioContext | null = null;
  let ready = false;
  let paused = false;
  /** Sözü kesilen turun kalan sesi çalınmaz */
  let muted = false;
  /** Sunucu bu tur için hâlâ ses üretiyor mu (ses, çalındığından hızlı gelir) */
  let generating = false;
  let giveUp = 0;
  let playing: AudioBufferSourceNode[] = [];
  let playUntil = 0;
  let pending: Float32Array[] = [];
  // Yalnızca ekrandaki durum için: turun bittiğine sunucu karar verir
  let detector: TurnDetector | null = null;

  const set = (s: LiveState) => {
    if (state === s || state === "ended") return;
    state = s;
    on.onState(s);
    // Ekran "düşünüyor"da takılmasın: sunucu sesi konuşma saymadıysa cevap gelmez
    window.clearTimeout(giveUp);
    if (s === "thinking") giveUp = window.setTimeout(() => state === "thinking" && set("listening"), 10_000);
  };
  const send = (m: object) => ws?.readyState === WebSocket.OPEN && ws.send(JSON.stringify(m));

  function silence() {
    for (const n of playing) {
      n.onended = null;
      n.stop();
    }
    playing = [];
    playUntil = 0;
  }

  function play(samples: Float32Array<ArrayBuffer>) {
    if (!player || !samples.length) return;
    const buffer = player.createBuffer(1, samples.length, OUT_RATE);
    buffer.copyToChannel(samples, 0);
    const node = player.createBufferSource();
    node.buffer = buffer;
    node.connect(player.destination);
    playUntil = Math.max(playUntil, player.currentTime + 0.05);
    node.start(playUntil);
    playUntil += buffer.duration;
    playing.push(node);
    on.onLevel(Math.min(1, rms(samples) * 5));
    set("speaking");
    node.onended = () => {
      playing = playing.filter((n) => n !== node);
      if (!playing.length && state === "speaking") set("listening");
    };
  }

  function onFrame(frame: Float32Array) {
    if (!ready || !mic) return;
    // Duraklatılınca sessizlik gönderilir: hiç veri gelmezse sunucu iki dakikada bağlantıyı kapatır
    pending.push(paused ? new Float32Array(frame.length) : frame);
    const size = Math.round(mic.rate / 10);
    let have = pending.reduce((n, f) => n + f.length, 0);
    if (have >= size) {
      const all = new Float32Array(have);
      let at = 0;
      for (const f of pending) {
        all.set(f, at);
        at += f.length;
      }
      at = 0;
      for (; have >= size; have -= size, at += size) {
        const data = toBase64(resample(all.subarray(at, at + size), mic.rate));
        send({ realtimeInput: { audio: { data, mimeType: "audio/pcm;rate=16000" } } });
      }
      pending = have ? [all.slice(at)] : [];
    }
    if (paused || state === "speaking") return;
    on.onLevel(Math.min(1, rms(frame) * 9));
    const e = detector!.push(frame);
    if (e?.type === "start") set("hearing");
    else if (e?.type === "cancel") set("listening");
    else if (e?.type === "end") set("thinking");
  }

  function onMessage(m: ServerMessage) {
    if (m.setupComplete) {
      ready = true;
      set("thinking");
      send({ realtimeInput: { text: "(Begin now.)" } });
      return;
    }
    const c = m.serverContent;
    if (!c) return;
    if (c.modelTurn) generating = true;
    if (c.inputTranscription?.text) log.addUser(c.inputTranscription.text);
    if (c.outputTranscription?.text && !muted) log.addCoach(c.outputTranscription.text);
    if (c.inputTranscription?.text || c.outputTranscription?.text) on.onMessages(log.messages);
    if (c.interrupted) {
      silence();
      if (state === "speaking") set("hearing");
    } else if (!muted && !paused) {
      for (const p of c.modelTurn?.parts ?? []) {
        if (p.inlineData?.data && p.inlineData.mimeType?.startsWith("audio/pcm")) play(fromBase64(p.inlineData.data));
      }
    }
    if (c.turnComplete || c.interrupted) {
      log.endTurn();
      muted = generating = false;
      detector?.reset();
      if (!playing.length && !paused && state === "thinking") set("listening");
    }
  }

  function close() {
    ready = false;
    window.clearTimeout(giveUp);
    silence();
    mic?.close();
    if (player && player.state !== "closed") void player.close();
    if (ws && ws.readyState <= WebSocket.OPEN) ws.close(1000);
  }
  function lost(message?: string) {
    if (state === "ended") return;
    close();
    on.onError(message ? { message, fatal: true } : { key: "disconnected", fatal: true });
  }

  return {
    async start() {
      try {
        player = new AudioContext({ sampleRate: OUT_RATE });
        mic = await openMic(onFrame);
      } catch (err) {
        close();
        return on.onError({ key: micErrorKey(err), fatal: true });
      }
      detector = new TurnDetector(mic.rate, { silenceMs: 1100 });
      if (state === "ended") return close();
      try {
        await player.resume();
        const c = await connect();
        if ((state as LiveState) === "ended" || c.engine !== "gemini") return close();
        ws = new WebSocket(c.url);
        ws.binaryType = "arraybuffer";
        ws.onopen = () => send({ setup: c.setup });
        ws.onmessage = (e) => onMessage(JSON.parse(typeof e.data === "string" ? e.data : new TextDecoder().decode(e.data as ArrayBuffer)));
        ws.onclose = (e) => {
          if (e.code === 1000 && state === "ended") return;
          // Kurulum kabul edilmediyse nedeni göster (yanlış model adı, dolmuş kota)
          lost(ready ? undefined : e.reason || undefined);
        };
      } catch (err) {
        lost((err as Error).message);
      }
    },
    interrupt() {
      if (state !== "speaking") return;
      muted = generating;
      silence();
      set("listening");
    },
    setPaused(on) {
      paused = on;
      if (on) {
        muted = generating || state === "thinking";
        silence();
        detector?.reset();
        set("paused");
      } else if (state === "paused") set("listening");
    },
    async stop() {
      set("ended");
      close();
    },
  };
}
