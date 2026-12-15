import { errorResponse } from "@/lib/api-error";
import { db } from "@/lib/db";
import { getProfileId } from "@/lib/profile";

// Testi şimdilik atla: mevcut seviyeyle devam et, ana sayfa artık teste yönlendirmesin.
export async function POST() {
  try {
    await db.profile.update({ where: { id: await getProfileId() }, data: { placementDone: true } });
    return Response.json({ ok: true });
  } catch (err) {
    return errorResponse(err);
  }
}
