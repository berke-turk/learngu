import { NextResponse, type NextRequest } from "next/server";
import { AUTH_COOKIE, authToken, isLocalRequest } from "@/lib/auth";

// lib/profile.ts ile aynı (proxy veritabanına ve server-only koda dokunmaz)
const PROFILE_COOKIE = "lg_profile";

/**
 * Telefon erişimi için koruma (PLAN.md 8). Sunucu yalnızca 127.0.0.1'e bağlanır;
 * dışarıdan gelen istekler tünel (Tailscale / Cloudflare) üzerinden ve farklı bir Host ile gelir.
 * - localhost: serbest (bilgisayarın kendisi)
 * - diğerleri: APP_PASSWORD ile giriş çerezi gerekir; parola tanımlı değilse erişim kapalı.
 */
export async function proxy(request: NextRequest) {
  if (isForeignWrite(request)) {
    return NextResponse.json({ error: "Cross-site request blocked" }, { status: 403 });
  }
  if (isLocalRequest(request.headers)) return withProfile(request);

  const password = process.env.APP_PASSWORD;
  if (!password) {
    return new NextResponse(
      "Uzaktan erişim kapalı. Bilgisayardaki .env.local dosyasına APP_PASSWORD ekleyip sunucuyu yeniden başlat.\n" +
        "Remote access is off. Add APP_PASSWORD to .env.local on the computer and restart the server.",
      { status: 403, headers: { "Content-Type": "text/plain; charset=utf-8" } },
    );
  }

  const cookie = request.cookies.get(AUTH_COOKIE)?.value;
  if (cookie && cookie === (await authToken(password))) return withProfile(request);

  const { pathname, search } = request.nextUrl;
  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Giriş gerekli / Sign-in required" }, { status: 401 });
  }
  const url = request.nextUrl.clone();
  url.pathname = "/login";
  url.search = `?next=${encodeURIComponent(pathname + search)}`;
  return NextResponse.redirect(url);
}

/**
 * Kullanıcının tarayıcısında açık başka bir site 127.0.0.1'e istek yollayabilir (ör. API adresini
 * değiştirmek için). Tarayıcı bunu Sec-Fetch-Site ile bildirir; veri değiştiren böyle istekler kabul edilmez.
 */
function isForeignWrite(request: NextRequest) {
  if (request.method === "GET" || request.method === "HEAD") return false;
  return request.headers.get("sec-fetch-site") === "cross-site";
}

/**
 * Yerel profiller (lib/profile.ts): bu tarayıcıda profil seçilmediyse sayfa isteğini
 * /api/profiles/auto'ya yolla; o tek profili seçer ya da profiller ekranını açar.
 * API istekleri yönlendirilmez (çerez yoksa en son kullanılan profil geçerlidir).
 */
function withProfile(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (pathname.startsWith("/api/") || pathname.startsWith("/profiles") || request.cookies.has(PROFILE_COOKIE)) {
    return NextResponse.next();
  }
  const url = request.nextUrl.clone();
  url.pathname = "/api/profiles/auto";
  url.search = `?next=${encodeURIComponent(pathname + search)}`;
  return NextResponse.redirect(url);
}

export const config = {
  // Giriş sayfası, PWA dosyaları ve statik varlıklar korumasız (giriş ekranı ve ikon yüklenebilsin)
  matcher: [
    "/((?!_next/static|_next/image|icons/|manifest.webmanifest|sw.js|offline.html|icon.png|apple-icon.png|login|api/login).*)",
  ],
};
