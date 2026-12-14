import { errorResponse } from "@/lib/api-error";
import { revealReading } from "@/lib/reading";

// Dinleme bitti: metni göster
export async function POST(_request: Request, ctx: RouteContext<"/api/read/[id]/reveal">) {
  try {
    const { id } = await ctx.params;
    return Response.json(await revealReading(Number(id)));
  } catch (err) {
    return errorResponse(err);
  }
}
