import { connection } from "next/server";
import { errorResponse } from "@/lib/api-error";
import { createLesson, getLessonState } from "@/lib/lesson";

// Bugünün dersi (varsa), önerilen konu ve konu listesi
export async function GET() {
  await connection();
  try {
    return Response.json(await getLessonState());
  } catch (err) {
    return errorResponse(err);
  }
}

// Yeni ders üret: { topic? } — yerel modelde ~1 dk sürebilir
export async function POST(request: Request) {
  try {
    const { topic } = (await request.json().catch(() => ({}))) as { topic?: string };
    return Response.json(await createLesson(topic));
  } catch (err) {
    return errorResponse(err);
  }
}
