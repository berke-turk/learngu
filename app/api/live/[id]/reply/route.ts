import { errorResponse, userError } from "@/lib/api-error";
import { liveReply } from "@/lib/live";

// Yerel motor: öğrencinin söylediği { text } → cevap eklenmiş konuşma
export async function POST(request: Request, ctx: RouteContext<"/api/live/[id]/reply">) {
  try {
    const { text } = (await request.json()) as { text?: string };
    const clean = text?.trim();
    if (!clean) return userError("emptyMessage");
    if (clean.length > 2000) return userError("messageTooLong");
    return Response.json(await liveReply(Number((await ctx.params).id), clean));
  } catch (err) {
    return errorResponse(err);
  }
}
