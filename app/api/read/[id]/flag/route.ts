import { errorResponse } from "@/lib/api-error";
import { flagReadingQuestion } from "@/lib/reading";

// "Bu soru hatalı": { index, flagged }
export async function POST(request: Request, ctx: RouteContext<"/api/read/[id]/flag">) {
  try {
    const { id } = await ctx.params;
    const { index, flagged } = (await request.json()) as { index?: number; flagged?: boolean };
    if (typeof index !== "number" || typeof flagged !== "boolean") {
      return Response.json({ error: "index ve flagged gerekli" }, { status: 400 });
    }
    return Response.json(await flagReadingQuestion(Number(id), index, flagged));
  } catch (err) {
    return errorResponse(err);
  }
}
