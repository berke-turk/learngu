import { errorResponse } from "@/lib/api-error";
import { addReadingWord } from "@/lib/reading";

// Anahtar kelimeyi kartlara ekle: { index }
export async function POST(request: Request, ctx: RouteContext<"/api/read/[id]/word">) {
  try {
    const { id } = await ctx.params;
    const { index } = (await request.json()) as { index?: number };
    if (typeof index !== "number") return Response.json({ error: "index gerekli" }, { status: 400 });
    return Response.json(await addReadingWord(Number(id), index));
  } catch (err) {
    return errorResponse(err);
  }
}
