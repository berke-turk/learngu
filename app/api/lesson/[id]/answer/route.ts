import { errorResponse, userError } from "@/lib/api-error";
import { answerExercise } from "@/lib/lesson";

// Alıştırma cevabı: { index, answer } → güncel ders
export async function POST(request: Request, ctx: RouteContext<"/api/lesson/[id]/answer">) {
  try {
    const { id } = await ctx.params;
    const { index, answer } = (await request.json()) as { index?: number; answer?: string };
    if (typeof index !== "number" || typeof answer !== "string") {
      return Response.json({ error: "index ve answer gerekli" }, { status: 400 });
    }
    if (answer.length > 500) return userError("answerTooLong");
    return Response.json(await answerExercise(Number(id), index, answer));
  } catch (err) {
    return errorResponse(err);
  }
}
