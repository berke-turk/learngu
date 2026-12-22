// dist/latest.yml dosyasını kurulum dosyasının son haline göre yeniden yazar.
// İmzalamak dosyayı değiştirir; uygulama içi güncelleme (electron/updater.mjs) ise indirdiği dosyayı
// buradaki SHA-512 ile doğrular. İmzadan SONRA çalıştırılmalı.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const { version } = JSON.parse(fs.readFileSync("package.json", "utf8"));
const name = `Learngu-Setup-${version}.exe`;
const file = path.join(process.argv[2] ?? "dist", name);

const hash = crypto.createHash("sha512");
for await (const chunk of fs.createReadStream(file)) hash.update(chunk);
const sha512 = hash.digest("base64");
const { size } = fs.statSync(file);

fs.writeFileSync(
  path.join(path.dirname(file), "latest.yml"),
  `version: ${version}
files:
  - url: ${name}
    sha512: ${sha512}
    size: ${size}
path: ${name}
sha512: ${sha512}
releaseDate: '${new Date().toISOString()}'
`,
);
console.log(`latest.yml: ${name}, ${size} bayt`);
