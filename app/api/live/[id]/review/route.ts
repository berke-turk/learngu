import { errorResponse } from "@/lib/api-error";
import { reviewNext } from "@/lib/live";

// Sıradaki mesajı denetle: { seconds } → güncel konuşma. Ekran `summary` gelene kadar tekrar çağırır.
export async function POST(request: Request, ctx: RouteContext<"/api/live/[id]/review">) {
  try {
    const { seconds } = (await request.json()) as { seconds?: number };
    return Response.json(await reviewNext(Number((await ctx.params).id), Number(seconds ?? 0)));
  } catch (err) {
    return errorResponse(err);
  }
}
