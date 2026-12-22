import { errorResponse, userError } from "@/lib/api-error";
import { answerMistakeReview } from "@/lib/mistake-review";

// Hatanın düzeltmesi: { answer, accept? } → { correct, corrected, explanationTr, mastered }
export async function POST(request: Request, ctx: RouteContext<"/api/mistakes/review/[id]">) {
  try {
    const { id } = await ctx.params;
    const { answer, accept } = (await request.json()) as { answer?: unknown; accept?: unknown };
    const typed = typeof answer === "string" ? answer : "";
    if (typed.length > 500) return await userError("answerTooLong");
    return Response.json(await answerMistakeReview(Number(id), typed, accept === true));
  } catch (err) {
    return errorResponse(err);
  }
}
