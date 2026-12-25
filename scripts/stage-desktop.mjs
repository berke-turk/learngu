// Masaüstü paketini hazırlar: `next build` çıktısını, yalnızca çalışma zamanında gereken
// node_modules paketlerini ve Node.js çalıştırıcısını dist-stage/ altına kopyalar.
// Sonra electron-builder (electron-builder.yml) bunları kurulum dosyasına koyar.
//
// Kullanım: npm run dist   (önce next build, sonra bu betik, sonra electron-builder)

import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const stage = path.join(root, "dist-stage");
const server = path.join(stage, "server");

if (!fs.existsSync(path.join(root, ".next", "BUILD_ID"))) {
  console.error("Önce `next build` çalıştır (.next/BUILD_ID yok).");
  process.exit(1);
}

fs.rmSync(stage, { recursive: true, force: true });
fs.mkdirSync(server, { recursive: true });

const copy = (from, to = from, filter) =>
  fs.cpSync(path.join(root, from), path.join(server, to), { recursive: true, dereference: true, filter });

// 1) Uygulama dosyaları (.env* ve geliştirme önbelleği hariç)
const skipNext = ["cache", "dev", "node_modules"].map((d) => `${path.sep}.next${path.sep}${d}`);
copy(".next", ".next", (src) => !skipNext.some((d) => src.includes(d)));

// .next/node_modules, Turbopack'in dış paketlere (ör. node-llama-cpp-<hash>) koyduğu sembolik
// bağlantılar. Kopyalanırsa paketler ikinci kez kurulum dosyasına girer (~280 MB); bunun yerine
// hedeflerini yazıp bağlantıları electron/server.mjs açılışta kurar.
const links = {};
const nextModules = path.join(root, ".next", "node_modules");
for (const e of fs.readdirSync(nextModules, { withFileTypes: true, recursive: true })) {
  if (!e.isSymbolicLink()) continue;
  const link = path.join(e.parentPath, e.name);
  links[path.relative(nextModules, link).split(path.sep).join("/")] = path
    .relative(root, fs.realpathSync(link))
    .split(path.sep)
    .join("/");
}
fs.writeFileSync(path.join(server, ".next", "external-links.json"), JSON.stringify(links, null, 2));
console.log(`${Object.keys(links).length} dış paket bağlantısı`);
copy("public");
copy("prisma/migrations");
copy("next.config.ts");
copy("package.json");
copy("electron/server.mjs");

// 2) Çalışma zamanı bağımlılıkları: npm'in üretim ağacı, geliştirme araçları ve onların
// bağımlılıkları hariç. (prisma CLI @prisma/client'ın, typescript node-llama-cpp'nin isteğe bağlı
// eşi olarak üretim ağacına giriyor; uygulama çalışırken ikisi de gerekmez. Geçişleri
// electron/server.mjs kendi uygular.)
const DEV_ONLY = new Set(["prisma", "typescript", "shadcn"]);
// npm ls, ağaçta uyarı (ör. "invalid" sürüm) olunca hata koduyla çıkar ama çıktıyı yine basar
let npmTree;
try {
  npmTree = execSync("npm ls --omit=dev --all --json --long", {
    cwd: root,
    encoding: "utf8",
    maxBuffer: 256 * 1024 * 1024,
    stdio: ["ignore", "pipe", "ignore"],
  });
} catch (err) {
  npmTree = err.stdout ?? "{}";
}
// npm ls bir paketin alt ağacını yalnızca bir yerde açar, diğer yerlerde alt ağacı boş bırakır.
// O yüzden listedeki bir pakete tekrar rastlayınca da içine in: yoksa ilk rastlanan boş kopya
// (ör. ipull > stdout-update) paketin bağımlılıklarını (ansi-escapes) dışarıda bırakır.
const list = [];
(function walk(node) {
  for (const [name, dep] of Object.entries(node.dependencies ?? {})) {
    if (DEV_ONLY.has(name) || !dep.path) continue;
    if (!list.includes(dep.path)) list.push(dep.path);
    walk(dep);
  }
})(JSON.parse(npmTree));
const production = list.filter((p) => p !== root && p.includes(`${path.sep}node_modules${path.sep}`)).sort();

// Arayüz paketleri (lucide-react, @base-ui/react…) derlemede .next'in içine katılır, çalışırken açılmaz.
// Gerekenler: Next'in derlemede izlediği paketler (*.nft.json), dışarıda bırakılanlar (serverExternalPackages,
// external-links.json) ve bunların bağımlılıkları. Dosya sayısı doğrudan kurulum süresidir.
const packageOf = (file) => {
  const last = [...file.matchAll(/node_modules[\\/](?:@[^\\/]+[\\/])?[^\\/]+/g)].at(-1);
  return last ? file.slice(0, last.index + last[0].length) : null;
};
const findPackage = (from, name) => {
  for (let dir = from; dir.startsWith(root); dir = path.dirname(dir)) {
    const candidate = path.join(dir, "node_modules", name);
    if (production.includes(candidate)) return candidate;
  }
  return null;
};
const needed = new Set();
const need = (abs) => {
  if (!abs || needed.has(abs) || !production.includes(abs)) return;
  needed.add(abs);
  const pkg = JSON.parse(fs.readFileSync(path.join(abs, "package.json"), "utf8"));
  for (const name of Object.keys({ ...pkg.dependencies, ...pkg.optionalDependencies, ...pkg.peerDependencies })) need(findPackage(abs, name));
};
const { config } = JSON.parse(fs.readFileSync(path.join(root, ".next", "required-server-files.json"), "utf8"));
// next ve better-sqlite3'ü electron/server.mjs açar
for (const name of ["next", "better-sqlite3", ...config.serverExternalPackages]) {
  const abs = findPackage(root, name);
  if (!abs) throw new Error(`Çalışma zamanı paketi bulunamadı: ${name}`);
  need(abs);
}
for (const target of Object.values(links)) need(path.join(root, target));
for (const e of fs.readdirSync(path.join(root, ".next"), { withFileTypes: true, recursive: true })) {
  if (!e.name.endsWith(".nft.json") || skipNext.some((d) => path.join(e.parentPath, e.name).includes(d))) continue;
  const trace = path.join(e.parentPath, e.name);
  for (const file of JSON.parse(fs.readFileSync(trace, "utf8")).files) need(packageOf(path.resolve(e.parentPath, file)));
}
const packages = production.filter((p) => needed.has(p));

