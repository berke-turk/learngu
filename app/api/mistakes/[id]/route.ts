import { setMistakeFlag } from "@/lib/coach";
import { errorResponse } from "@/lib/api-error";

// "Bu düzeltme yanlış" işareti: { flaggedWrong: boolean }
export async function PATCH(request: Request, ctx: RouteContext<"/api/mistakes/[id]">) {
  try {
    const { id } = await ctx.params;
    const { flaggedWrong } = (await request.json()) as { flaggedWrong?: boolean };
    const mistake = await setMistakeFlag(Number(id), Boolean(flaggedWrong));
    return Response.json({ id: mistake.id, flaggedWrong: mistake.flaggedWrong });
  } catch (err) {
    return errorResponse(err);
  }
}
