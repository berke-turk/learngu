import { errorResponse } from "@/lib/api-error";
import { reviewCard } from "@/lib/cards";

// Kartı puanla: { rating: 1 Tekrar | 2 Zor | 3 İyi | 4 Kolay } → güncel kuyruk
export async function POST(request: Request, ctx: RouteContext<"/api/cards/[id]/review">) {
  try {
    const { id } = await ctx.params;
    const { rating } = (await request.json()) as { rating?: number };
    if (rating !== 1 && rating !== 2 && rating !== 3 && rating !== 4) {
      return Response.json({ error: "rating 1-4 olmalı" }, { status: 400 });
    }
    return Response.json(await reviewCard(Number(id), rating));
  } catch (err) {
    return errorResponse(err);
  }
}
