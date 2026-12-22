import { store } from "./db";

/**
 * Uygulamanın API rotalarını (app/api/**\/route.ts) telefonda doğrudan çalıştırır: `/api/...` istekleri
 * ağa çıkmadan ilgili dosyanın GET/POST/... fonksiyonuna gider. Yeni eklenen rotalar kendiliğinden çalışır.
 */
type Handler = (request: Request, ctx: { params: Promise<Record<string, string>> }) => Promise<Response>;

const files = import.meta.glob<Record<string, Handler>>([
  "../../../app/api/**/route.ts",
  // Yalnızca sunucuda anlamlı olanlar: parola ile giriş, profil yönlendirmesi, Kokoro sesi, Whisper
  "!../../../app/api/login/**",
  "!../../../app/api/profiles/auto/**",
  "!../../../app/api/tts/**",
  "!../../../app/api/stt/**",
]);

const routes = Object.entries(files)
  .map(([file, load]) => {
    const path = file.replace(/^.*?\/app\/api/, "/api").replace(/\/route\.ts$/, "");
    const names = [...path.matchAll(/\[(\w+)\]/g)].map((m) => m[1]);
    return { load, names, pattern: new RegExp(`^${path.replace(/\[\w+\]/g, "([^/]+)")}$`) };
  })
  // Sabit yol önce: /api/mistakes/review, /api/mistakes/[id]'den önce denenir
  .sort((a, b) => a.names.length - b.names.length);

async function handle(input: string, init?: RequestInit): Promise<Response> {
  const url = new URL(input, location.origin);
  for (const r of routes) {
    const m = r.pattern.exec(url.pathname);
    if (!m) continue;
    const method = (init?.method ?? "GET").toUpperCase();
    const fn = (await r.load())[method];
    if (!fn) return Response.json({ error: "Method not allowed" }, { status: 405 });
    const params = Object.fromEntries(r.names.map((n, i) => [n, decodeURIComponent(m[i + 1])]));
    // keepalive uygulama içi çağrıda anlamsız ve bazı WebView'larda Request kurulumunu bozar
    const { headers, body } = init ?? {};
    const res = await fn(new Request(url, { method, headers, body }), { params: Promise.resolve(params) });
    // Ekran "kaydedildi" demeden önce gerçekten kaydedilmiş olsun: uygulama her an kapatılabilir
    await store.flush();
    return res;
  }
  return Response.json({ error: "Not found" }, { status: 404 });
}

export function installApi() {
  const network = window.fetch.bind(window);
  window.fetch = (input, init) => {
    const path = typeof input === "string" ? input : null;
    return path?.startsWith("/api/") ? handle(path, init) : network(input, init);
  };
}
