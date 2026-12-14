import { errorResponse } from "@/lib/api-error";
import { answerReading } from "@/lib/reading";

// Soru cevabı: { index, answer } → güncel metin
export async function POST(request: Request, ctx: RouteContext<"/api/read/[id]/answer">) {
  try {
    const { id } = await ctx.params;
    const { index, answer } = (await request.json()) as { index?: number; answer?: string };
    if (typeof index !== "number" || typeof answer !== "string" || answer.length > 200) {
      return Response.json({ error: "index ve answer gerekli" }, { status: 400 });
    }
    return Response.json(await answerReading(Number(id), index, answer));
  } catch (err) {
    return errorResponse(err);
  }
}
