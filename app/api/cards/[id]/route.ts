import { errorResponse } from "@/lib/api-error";
import { deleteCard, getQueue, updateCard } from "@/lib/cards";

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

// Kartı düzelt: { back?, example?, exampleTr? } → { ok }
export async function PATCH(request: Request, ctx: RouteContext<"/api/cards/[id]">) {
  try {
    const { id } = await ctx.params;
    const body = (await request.json()) as { back?: unknown; example?: unknown; exampleTr?: unknown };
    const str = (v: unknown) => (typeof v === "string" ? v : undefined);
    await updateCard(Number(id), { back: str(body.back), example: str(body.example), exampleTr: str(body.exampleTr) });
    return Response.json({ ok: true });
  } catch (err) {
    return errorResponse(err);
  }
}
