import { errorResponse } from "@/lib/api-error";
import { rateReply } from "@/lib/coach";

// Koç cevabına 👍/👎: { index, rating: "good" | "bad" | null } → güncel sohbet
export async function POST(request: Request, ctx: RouteContext<"/api/speak/conversations/[id]/rating">) {
  try {
    const { id } = await ctx.params;
    const { index, rating } = (await request.json()) as { index?: number; rating?: string | null };
    if (typeof index !== "number" || !(rating === "good" || rating === "bad" || rating === null)) {
      return Response.json({ error: "index ve rating (good | bad | null) gerekli" }, { status: 400 });
    }
    return Response.json(await rateReply(Number(id), index, rating));
  } catch (err) {
    return errorResponse(err);
  }
}
