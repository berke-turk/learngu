import { errorResponse } from "@/lib/api-error";
import { requeueCards } from "@/lib/cards";

// Seçilen kartları hemen tekrar sırasına al: { ids: number[] } → { count }
export async function POST(request: Request) {
  try {
    const { ids } = (await request.json()) as { ids?: unknown };
    const clean = Array.isArray(ids) ? ids.filter((v): v is number => Number.isInteger(v)).slice(0, 500) : [];
    return Response.json({ count: clean.length ? await requeueCards(clean) : 0 });
  } catch (err) {
    return errorResponse(err);
  }
}
