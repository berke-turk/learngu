import { errorResponse } from "@/lib/api-error";
import { submitWeeklyTest } from "@/lib/weekly-test";

// Sınavı bitir: { answers: string[] } → sonuç; seviye ilerlemesi güncellenir
export async function POST(request: Request, ctx: RouteContext<"/api/test/[id]">) {
  try {
    const { id } = await ctx.params;
    const { answers } = (await request.json()) as { answers?: unknown };
    const clean = Array.isArray(answers) ? answers.slice(0, 50).map((a) => (typeof a === "string" ? a : "")) : [];
    return Response.json(await submitWeeklyTest(Number(id), clean));
  } catch (err) {
    return errorResponse(err);
  }
}
