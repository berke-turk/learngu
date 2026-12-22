import type { ChatMessage } from "@/lib/coach-types";
import type { LiveConnection } from "@/lib/live-types";
import { openStream } from "@/lib/live-engines/mic";
import { Transcript } from "@/lib/live-engines/transcript";
import { rms } from "@/lib/live-engines/turns";
import { micErrorKey, type LiveEvents, type LiveSession, type LiveState } from "@/lib/live-engines/types";

/** OpenAI Realtime, WebRTC: ses iki yönde de doğrudan akar, sözün kesilebilir. Bağlantıyı sunucu kurar (lib/live-connect.ts). */
export function createOpenAISession(
  seed: ChatMessage[],
  connect: (sdp: string) => Promise<LiveConnection>,
  on: LiveEvents,
): LiveSession {
  // Yalnızca açılış cümlesi varsa onu model kendi sesiyle söyler ve dökümü ondan gelir
  const log = new Transcript(seed.length > 1 ? seed : []);
  let state: LiveState = "connecting";
  let stream: MediaStream | null = null;
  let pc: RTCPeerConnection | null = null;
  let dc: RTCDataChannel | null = null;
  let context: AudioContext | null = null;
  let meter = 0;
  const audio = new Audio();
  audio.autoplay = true;

  const set = (s: LiveState) => {
    if (state === s || state === "ended" || (state === "paused" && s !== "ended")) return;
    state = s;
    on.onState(s);
  };
  const send = (event: object) => dc?.readyState === "open" && dc.send(JSON.stringify(event));
  const changed = () => on.onMessages(log.messages);

  function watch(source: MediaStream, when: () => boolean) {
    const analyser = context!.createAnalyser();
    analyser.fftSize = 1024;
    context!.createMediaStreamSource(source).connect(analyser);
    const data = new Float32Array(analyser.fftSize);
    return () => {
      if (!when()) return;
      analyser.getFloatTimeDomainData(data);
      on.onLevel(Math.min(1, rms(data) * 9));
    };
  }

  function lost() {
    if (state === "ended") return;
    close();
    on.onError({ key: "disconnected", fatal: true });
  }

  function onEvent(e: { type: string; item_id?: string; delta?: string; transcript?: string; error?: { message?: string; code?: string } }) {
    switch (e.type) {
      case "input_audio_buffer.speech_started":
        return set("hearing");
      case "input_audio_buffer.speech_stopped":
        return set("thinking");
      case "input_audio_buffer.committed":
        log.byId(e.item_id!, "user");
        return changed();
      case "conversation.item.input_audio_transcription.delta":
        log.byId(e.item_id!, "user", { append: e.delta });
        return changed();
      case "conversation.item.input_audio_transcription.completed":
        log.byId(e.item_id!, "user", { text: e.transcript ?? "" });
        return changed();
      case "conversation.item.input_audio_transcription.failed":
        return on.onError({ key: "transcript", fatal: false });
      case "response.output_audio_transcript.delta":
        log.byId(e.item_id!, "assistant", { append: e.delta });
        return changed();
      case "response.output_audio_transcript.done":
        log.byId(e.item_id!, "assistant", { text: e.transcript ?? "" });
        return changed();
      case "output_audio_buffer.started":
        return set("speaking");
      case "output_audio_buffer.stopped":
      case "output_audio_buffer.cleared":
        if (state === "speaking") set("listening");
        return;
      case "error":
        // Bitmiş bir cevabı durdurmaya çalışmak hata değildir
        if (e.error?.code === "response_cancel_not_active") return;
        return on.onError({ message: e.error?.message ?? "Realtime API", fatal: false });
    }
  }

  function close() {
    window.clearInterval(meter);
    stream?.getTracks().forEach((t) => t.stop());
    dc?.close();
    pc?.close();
    audio.srcObject = null;
    if (context && context.state !== "closed") void context.close();
  }

  return {
    async start() {
      try {
        stream = await openStream();
      } catch (err) {
        return on.onError({ key: micErrorKey(err), fatal: true });
      }
      if (state === "ended") return close();
      try {
        context = new AudioContext();
        pc = new RTCPeerConnection();
        const meters = [watch(stream, () => state === "listening" || state === "hearing")];
        meter = window.setInterval(() => meters.forEach((m) => m()), 60);
        pc.ontrack = (e) => {
          audio.srcObject = e.streams[0];
          void audio.play().catch(() => undefined);
          meters.push(watch(e.streams[0], () => state === "speaking"));
        };
        pc.onconnectionstatechange = () => {
          if (pc && ["failed", "closed"].includes(pc.connectionState)) lost();
        };
        pc.addTrack(stream.getAudioTracks()[0], stream);
        dc = pc.createDataChannel("oai-events");
        dc.onmessage = (e) => onEvent(JSON.parse(String(e.data)));
        dc.onclose = lost;
        dc.onopen = () => {
          set("thinking");
          send({ type: "response.create" });
        };
        await pc.setLocalDescription(await pc.createOffer());
        const answer = await connect(pc.localDescription!.sdp);
        if ((state as LiveState) === "ended") return close();
        if (answer.engine === "openai") await pc.setRemoteDescription({ type: "answer", sdp: answer.sdp });
      } catch (err) {
        close();
        on.onError({ message: (err as Error).message, fatal: true });
      }
    },
    interrupt() {
      send({ type: "response.cancel" });
      send({ type: "output_audio_buffer.clear" });
      set("listening");
    },
    setPaused(paused) {
      const track = stream?.getAudioTracks()[0];
      if (track) track.enabled = !paused;
      if (paused) {
        this.interrupt();
        set("paused");
      } else if (state === "paused") {
        state = "listening";
        on.onState(state);
      }
    },
    async stop() {
      // Son sözün dökümü birazdan gelebilir
      if (stream) stream.getAudioTracks().forEach((t) => (t.enabled = false));
      audio.pause();
      for (let i = 0; i < 15 && log.waiting && dc?.readyState === "open"; i++) await new Promise((r) => setTimeout(r, 100));
      set("ended");
      state = "ended";
      close();
    },
  };
}
