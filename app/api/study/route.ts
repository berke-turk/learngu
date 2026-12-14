import { errorResponse } from "@/lib/api-error";
import { BLOCK_KEYS, type BlockKey } from "@/lib/blocks";
import { addStudyMinutes } from "@/lib/study";

// Çalışma süresi: sayfa açık ve kullanıcı aktifken tarayıcı dakikada bir { block } gönderir.
export async function POST(request: Request) {
  try {
    const { block } = (await request.json()) as { block?: string };
    if (!BLOCK_KEYS.includes(block as BlockKey)) {
      return Response.json({ error: "Geçersiz blok" }, { status: 400 });
    }
    const s = await addStudyMinutes(block as BlockKey, 1);
    return Response.json({ minutes: s?.minutes ?? 0, completed: s?.completed ?? false });
  } catch (err) {
    return errorResponse(err);
  }
}
