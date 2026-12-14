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
for (const [file, size, padding, rounded] of out) {
  await sharp(Buffer.from(markSvg({ size, padding, rounded }))).png().toFile(file);
  console.log("✓", file);
}
// Kılavuz ve paylaşım için büyük logo
await sharp(Buffer.from(markSvg({ size: 1024, padding: 0 }))).png().toFile("public/icons/learngu-1024.png");
console.log("✓ public/icons/learngu-1024.png");
