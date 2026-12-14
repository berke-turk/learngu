/**
 * Learngu marka öğeleri: tek kaynak. Hem arayüzdeki <Logo/> (components/logo.tsx)
 * hem uygulama ikonları (scripts/generate-icons.mts) bu geometriyi kullanır.
 *
 * İşaret (64×64): mor zemin üzerinde beyaz konuşma balonu, içinde küçük harf "g",
 * sağ üstte mercan rengi nokta (ses / konuşma). "g" yazı tipine bağlı olmasın diye çizgiyle çizilir.
 */
export const BRAND = {
  name: "Learngu",
  tagline: "Kişisel yapay zekâ İngilizce koçun",
  colors: {
    violet: "#6447ff", // gradyan başı
    indigo: "#4527d8", // gradyan sonu, ana renk
    coral: "#ff8452", // vurgu
    ink: "#1d1640",
  },
} as const;

/** İşaretin parçaları, 64×64 koordinatlarında. */
export const MARK = {
  bubble: "M23 12h18a11 11 0 0 1 11 11v10a11 11 0 0 1-11 11H29l-10.5 8.2a1 1 0 0 1-1.6-.9L18.4 43.6A11 11 0 0 1 12 33.5V23a11 11 0 0 1 11-11Z",
  // "g": kâse + gövde + kanca (yuvarlak uçlu çizgi)
  gBowl: { cx: 30.5, cy: 25.2, r: 6.6 },
  gStem: "M37.1 19.1V32.1c0 4.6-3 7.1-7 7.1-2.4 0-4.2-.8-5.5-2.2",
  stroke: 4.4,
  dot: { cx: 50.5, cy: 13.5, r: 5.2, ring: 2.6 },
} as const;

/** İkon SVG'si (PNG üretimi için). padding: içerik payı (maskable için ~0.16); rounded: köşe yuvarlatma. */
export function markSvg({ size, padding = 0, rounded = true }: { size: number; padding?: number; rounded?: boolean }) {
  const { colors: c } = BRAND;
  const inner = 64 * (1 - padding * 2);
  const scale = inner / 64;
  const offset = (64 - inner) / 2;
  const r = rounded ? 15 : 0;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 64 64">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c.violet}"/><stop offset="1" stop-color="${c.indigo}"/></linearGradient></defs>
  <rect width="64" height="64" rx="${r}" fill="url(#g)"/>
  <g transform="translate(${offset} ${offset}) scale(${scale})">
    <path d="${MARK.bubble}" fill="#fff"/>
    <circle cx="${MARK.gBowl.cx}" cy="${MARK.gBowl.cy}" r="${MARK.gBowl.r}" fill="none" stroke="${c.indigo}" stroke-width="${MARK.stroke}"/>
    <path d="${MARK.gStem}" fill="none" stroke="${c.indigo}" stroke-width="${MARK.stroke}" stroke-linecap="round"/>
    <circle cx="${MARK.dot.cx}" cy="${MARK.dot.cy}" r="${MARK.dot.r}" fill="${c.coral}" stroke="${c.indigo}" stroke-width="${MARK.dot.ring}"/>
  </g>
</svg>`;
}
