import { errorResponse } from "@/lib/api-error";
import { reviewCard } from "@/lib/cards";

// Kartı puanla: { rating: 1 Tekrar | 2 Zor | 3 İyi | 4 Kolay, typing?: { typed } } → güncel kuyruk
// typing: "Yazarak çalış" modunda ilk denemede yazılan biçim (yazım hatası kaydı için)
export async function POST(request: Request, ctx: RouteContext<"/api/cards/[id]/review">) {
  try {
    const { id } = await ctx.params;
    const { rating, typing } = (await request.json()) as { rating?: number; typing?: { typed?: unknown } };
    if (rating !== 1 && rating !== 2 && rating !== 3 && rating !== 4) {
      return Response.json({ error: "rating 1-4" }, { status: 400 });
    }
    const typed = typeof typing?.typed === "string" ? typing.typed : null;
    return Response.json(await reviewCard(Number(id), rating, new Date(), typed ? { typed } : undefined));
  } catch (err) {
    return errorResponse(err);
  }
}
