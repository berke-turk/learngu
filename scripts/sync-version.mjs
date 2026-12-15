// Sürümün tek kaynağı kök package.json. electron-builder ise electron/package.json'daki sürümü okur
// (kurulum dosyasının adı, Windows'taki sürüm bilgisi ve uygulama içi güncelleme karşılaştırması).
// `npm run dist` bu betiği derlemeden önce çalıştırır; ikisini elle eşitlemeye gerek kalmaz.
import fs from "node:fs";

const root = JSON.parse(fs.readFileSync("package.json", "utf8"));
const file = "electron/package.json";
const app = JSON.parse(fs.readFileSync(file, "utf8"));
if (app.version !== root.version) {
  app.version = root.version;
  fs.writeFileSync(file, `${JSON.stringify(app, null, 2)}\n`);
  console.log(`electron/package.json sürümü ${root.version} yapıldı`);
}