// Çalışırken okunmayan dosyalar: kaynak haritaları, TypeScript kaynakları ve tip tanımları, belgeler.
// Lisans ve bildirim dosyaları pakette kalır.
const isLicense = (file) => /licen[sc]e|notice|copying|third.?party/i.test(path.basename(file));
const unused = (file) => /\.(map|[cm]?tsx?|flow)$/i.test(file) || (/\.(md|markdown)$/i.test(file) && !isLicense(file));
for (const abs of packages) {
  const rel = path.relative(root, abs);
  fs.cpSync(abs, path.join(server, rel), {
    recursive: true,
    dereference: true,
    // iç içe node_modules ayrı ayrı listede; burada atla
    filter: (src) =>
      src === abs ||
      (!path.relative(abs, src).split(path.sep).includes("node_modules") && !(unused(src) && fs.statSync(src).isFile())),
  });
}
// Kodu .next'in içinde dağıtılan paketlerin de lisans metni pakette olmalı
const bundled = production.filter((p) => !needed.has(p));
for (const abs of bundled) {
  const to = path.join(server, "licenses", path.relative(path.join(root, "node_modules"), abs));
  for (const e of fs.readdirSync(abs, { withFileTypes: true })) {
    if (e.isFile() && isLicense(e.name)) fs.cpSync(path.join(abs, e.name), path.join(to, e.name));
  }
}
console.log(`${packages.length} paket kopyalandı, ${bundled.length} paket derlemenin içinde`);

// Denetim: kopyalanan her paketin bağımlılıkları (geliştirmede kurulu olan isteğe bağlılar dahil)
// paketin içinde de bulunmalı. Eksik varsa kurulum dosyası üretme: kullanıcıda
// "Cannot find package" hatası olarak çıkar.
const missing = [];
for (const abs of packages) {
  const pkg = JSON.parse(fs.readFileSync(path.join(abs, "package.json"), "utf8"));
  const deps = { ...pkg.dependencies, ...pkg.optionalDependencies };
  for (const name of Object.keys(deps)) {
    if (DEV_ONLY.has(name) || name.startsWith("@types/") || name.endsWith("-types")) continue; // yalnızca tip dosyaları
    // Node'un çözümlemesi gibi: paketin klasöründen yukarı doğru node_modules/<ad> ara
    const find = (base) => {
      for (let dir = base; ; dir = path.dirname(dir)) {
        const candidate = path.join(dir, "node_modules", name, "package.json");
        if (fs.existsSync(candidate)) return candidate;
        if (path.dirname(dir) === dir) return null;
      }
    };
    const source = find(abs);
    if (!source || !source.startsWith(root + path.sep)) continue; // geliştirmede de yok (isteğe bağlı)
    if (!find(path.join(server, path.relative(root, abs)))?.startsWith(server + path.sep)) {
      missing.push(`${path.relative(root, abs)} → ${name}`);
    }
  }
}
if (missing.length) {
  console.error(`Eksik çalışma zamanı paketleri (${missing.length}):\n  ${missing.join("\n  ")}`);
  process.exit(1);
}

// 3) Gereksiz platform dosyalarını at (kurulum dosyası küçülsün)
const drop = [
  "node_modules/@node-llama-cpp/win-arm64",
  "node_modules/@node-llama-cpp/win-x64-cuda-ext",
  // CUDA yalnızca NVIDIA'da ve Vulkan'dan biraz hızlı; Vulkan NVIDIA/AMD/Intel'in hepsinde çalışır
  "node_modules/@node-llama-cpp/win-x64-cuda",
  "node_modules/onnxruntime-node/bin/napi-v3/darwin",
  "node_modules/onnxruntime-node/bin/napi-v3/linux",
];
for (const d of drop) fs.rmSync(path.join(server, d), { recursive: true, force: true });

// 4) Node.js çalıştırıcısı: uygulama tam olarak geliştirmede test edilen Node sürümüyle çalışır
const nodeDir = path.join(stage, "node");
fs.mkdirSync(nodeDir, { recursive: true });
fs.copyFileSync(process.execPath, path.join(nodeDir, path.basename(process.execPath)));
console.log(`Node ${process.version} eklendi`);

const files = fs.readdirSync(stage, { withFileTypes: true, recursive: true }).filter((e) => e.isFile());
const size = files.reduce((n, e) => n + fs.statSync(path.join(e.parentPath, e.name)).size, 0);
console.log(`dist-stage: ${files.length} dosya, ${(size / 1024 ** 2).toFixed(0)} MB`);
