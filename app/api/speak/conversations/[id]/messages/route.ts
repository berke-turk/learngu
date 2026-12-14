import { sendMessage } from "@/lib/coach";
import { errorResponse, userError } from "@/lib/api-error";

// Kullanıcı mesajı gönder: { text } → güncellenmiş sohbet
export async function POST(request: Request, ctx: RouteContext<"/api/speak/conversations/[id]/messages">) {
  try {
    const { id } = await ctx.params;
    const { text } = (await request.json()) as { text?: string };
    const trimmed = text?.trim();
    if (!trimmed) return userError("emptyMessage");
    if (trimmed.length > 2000) return userError("messageTooLong");
    return Response.json(await sendMessage(Number(id), trimmed));
  } catch (err) {
    return errorResponse(err);
  }
}
