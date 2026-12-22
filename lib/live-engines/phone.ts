import type { ChatMessage } from "@/lib/coach-types";
import type { LiveEvents, LiveSession, LiveState } from "@/lib/live-engines/types";

/**
 * Telefondaki yerel motor: konuşmayı telefonun kendi tanıması yazıya çevirir (mobile/src/native-speech.ts),
 * cevabı genel model verir. Konuşmanın bittiğine telefon karar verir.
 */
type Recognition = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: { results: ArrayLike<{ 0: { transcript: string } }> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
};

export function createPhoneSession(
  initial: ChatMessage[],
  deps: { say: (text: string) => Promise<void>; hush: () => void; reply: (text: string) => Promise<ChatMessage[]>; lang: string },
  on: LiveEvents,
): LiveSession {
  let state: LiveState = "connecting";
  let messages = initial;
  let turn = 0;
  let quiet = 0;
  let rec: Recognition | null = null;

  const set = (s: LiveState) => {
    if (state === s || state === "ended") return;
    state = s;
    on.onState(s);
  };

  function listen() {
    const mine = ++turn;
    const Ctor = (window as unknown as { SpeechRecognition?: new () => Recognition }).SpeechRecognition;
    if (!Ctor) return on.onError({ key: "micFailed", fatal: true });
    let text = "";
    let error = "";
    set("listening");
    const r = (rec = new Ctor());
    r.lang = deps.lang;
    r.continuous = false;
    r.interimResults = true;
    r.onresult = (e) => {
      if (mine !== turn) return;
      text = Array.from(e.results, (x) => x[0].transcript).join(" ").trim();
      if (!text) return;
      set("hearing");
      on.onMessages([...messages, { role: "user", content: text }]);
    };
    r.onerror = (e) => (error = e.error);
    r.onend = () => {
      if (mine !== turn || state === "ended") return;
      if (text) {
        quiet = 0;
        return void answer(text);
      }
      if (error === "not-allowed") return on.onError({ key: "micDenied", fatal: true });
      // Uzun sessizlikte sonsuza dek açıp kapatma: duraklat, kullanıcı devam ettirsin
      if (++quiet >= 3) {
        on.onError({ key: "notHeard", fatal: false });
        return set("paused");
      }
      setTimeout(() => mine === turn && listen(), 300);
    };
    r.start();
  }

  async function speak(text: string) {
    const mine = ++turn;
    set("speaking");
    await deps.say(text);
    if (mine === turn && state === "speaking") listen();
  }

  async function answer(text: string) {
    const mine = ++turn;
    set("thinking");
    try {
      messages = await deps.reply(text);
      on.onMessages(messages);
      if (mine === turn) await speak(messages.at(-1)!.content);
    } catch (err) {
      on.onMessages(messages);
      on.onError({ message: (err as Error).message, fatal: false });
      if (mine === turn) set("paused");
    }
  }

  const halt = () => {
    turn++;
    deps.hush();
    rec?.abort();
    rec = null;
  };

  return {
    async start() {
      const last = messages.at(-1);
      if (last?.role === "assistant") await speak(last.content);
      else listen();
    },
    interrupt() {
      if (state !== "speaking") return;
      halt();
      listen();
    },
    setPaused(paused) {
      if (paused) {
        halt();
        set("paused");
      } else if (state === "paused") {
        quiet = 0;
        listen();
      }
    },
    async stop() {
      halt();
      set("ended");
    },
  };
}
