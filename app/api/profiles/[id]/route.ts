import { errorResponse } from "@/lib/api-error";
import { db } from "@/lib/db";
import { deleteProfile, parseProfileInput, type ProfileInput } from "@/lib/profile";
import { UserError } from "@/lib/user-error";

// Profili düzenle: { name?, avatar?, nativeLanguage?, targetLanguage?, dailyGoalMinutes? }
export async function PATCH(request: Request, ctx: RouteContext<"/api/profiles/[id]">) {
  try {
    const id = Number((await ctx.params).id);
    const data = parseProfileInput((await request.json()) as ProfileInput, { partial: true });
    const current = await db.profile.findUniqueOrThrow({ where: { id } });
    // Kısmi düzenlemede de ana dil ile hedef dil aynı olmasın
    const native = data.nativeLanguage ?? current.nativeLanguage;
    const target = data.targetLanguage ?? current.targetLanguage;
    if (native === target) throw new UserError("profileSameLanguage");
    let restart = {};
    if (target !== current.targetLanguage) {
      // Dolu bir profilde dil değişirse iki dilin kartları, hataları ve seviyesi karışır
      const [cards, lessons, conversations] = await Promise.all([
        db.card.count({ where: { profileId: id } }),
        db.lesson.count({ where: { profileId: id } }),
        db.conversation.count({ where: { profileId: id } }),
      ]);
      if (cards || lessons || conversations) throw new UserError("profileTargetLocked", 409);
      restart = { placementDone: false, placementResult: null, levelProgress: 0 };
    }
    await db.profile.update({ where: { id }, data: { ...data, ...restart } });
    return Response.json({ ok: true });
  } catch (err) {
    return errorResponse(err);
  }
}

// Profili ve bütün verisini sil
export async function DELETE(_request: Request, ctx: RouteContext<"/api/profiles/[id]">) {
  try {
    await deleteProfile(Number((await ctx.params).id));
    return Response.json({ ok: true });
  } catch (err) {
    return errorResponse(err);
  }
}
