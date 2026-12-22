import { connection } from "next/server";
import { errorResponse } from "@/lib/api-error";
import { seedBeginner } from "@/lib/core-deck";
import { buildTest, getPlacementState, submitPlacement } from "@/lib/placement";
import type { PlacementSubmitDTO } from "@/lib/placement-types";

// Son sonuç + yeni bir test (sorular her seferinde bankadan rastgele seçilir)
export async function GET() {
  await connection();
  try {
    return Response.json({ state: await getPlacementState(), test: buildTest() });
  } catch (err) {
    return errorResponse(err);
  }
}

// Testi değerlendir: { answers: {id: şık|null}, speaking: {id: metin} } → sonuç; Profile güncellenir
export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<PlacementSubmitDTO>;
    if (!body.answers || typeof body.answers !== "object") {
      return Response.json({ error: "answers gerekli" }, { status: 400 });
    }
    const speaking = Object.fromEntries(
      Object.entries(body.speaking ?? {}).map(([k, v]) => [k, String(v).slice(0, 3000)]),
    );
    const result = await submitPlacement({ answers: body.answers, speaking });
    await seedBeginner();
    return Response.json(result);
  } catch (err) {
    return errorResponse(err);
  }
}
