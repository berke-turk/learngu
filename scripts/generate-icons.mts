// Uygulama ikonlarını Learngu işaretinden üretir: npm run icons
// Geometri lib/brand.ts içinde; maskable sürümde içerik güvenli alanda (%80) kalır.
import { mkdirSync } from "node:fs";
import sharp from "sharp";
import { markSvg } from "@/lib/brand";

mkdirSync("public/icons", { recursive: true });

const out: [file: string, size: number, padding: number, rounded: boolean][] = [
  ["public/icons/icon-192.png", 192, 0, true],
  ["public/icons/icon-512.png", 512, 0, true],
  ["public/icons/maskable-512.png", 512, 0.12, false],
  ["app/apple-icon.png", 180, 0.04, false],
  ["app/icon.png", 64, 0, true],
];
// Android (mobile/android): eski telefonlar için kare/yuvarlak simge, yenileri için uyarlanabilir ön yüz.
// Uyarlanabilir simgenin yalnızca ortadaki %66'sı kesin görünür; işaret o alanda kalır.
const DENSITY = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 };
for (const [name, k] of Object.entries(DENSITY)) {
  const dir = `mobile/android/app/src/main/res/mipmap-${name}`;
  mkdirSync(dir, { recursive: true });
  out.push([`${dir}/ic_launcher.png`, 48 * k, 0, true], [`${dir}/ic_launcher_round.png`, 48 * k, 0, true]);
  out.push([`${dir}/ic_launcher_foreground.png`, 108 * k, 0.2, false]);
}
for (const [file, size, padding, rounded] of out) {
  await sharp(Buffer.from(markSvg({ size, padding, rounded }))).png().toFile(file);
  console.log("✓", file);
}
// Kılavuz ve paylaşım için büyük logo
await sharp(Buffer.from(markSvg({ size: 1024, padding: 0 }))).png().toFile("public/icons/learngu-1024.png");
console.log("✓ public/icons/learngu-1024.png");
