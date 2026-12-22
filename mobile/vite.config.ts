import path from "node:path";
import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const src = (p: string) => path.join(here, "src", p);

/**
 * Web uygulamasının sayfaları (app/**\/page.tsx) ve API rotaları (app/api/**\/route.ts) olduğu gibi
 * paketlenir. Yalnızca sunucuya özgü modüllerin yerine telefonda çalışan karşılıkları konur.
 */
export default defineConfig({
  root: here,
  plugins: [react(), tailwindcss()],
  define: { "process.env": {} },
  resolve: {
    alias: [
      { find: "server-only", replacement: src("shims/empty.ts") },
      { find: "next/headers", replacement: src("shims/next-headers.ts") },
      { find: "next/link", replacement: src("shims/next-link.tsx") },
      { find: "next/navigation", replacement: src("shims/next-navigation.ts") },
      { find: "next/server", replacement: src("shims/next-server.ts") },
      { find: "@/components/dynamic-marker", replacement: src("shims/dynamic-marker.tsx") },
      { find: "@/lib/ai-local", replacement: src("engine/ai-local.ts") },
      { find: "@/lib/db", replacement: src("engine/db.ts") },
      { find: "@/lib/generated/prisma/client", replacement: src("shims/prisma-client.ts") },
      { find: "@/lib/settings", replacement: src("engine/settings.ts") },
      { find: "@/lib/stt", replacement: src("engine/stt.ts") },
      { find: "@/lib/setup", replacement: src("engine/setup.ts") },
      { find: /^@\//, replacement: `${root}/` },
    ],
  },
  server: { host: "127.0.0.1", port: 3520, fs: { allow: [root] } },
  build: { outDir: "dist", emptyOutDir: true, target: "es2022", chunkSizeWarningLimit: 1500 },
});
