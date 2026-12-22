import { Capacitor } from "@capacitor/core";
import { SpeechRecognition } from "@capacitor-community/speech-recognition";
import { TextToSpeech } from "@capacitor-community/text-to-speech";

/**
 * Android WebView'da tarayıcının ses arayüzleri yoktur. Onların yerine telefonun kendi sesi ve konuşma
 * tanıması aynı arayüzle konur; böylece uygulamanın hook'ları (hooks/use-speech-*.ts) değişmeden çalışır.
 */
class Utterance {
  lang = "";
  rate = 1;
  voice: SpeechSynthesisVoice | null = null;
  onend: (() => void) | null = null;
  onerror: ((e: { error: string }) => void) | null = null;
  constructor(readonly text: string) {}
}

class NativeSynthesis extends EventTarget {
  speaking = false;
  private current: Utterance | null = null;
  private voices: SpeechSynthesisVoice[] = [];

  constructor() {
    super();
    void TextToSpeech.getSupportedVoices()
      .then(({ voices }) => (this.voices = voices))
      // Ses listesi veremeyen motorlarda dil listesi yeter
      .then(async () => {
        if (this.voices.length) return;
        const { languages } = await TextToSpeech.getSupportedLanguages();
        this.voices = languages.map((lang) => ({ lang, name: lang, localService: true, default: false, voiceURI: lang }));
      })
      .catch(() => undefined)
      .finally(() => this.dispatchEvent(new Event("voiceschanged")));
  }
  getVoices() {
    return this.voices;
  }
  speak(u: Utterance) {
    this.current = u;
    this.speaking = true;
    const done = (error?: string) => {
      if (this.current !== u) return; // iptal edildi
      this.current = null;
      this.speaking = false;
      if (error) u.onerror?.({ error });
      else u.onend?.();
    };
    TextToSpeech.speak({ text: u.text, lang: u.lang, rate: u.rate }).then(
      () => done(),
      (err: Error) => done(err.message),
    );
  }
  cancel() {
    const u = this.current;
    this.current = null;
    this.speaking = false;
    if (!u) return;
    void TextToSpeech.stop().catch(() => undefined);
    u.onerror?.({ error: "canceled" });
  }
}

class NativeRecognition {
  lang = "";
  continuous = false;
  interimResults = false;
  onresult: ((e: unknown) => void) | null = null;
  onerror: ((e: { error: string }) => void) | null = null;
  onend: (() => void) | null = null;
  private text = "";
  private ended = false;

  private report(isFinal: boolean) {
    this.onresult?.({ resultIndex: 0, results: [{ isFinal, 0: { transcript: this.text } }] });
  }
  private finish(error?: string) {
    if (this.ended) return;
    this.ended = true;
    void SpeechRecognition.removeAllListeners();
    if (error) this.onerror?.({ error });
    else if (this.text) this.report(true);
    this.onend?.();
  }
  start() {
    void (async () => {
      const { speechRecognition } = await SpeechRecognition.requestPermissions();
      if (speechRecognition !== "granted") return this.finish("not-allowed");
      await SpeechRecognition.addListener("partialResults", ({ matches }) => {
        if (matches?.[0]) this.text = matches[0];
        this.report(false);
      });
      await SpeechRecognition.addListener("listeningState", ({ status }) => {
        if (status === "stopped") this.finish();
      });
      await SpeechRecognition.start({ language: this.lang, maxResults: 1, partialResults: true, popup: false });
    })().catch((err: Error) => this.finish(/no match|no speech/i.test(err.message) ? "no-speech" : err.message));
  }
  stop() {
    void SpeechRecognition.stop().catch(() => undefined);
    // Bazı telefonlar "stopped" olayını göndermez
    setTimeout(() => this.finish(), 800);
  }
  abort() {
    this.text = "";
    this.stop();
  }
}

export function installNativeSpeech() {
  if (!Capacitor.isNativePlatform()) return; // bilgisayarda denerken tarayıcının kendi sesi
  const define = (name: string, value: unknown) => Object.defineProperty(window, name, { value, configurable: true });
  define("speechSynthesis", new NativeSynthesis());
  define("SpeechSynthesisUtterance", Utterance);
  define("SpeechRecognition", NativeRecognition);
}
