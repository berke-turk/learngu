import { connection } from "next/server";
import { errorResponse } from "@/lib/api-error";
import { db } from "@/lib/db";
import { DEFAULT_GOAL } from "@/lib/plan";
import { listProfileDTOs, parseProfileInput, selectProfile, type ProfileInput } from "@/lib/profile";

// Bu bilgisayardaki profiller
export async function GET() {
  await connection();
  return Response.json(await listProfileDTOs());
}

// Yeni profil: { name, avatar, nativeLanguage, targetLanguage, dailyGoalMinutes } → oluşturulur ve bu tarayıcıda seçilir
export async function POST(request: Request) {
  try {
    const data = parseProfileInput((await request.json()) as ProfileInput, { partial: false });
    const created = await db.profile.create({ data: { dailyGoalMinutes: DEFAULT_GOAL, ...data, name: data.name! } });
    await selectProfile(created.id);
    return Response.json({ id: created.id }, { status: 201 });
  } catch (err) {
    return errorResponse(err);
  }
}
