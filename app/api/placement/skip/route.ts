import { errorResponse } from "@/lib/api-error";
import { db, getProfile } from "@/lib/db";

// Testi şimdilik atla: mevcut seviyeyle devam et, ana sayfa artık teste yönlendirmesin.
export async function POST() {
  try {
    await getProfile();
    await db.profile.update({ where: { id: 1 }, data: { placementDone: true } });
    return Response.json({ ok: true });
  } catch (err) {
    return errorResponse(err);
  }
}
