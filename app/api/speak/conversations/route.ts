import { connection } from "next/server";
import { startConversation, toDTO } from "@/lib/coach";
import { errorResponse } from "@/lib/api-error";
import { db } from "@/lib/db";
import { getProfileId } from "@/lib/profile";

// Son sohbetler (hiç mesaj yazılmamış olanlar hariç)
export async function GET() {
  await connection();
  try {
    const conversations = await db.conversation.findMany({
      where: { profileId: await getProfileId() },
      orderBy: { updatedAt: "desc" },
      take: 50,
    });
    const started = conversations
      .map(toDTO)
      .filter((c) => c.messages.some((m) => m.role === "user"))
      .slice(0, 20);
    return Response.json(started);
  } catch (err) {
    return errorResponse(err);
  }
}

// Yeni sohbet: { scenario }
export async function POST(request: Request) {
  try {
    const { scenario } = (await request.json()) as { scenario?: string };
    if (!scenario) return Response.json({ error: "scenario gerekli" }, { status: 400 });
    return Response.json(await startConversation(scenario), { status: 201 });
  } catch (err) {
    return errorResponse(err);
  }
}
