import { errorResponse } from "@/lib/api-error";
import { seedBeginner } from "@/lib/core-deck";
import { db } from "@/lib/db";
import { getProfileId } from "@/lib/profile";
import { UserError } from "@/lib/user-error";

const LEVELS = ["A1", "A2", "B1", "B2", "C1"];

// Seviyeyi kendin seç (seviye testi bankası henüz olmayan hedef diller için): { level }
export async function POST(request: Request) {
  try {
    const { level } = (await request.json()) as { level?: unknown };
    if (typeof level !== "string" || !LEVELS.includes(level)) throw new UserError("profileLanguage");
    await db.profile.update({
      where: { id: await getProfileId() },
      data: { cefrLevel: level, levelProgress: 0, placementDone: true, placementAt: new Date() },
    });
    await seedBeginner();
    return Response.json({ ok: true });
  } catch (err) {
    return errorResponse(err);
  }
}
