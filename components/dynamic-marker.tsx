import { connection } from "next/server";
import { Suspense } from "react";

async function Connection() {
  await connection();
  return null;
}

/**
 * Sayfa başlığı (generateMetadata) kullanıcının diline göre istek anında üretiliyor. İçeriği tamamen
 * statik olan sayfalarda Next.js bunun bilerek yapıldığını görmek ister: bu bileşen hiçbir şey
 * çizmez, sayfanın istek anında da çalıştığını işaretler. (Next.js belgesi: generateMetadata →
 * "With Cache Components".)
 */
export function DynamicMarker() {
  return (
    <Suspense fallback={null}>
      <Connection />
    </Suspense>
  );
}
