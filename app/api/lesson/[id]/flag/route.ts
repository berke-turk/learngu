import { errorResponse } from "@/lib/api-error";
import { flagExercise } from "@/lib/lesson";

// "Bu soru hatalı" işareti: { index, flagged } → güncel ders
export async function POST(request: Request, ctx: RouteContext<"/api/lesson/[id]/flag">) {
  try {
    const { id } = await ctx.params;
    const { index, flagged } = (await request.json()) as { index?: number; flagged?: boolean };
    if (typeof index !== "number" || typeof flagged !== "boolean") {
      return Response.json({ error: "index ve flagged gerekli" }, { status: 400 });
    }
    return Response.json(await flagExercise(Number(id), index, flagged));
  } catch (err) {
    return errorResponse(err);
  }
}
