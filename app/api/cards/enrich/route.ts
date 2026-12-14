import { errorResponse } from "@/lib/api-error";
import { enrichCards } from "@/lib/cards";

// Emojisi ya da örnek cümle çevirisi eksik kartları küçük bir grup halinde tamamlar → { remaining }
// Kartlar ekranı arka planda, kalan 0 olana kadar tekrar çağırır.
export async function POST() {
  try {
    return Response.json({ remaining: await enrichCards(8) });
  } catch (err) {
    return errorResponse(err);
  }
}
