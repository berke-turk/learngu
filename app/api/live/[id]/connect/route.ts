import { errorResponse } from "@/lib/api-error";
import { connectLive } from "@/lib/live-connect";

// Canlı ses servisine bağlan: { sdp? } → OpenAI için SDP cevabı, Gemini için kısa ömürlü adres
export async function POST(request: Request, ctx: RouteContext<"/api/live/[id]/connect">) {
  try {
    const { sdp } = (await request.json()) as { sdp?: string };
    return Response.json(await connectLive(Number((await ctx.params).id), sdp));
  } catch (err) {
    return errorResponse(err);
  }
}
