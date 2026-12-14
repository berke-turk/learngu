// Learngu masaüstü sunucusu: Electron ana süreci bu dosyayı ayrı bir Node.js sürecinde çalıştırır.
// 1) Veritabanını hazırlar (prisma/migrations altındaki SQL dosyalarını sırayla uygular)
// 2) Next.js uygulamasını 127.0.0.1 üzerinde başlatır ve hazır olunca "LEARNGU_READY <port>" yazar.
//
// Ortam değişkenleri (electron/main.mjs verir): LEARNGU_ROOT, LEARNGU_DATA_DIR, DATABASE_URL, PORT

import fs from "node:fs";
import http from "node:http";
import { createRequire } from "node:module";
import path from "node:path";

const root = process.env.LEARNGU_ROOT ?? path.resolve(import.meta.dirname, "..");
const port = Number(process.env.PORT ?? 3000);
const hostname = "127.0.0.1";
const require = createRequire(path.join(root, "package.json"));

function migrate() {
  const dbPath = (process.env.DATABASE_URL ?? "").replace(/^file:/, "");
  if (!dbPath) throw new Error("DATABASE_URL tanımlı değil");
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });

  const Database = require("better-sqlite3");
  const db = new Database(dbPath);
  try {
    db.pragma("journal_mode = WAL");
    db.exec(`CREATE TABLE IF NOT EXISTS "_learngu_migrations" (
      "name" TEXT PRIMARY KEY NOT NULL,
      "applied_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    )`);
    const applied = new Set(db.prepare(`SELECT name FROM "_learngu_migrations"`).all().map((r) => r.name));
    // Kaynak koddan (prisma migrate) oluşturulmuş bir veritabanı içe aktarıldıysa onun kayıtlarını da say
    const hasPrisma = db
      .prepare(`SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = '_prisma_migrations'`)
      .get();
    if (hasPrisma) {
      for (const r of db.prepare(`SELECT migration_name FROM "_prisma_migrations" WHERE finished_at IS NOT NULL`).all()) {
        applied.add(r.migration_name);
      }
    }

    const dir = path.join(root, "prisma", "migrations");
    const pending = fs
      .readdirSync(dir, { withFileTypes: true })
      .filter((d) => d.isDirectory() && !applied.has(d.name))
      .map((d) => d.name)
      .sort();
    for (const name of pending) {
      const sql = fs.readFileSync(path.join(dir, name, "migration.sql"), "utf8");
      db.transaction(() => {
        db.exec(sql);
        db.prepare(`INSERT INTO "_learngu_migrations" (name) VALUES (?)`).run(name);
      })();
      console.log(`[db] geçiş uygulandı: ${name}`);
    }
  } finally {
    db.close();
  }
}

// Turbopack dış paketleri .next/node_modules altındaki bağlantılardan yükler (ör. node-llama-cpp-<hash>).
// Kurulum paketi bunları kopya olarak taşımaz (scripts/stage-desktop.mjs); burada dizin bağlantısı
// (Windows "junction": yönetici izni istemez) olarak kurulur. Geliştirmede dosya yoktur, bir şey yapılmaz.
function linkExternals() {
  const manifest = path.join(root, ".next", "external-links.json");
  if (!fs.existsSync(manifest)) return;
  const links = JSON.parse(fs.readFileSync(manifest, "utf8"));
  for (const [link, target] of Object.entries(links)) {
    const from = path.join(root, ".next", "node_modules", link);
    const to = path.join(root, target);
    try {
      if (fs.realpathSync(from) === fs.realpathSync(to)) continue;
    } catch {
      // bağlantı yok ya da bozuk: yeniden kur
    }
    fs.rmSync(from, { recursive: true, force: true });
    fs.mkdirSync(path.dirname(from), { recursive: true });
    fs.symlinkSync(to, from, "junction");
  }
}

async function start() {
  migrate();
  linkExternals();
  const next = require("next");
  const app = next({ dir: root, dev: false, hostname, port });
  const handle = app.getRequestHandler();
  await app.prepare();
  const server = http.createServer((req, res) => handle(req, res));
  server.listen(port, hostname, () => console.log(`LEARNGU_READY ${port}`));
}

start().catch((err) => {
  console.error("[server] başlatılamadı:", err);
  process.exit(1);
});
