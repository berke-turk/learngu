import { connection } from "next/server";
import { errorResponse } from "@/lib/api-error";
import { deleteReading, getReading } from "@/lib/reading";

// Bitmiş bir okumayı yeniden aç
export async function GET(_request: Request, ctx: RouteContext<"/api/read/[id]">) {
  await connection();
  try {
    return Response.json(await getReading(Number((await ctx.params).id)));
  } catch (err) {
    return errorResponse(err);
  }
}

export async function DELETE(_request: Request, ctx: RouteContext<"/api/read/[id]">) {
  try {
    await deleteReading(Number((await ctx.params).id));
    return Response.json({ ok: true });
  } catch (err) {
    return errorResponse(err);
  }
}
