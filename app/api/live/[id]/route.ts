import { errorResponse, userError } from "@/lib/api-error";
import { db } from "@/lib/db";
import { fixMessage, getLive, saveTranscript, toLiveDTO } from "@/lib/live";
import { getProfileId } from "@/lib/profile";

type Ctx = RouteContext<"/api/live/[id]">;

export async function GET(_request: Request, ctx: Ctx) {
  try {
    return Response.json(toLiveDTO(await getLive(Number((await ctx.params).id))));
  } catch (err) {
    return errorResponse(err);
  }
}

// API motorları: dökümün bütünü { messages: [{ role, content }] }
export async function PUT(request: Request, ctx: Ctx) {
  try {
    const { messages } = (await request.json()) as { messages?: unknown };
    return Response.json(await saveTranscript(Number((await ctx.params).id), messages));
  } catch (err) {
    return errorResponse(err);
  }
}

// "Böyle demedim": { index, text } düzeltir, { index, text: null } atar
export async function PATCH(request: Request, ctx: Ctx) {
  try {
    const { index, text } = (await request.json()) as { index?: number; text?: string | null };
    const clean = text?.trim() ?? null;
    if (clean === "") return userError("emptyMessage");
    if (clean && clean.length > 2000) return userError("messageTooLong");
    return Response.json(await fixMessage(Number((await ctx.params).id), Number(index), clean));
  } catch (err) {
    return errorResponse(err);
  }
}

export async function DELETE(_request: Request, ctx: Ctx) {
  try {
    await db.conversation.delete({ where: { id: Number((await ctx.params).id), profileId: await getProfileId(), kind: "live" } });
    return Response.json({ ok: true });
  } catch (err) {
    return errorResponse(err);
  }
}
