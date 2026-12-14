import { connection } from "next/server";
import { errorResponse } from "@/lib/api-error";
import { createReading, getReadingState } from "@/lib/reading";

// Bugünün metni (varsa), önerilen konu ve konu listesi
export async function GET() {
  await connection();
  try {
    return Response.json(await getReadingState());
  } catch (err) {
    return errorResponse(err);
  }
}

// Yeni metin üret: { topic? } — yerel modelde 15–60 sn sürebilir
export async function POST(request: Request) {
  try {
    const { topic } = (await request.json().catch(() => ({}))) as { topic?: string };
    return Response.json(await createReading(topic));
  } catch (err) {
    return errorResponse(err);
  }
}
