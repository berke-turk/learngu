import { connection } from "next/server";
import { errorResponse, userError } from "@/lib/api-error";
import { countWords } from "@/lib/sentences";
import { getWritingState, submitWriting } from "@/lib/writing";
import { isWritingTask } from "@/lib/writing-types";

// Görevler, önerilen görev ve son yazılar
export async function GET() {
  await connection();
  try {
    return Response.json(await getWritingState());
  } catch (err) {
    return errorResponse(err);
  }
}

// Metni değerlendir: { task, text } → düzeltilmiş cümleler ve genel değerlendirme
export async function POST(request: Request) {
  try {
    const { task, text } = (await request.json()) as { task?: unknown; text?: unknown };
    if (!isWritingTask(task)) return await userError("notFound", 404);
    const clean = typeof text === "string" ? text.trim() : "";
    if (countWords(clean) < 5) return await userError("writingTooShort");
    if (clean.length > 3000) return await userError("textTooLong");
    return Response.json(await submitWriting(task, clean), { status: 201 });
  } catch (err) {
    return errorResponse(err);
  }
}
