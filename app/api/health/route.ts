import { connection } from "next/server";
import { getProvider } from "@/lib/ai";
import { anthropicKeySetting } from "@/lib/settings";
import { db } from "@/lib/db";
import { getActiveProfile } from "@/lib/profile";

// Kurulum kontrolü: veritabanı erişilebilir mi, API anahtarı tanımlı mı?
export async function GET() {
  await connection();
  const profile = await getActiveProfile();
  const where = { profileId: profile?.id ?? -1 };
  const [cards, mistakes, profiles] = await Promise.all([db.card.count({ where }), db.mistake.count({ where }), db.profile.count()]);
  return Response.json({
    ok: true,
    db: { profiles, cefrLevel: profile?.cefrLevel ?? null, cards, mistakes },
    aiProvider: getProvider(),
    anthropicKeySet: Boolean(anthropicKeySetting()),
  });
}
