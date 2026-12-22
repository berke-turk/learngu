/** Mikrofonu açar ve ham ses parçalarını verir (AudioWorklet; ses iş parçacığı ekranı bekletmez). */
const WORKLET = `registerProcessor("learngu-mic", class extends AudioWorkletProcessor {
  constructor() { super(); this.buf = new Float32Array(1024); this.n = 0; }
  process(inputs) {
    const ch = inputs[0][0];
    if (ch) for (let i = 0; i < ch.length; i++) {
      this.buf[this.n++] = ch[i];
      if (this.n === this.buf.length) { this.port.postMessage(this.buf.slice()); this.n = 0; }
    }
    return true;
  }
});`;

export type Mic = { rate: number; stream: MediaStream; context: AudioContext; close: () => void };

export const openStream = () =>
  navigator.mediaDevices.getUserMedia({
    // Yankı giderme: hoparlörden gelen koç sesi mikrofona karışmasın
    audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true },
  });

export async function openMic(onFrame: (frame: Float32Array) => void): Promise<Mic> {
  const stream = await openStream();
  const context = new AudioContext();
  try {
    await context.resume();
    const url = URL.createObjectURL(new Blob([WORKLET], { type: "text/javascript" }));
    await context.audioWorklet.addModule(url).finally(() => URL.revokeObjectURL(url));
    const node = new AudioWorkletNode(context, "learngu-mic", { numberOfOutputs: 0 });
    node.port.onmessage = (e: MessageEvent<Float32Array>) => onFrame(e.data);
    context.createMediaStreamSource(stream).connect(node);
  } catch (err) {
    stream.getTracks().forEach((t) => t.stop());
    void context.close();
    throw err;
  }
  return {
    rate: context.sampleRate,
    stream,
    context,
    close() {
      stream.getTracks().forEach((t) => t.stop());
      if (context.state !== "closed") void context.close();
    },
  };
}
