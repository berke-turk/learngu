import { addLabel, removeLabel } from "@/lib/ai-log";
import { errorResponse, userError } from "@/lib/api-error";
import { db } from "@/lib/db";

// Bir yapay zekâ cevabına 👍/👎 (eğitim verisi): { rating: "good" | "bad" | null }
// Sohbet cevapları kendi rotasını kullanır (/api/speak/conversations/[id]/rating); bu, kaydı başka yerde tutulmayan
// tek seferlik cevaplar içindir (ör. seçili metin çevirisi).
const RATEABLE = new Set(["selection.translate"]);

export async function POST(request: Request, ctx: RouteContext<"/api/ai-calls/[id]/rating">) {
  try {
    const id = Number((await ctx.params).id);
    const { rating } = (await request.json()) as { rating?: string | null };
    if (!(rating === "good" || rating === "bad" || rating === null)) {
      return Response.json({ error: "rating: good | bad | null" }, { status: 400 });
    }
    const call = await db.aiCall.findUnique({ where: { id }, select: { task: true } });
    if (!call || !RATEABLE.has(call.task)) return userError("notRateable", 404);

    if (rating) await addLabel(id, { verdict: rating, source: "user", reason: "rating" });
    else await removeLabel(id, "user", "rating");
    return Response.json({ id, rating });
  } catch (err) {
    return errorResponse(err);
  }
}
