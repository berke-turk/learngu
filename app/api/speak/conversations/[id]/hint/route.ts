import { getHint } from "@/lib/coach";
import { errorResponse } from "@/lib/api-error";

// "Ne diyeceğimi bilmiyorum": koçun son sorusu için ipucu
export async function POST(_request: Request, ctx: RouteContext<"/api/speak/conversations/[id]/hint">) {
  try {
    const { id } = await ctx.params;
    return Response.json(await getHint(Number(id)));
  } catch (err) {
    return errorResponse(err);
  }
}
