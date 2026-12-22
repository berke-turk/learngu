import { connection } from "next/server";
import { errorResponse, userError } from "@/lib/api-error";
import { getProfile } from "@/lib/profile";
import { decodeWav } from "@/lib/stt-filter";
import { startSTTDownload, sttState, transcribe } from "@/lib/stt";

/** 60 saniyelik 16 kHz mono 16 bit ses + başlık */
const MAX_BYTES = 60 * 32_000 + 1024;

// Konuşma tanıma modelinin durumu: { status, percent }
export async function GET() {
  await connection();
  try {
    return Response.json(await sttState());
  } catch (err) {
    return errorResponse(err);
  }
}

// audio/wav → { text } (ses kaydedilmez) · JSON { action: "download" } → modeli indirmeye başla
export async function POST(request: Request) {
  try {
    if (request.headers.get("content-type")?.startsWith("application/json")) return Response.json(startSTTDownload());
    if (Number(request.headers.get("content-length") ?? 0) > MAX_BYTES) return userError("audioTooLong", 413);
    const buffer = await request.arrayBuffer();
    if (buffer.byteLength > MAX_BYTES) return userError("audioTooLong", 413);
    const audio = decodeWav(buffer);
    if (!audio) return userError("badAudio");
    if ((await sttState()).status !== "ready") return userError("sttMissing", 409);
    return Response.json({ text: await transcribe(audio, (await getProfile()).targetLanguage) });
  } catch (err) {
    return errorResponse(err);
  }
}
