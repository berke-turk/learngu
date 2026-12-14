/**
 * Uzaktan erişim parolası (APP_PASSWORD). Bilgisayardan (localhost) erişim parolasızdır;
 * tünel üzerinden telefondan gelen istekler bir kez giriş yapar ve çerez alır.
 * Proxy'de de çalıştığı için yalnızca Web Crypto kullanır.
 */
export const AUTH_COOKIE = "coach_auth";

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]", "::1"]);

const LOOPBACK_IP = /^(127\.\d+\.\d+\.\d+|::1|::ffff:127\.\d+\.\d+\.\d+)$/;

export function isLocalHost(hostHeader: string | null) {
  const host = (hostHeader ?? "").replace(/:\d+$/, "").toLowerCase();
  return LOCAL_HOSTS.has(host);
}

/**
 * İstek gerçekten bu bilgisayardan mı geliyor? Host tek başına yetmez: bazı tüneller
 * (cloudflared, tailscale serve) isteği "Host: localhost" ile iletebilir. Tüneller ise
 * istemcinin adresini yönlendirme başlıklarına yazar; bunlardan biri loopback değilse uzak sayılır.
 */
export function isLocalRequest(headers: Headers) {
  if (!isLocalHost(headers.get("host"))) return false;
  if (headers.has("cf-connecting-ip") || headers.has("cf-ray") || headers.has("tailscale-user-login")) return false;
  const forwarded = [
    ...(headers.get("x-forwarded-for") ?? "").split(","),
    headers.get("x-real-ip") ?? "",
    ...[...(headers.get("forwarded") ?? "").matchAll(/for="?\[?([^\]";,]+)/gi)].map((m) => m[1]),
  ]
    .map((s) => s.trim())
    .filter(Boolean);
  return forwarded.every((ip) => LOOPBACK_IP.test(ip));
}

/** Çerez değeri: parolanın kendisi değil, özeti. Parola değişince eski çerezler geçersiz olur. */
export async function authToken(password: string) {
  const data = new TextEncoder().encode(`ingilizce-kocu:${password}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
