import { errorResponse } from "@/lib/api-error";
import { deleteWriting } from "@/lib/writing";

export async function DELETE(_request: Request, ctx: RouteContext<"/api/write/[id]">) {
  try {
    await deleteWriting(Number((await ctx.params).id));
    return Response.json({ ok: true });
  } catch (err) {
    return errorResponse(err);
  }
}
