import { errorResponse } from "@/lib/api-error";
import { deleteCard, getQueue } from "@/lib/cards";

// Kartı sil → güncel kuyruk
export async function DELETE(_request: Request, ctx: RouteContext<"/api/cards/[id]">) {
  try {
    const { id } = await ctx.params;
    await deleteCard(Number(id));
    return Response.json(await getQueue());
  } catch (err) {
    return errorResponse(err);
  }
}
