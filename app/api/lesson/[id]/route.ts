import { connection } from "next/server";
import { errorResponse } from "@/lib/api-error";
import { deleteLesson, getLesson } from "@/lib/lesson";

// Bitmiş bir dersi yeniden aç
export async function GET(_request: Request, ctx: RouteContext<"/api/lesson/[id]">) {
  await connection();
  try {
    return Response.json(await getLesson(Number((await ctx.params).id)));
  } catch (err) {
    return errorResponse(err);
  }
}

export async function DELETE(_request: Request, ctx: RouteContext<"/api/lesson/[id]">) {
  try {
    await deleteLesson(Number((await ctx.params).id));
    return Response.json({ ok: true });
  } catch (err) {
    return errorResponse(err);
  }
}
