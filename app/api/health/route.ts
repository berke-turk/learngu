import { connection } from "next/server";
import { getProvider } from "@/lib/ai";
import { anthropicKeySetting } from "@/lib/settings";
import { db, getProfile } from "@/lib/db";

// Kurulum kontrolü: veritabanı erişilebilir mi, API anahtarı tanımlı mı?
export async function GET() {
  await connection();
  const profile = await getProfile();
  const [cards, mistakes] = await Promise.all([db.card.count(), db.mistake.count()]);
  return Response.json({
    ok: true,
    db: { cefrLevel: profile.cefrLevel, cards, mistakes },
    aiProvider: getProvider(),
    anthropicKeySet: Boolean(anthropicKeySetting()),
  });
}
