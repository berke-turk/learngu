import { createHash, timingSafeEqual } from "node:crypto";
import { AUTH_COOKIE, authToken } from "@/lib/auth";
import { userError } from "@/lib/api-error";

// Basit kaba kuvvet freni: 10 dakikada en fazla 20 hatalı deneme (sunucu genelinde).
const WINDOW_MS = 10 * 60 * 1000;
const MAX_FAILURES = 20;
const g = globalThis as unknown as { loginFailures?: number[] };

function sha(s: string) {
  return createHash("sha256").update(s).digest();
}

export async function POST(request: Request) {
  const password = process.env.APP_PASSWORD;
  if (!password) {
    return userError("remoteOff", 403);
  }

  const now = Date.now();
  g.loginFailures = (g.loginFailures ?? []).filter((t) => now - t < WINDOW_MS);
  if (g.loginFailures.length >= MAX_FAILURES) {
    return userError("tooManyAttempts", 429);
  }

  const { password: given } = (await request.json().catch(() => ({}))) as { password?: string };
  const ok = typeof given === "string" && timingSafeEqual(sha(given), sha(password));
  if (!ok) {
    g.loginFailures.push(now);
    await new Promise((r) => setTimeout(r, 800));
    return userError("wrongPassword", 401);
  }

  const secure = (request.headers.get("x-forwarded-proto") ?? new URL(request.url).protocol).startsWith("https");
  const res = Response.json({ ok: true });
  res.headers.append(
    "Set-Cookie",
    `${AUTH_COOKIE}=${await authToken(password)}; Path=/; Max-Age=${60 * 60 * 24 * 365}; HttpOnly; SameSite=Lax${secure ? "; Secure" : ""}`,
  );
  return res;
}
