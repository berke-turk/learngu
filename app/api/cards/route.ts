import { connection } from "next/server";
import { errorResponse, userError } from "@/lib/api-error";
import { addCard, getQueue } from "@/lib/cards";

// Sıradaki kart ve sayaçlar
export async function GET() {
  await connection();
  try {
    return Response.json(await getQueue());
  } catch (err) {
    return errorResponse(err);
  }
}

// Elle kelime ekle: { word }
export async function POST(request: Request) {
  try {
    const { word } = (await request.json()) as { word?: string };
    const clean = word?.trim();
    if (!clean) return userError("emptyWord");
    if (clean.length > 80) return userError("wordTooLong");
    const { card, created } = await addCard(clean);
    return Response.json({ id: card.id, front: card.front, back: card.back, example: card.example, created });
  } catch (err) {
    return errorResponse(err);
  }
}
