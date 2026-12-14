import { errorResponse, userError } from "@/lib/api-error";
import { DEFAULT_VOICE, synthesize, TTS_VOICES, type TTSVoice } from "@/lib/tts";

// Metni Kokoro ile WAV sese çevirir: { text, voice?, speed? }
export async function POST(request: Request) {
  try {
    const { text, voice, speed } = (await request.json()) as { text?: string; voice?: string; speed?: number };
    const clean = text?.trim();
    if (!clean) return userError("emptyText");
    if (clean.length > 1000) return userError("textTooLong");

    const v = TTS_VOICES.includes(voice as TTSVoice) ? (voice as TTSVoice) : DEFAULT_VOICE;
    const s = typeof speed === "number" && speed >= 0.5 && speed <= 1.5 ? speed : 1;
    const wav = await synthesize(clean, v, s);
    return new Response(wav, { headers: { "Content-Type": "audio/wav", "Cache-Control": "no-store" } });
  } catch (err) {
    return errorResponse(err);
  }
}
