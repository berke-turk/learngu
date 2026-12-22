import { connection } from "next/server";
import { errorResponse } from "@/lib/api-error";
import { addCoreWords, getCoreDeck } from "@/lib/core-deck";

// Temel kelimeler destesinin durumu: { total, added }
export async function GET() {
  await connection();
  try {
    return Response.json(await getCoreDeck());
  } catch (err) {
    return errorResponse(err);
  }
}

// Sıradaki temel kelimeleri ekle: { count? } (en fazla 20)
export async function POST(request: Request) {
  try {
    const { count } = (await request.json().catch(() => ({}))) as { count?: unknown };
    const n = Number.isInteger(count) ? Math.min(20, Math.max(1, count as number)) : 10;
    return Response.json(await addCoreWords(n));
  } catch (err) {
    return errorResponse(err);
  }
}
