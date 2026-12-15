import { headers } from "next/headers";
import { connection } from "next/server";
import { errorResponse } from "@/lib/api-error";
import { db } from "@/lib/db";
import { getActiveProfile, getProfileId } from "@/lib/profile";
import { guessLanguage, isLanguageCode } from "@/lib/languages";
import {
  cancelModelDownload,
  getSetupState,
  startModelDownload,
  setAnthropicKey,
  setOpenAI,
  setLocalModelFile,
  switchToLocal,
  type ModelChoiceId,
} from "@/lib/setup";

/** Kurulum durumu + ana dil (kayıtlı değilse tarayıcı/işletim sistemi dilinden tahmin). */
async function fullState() {
  const [setup, profile, h] = await Promise.all([getSetupState(), getActiveProfile(), headers()]);
  return {
    ...setup,
    nativeLanguage: profile?.nativeLanguage ?? null,
    guessedLanguage: guessLanguage(h.get("accept-language")) ?? "en",
  };
}

// Kurulum durumu: donanım, model seçenekleri, indirme ilerlemesi, ana dil
export async function GET() {
  await connection();
  try {
    return Response.json(await fullState());
  } catch (err) {
    return errorResponse(err);
  }
}

// { action: "download", modelId } | { action: "cancel" } | { action: "file", path } | { action: "anthropic", key } | { action: "openai", preset, baseUrl?, model, key } | { action: "local" } | { action: "language", code }
export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      action?: string;
      modelId?: string;
      path?: string;
      key?: string;
      code?: string;
      preset?: string;
      baseUrl?: string;
      model?: string;
    };
    switch (body.action) {
      case "download":
        await startModelDownload(body.modelId as ModelChoiceId);
        break;
      case "cancel":
        await cancelModelDownload();
        break;
      case "file":
        setLocalModelFile(String(body.path ?? ""));
        break;
      case "anthropic":
        setAnthropicKey(String(body.key ?? ""));
        break;
      case "openai":
        setOpenAI(body);
        break;
      case "local":
        switchToLocal();
        break;
      case "language":
        if (!isLanguageCode(body.code)) return Response.json({ error: "Unknown language" }, { status: 400 });
        await db.profile.update({ where: { id: await getProfileId() }, data: { nativeLanguage: body.code } });
        break;
      default:
        return Response.json({ error: "Unknown action" }, { status: 400 });
    }
    return Response.json(await fullState());
  } catch (err) {
    return errorResponse(err);
  }
}
