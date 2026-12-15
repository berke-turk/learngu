import { toDTO } from "@/lib/coach";
import { db } from "@/lib/db";
import { getProfileId } from "@/lib/profile";
import { userError } from "@/lib/api-error";

export async function GET(_request: Request, ctx: RouteContext<"/api/speak/conversations/[id]">) {
  const { id } = await ctx.params;
  const conversation = await db.conversation.findUnique({ where: { id: Number(id), profileId: await getProfileId() } });
  if (!conversation) return userError("notFound", 404);
  return Response.json(toDTO(conversation));
}
