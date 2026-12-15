import type { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { selectProfile } from "@/lib/profile";

/**
 * Proxy, profil çerezi olmayan sayfa isteklerini buraya yollar (proxy.ts):
 * - hiç profil yok → profil oluşturma ekranı
 * - tek profil → onu seç, istenen sayfaya devam et (tek kişilik kullanımda seçim ekranı çıkmaz)
 * - birden çok profil → "Kim çalışıyor?" ekranı
 * Yönlendirmeler göreli adresle: telefondan tünel üzerinden gelen istekte sunucunun kendi adresi işe yaramaz.
 */
export async function GET(request: NextRequest) {
  const raw = request.nextUrl.searchParams.get("next") ?? "/";
  const next = raw.startsWith("/") && !raw.startsWith("//") && !raw.startsWith("/\\") ? raw : "/";
  const profiles = await db.profile.findMany({ select: { id: true }, take: 2 });
  if (profiles.length === 1) {
    await selectProfile(profiles[0].id);
    return redirect(next);
  }
  const params = new URLSearchParams();
  if (profiles.length === 0) params.set("new", "1");
  if (next !== "/") params.set("next", next);
  const query = params.toString();
  return redirect(`/profiles${query ? `?${query}` : ""}`);
}

function redirect(location: string) {
  return new Response(null, { status: 307, headers: { Location: location, "Cache-Control": "no-store" } });
}
