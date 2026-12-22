import type { Metadata, Viewport } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { Geist_Mono, Onest } from "next/font/google";
import { AppNav } from "@/components/app-nav";
import { I18nProvider } from "@/components/i18n-provider";
import { InlineScript } from "@/components/inline-script";
import { SelectionSpeaker } from "@/components/selection-speaker";
import { ServiceWorkerRegister } from "@/components/sw-register";
import { getNativeLanguage, getT } from "@/lib/i18n/server";
import { uiLocale } from "@/lib/i18n";
import { getActiveProfile } from "@/lib/profile";
import "./globals.css";

// Onest: tabela gibi net okunan bir grotesk; Türkçe, Almanca ve Kiril harflerin hepsi var
// (Rusça metin arayüzle aynı yazı tipinde görünür). Arapça, CJK gibi yazılar sistem yazı tipine düşer.
const sans = Onest({
  variable: "--font-sans",
  subsets: ["latin", "latin-ext", "cyrillic"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  await connection(); // açıklama profildeki dile bağlı: istek anında
  const t = await getT();
  return {
    title: "Learngu",
    description: t.meta.description,
    applicationName: "Learngu",
    // iOS: ana ekrana eklenince tam ekran, uygulama adı
    appleWebApp: { capable: true, title: "Learngu", statusBarStyle: "default" },
  };
}

/** Arayüz dili kullanıcının ana dilinden gelir (profil, istek anında okunur). */
async function LocaleRoot({ children }: { children: React.ReactNode }) {
  await connection();
  const [native, profile] = await Promise.all([getNativeLanguage(), getActiveProfile()]);
  return (
    <I18nProvider locale={uiLocale(native.code)} native={native.code} target={profile?.targetLanguage ?? "en"}>
      {children}
    </I18nProvider>
  );
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f6f8" },
    { media: "(prefers-color-scheme: dark)", color: "#13141a" },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

/** Koyu tema işletim sisteminin ayarını izler; ilk boyamadan önce çalışır ki ekran parlamasın. */
const THEME_SCRIPT = `(function(){var m=matchMedia("(prefers-color-scheme: dark)"),a=function(){document.documentElement.classList.toggle("dark",m.matches)};a();m.addEventListener("change",a)})()`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="tr"
      suppressHydrationWarning
      className={`${sans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col pb-(--nav-bottom) pl-(--nav-side)">
        <InlineScript html={THEME_SCRIPT} />
        <Suspense fallback={null}>
          <LocaleRoot>
            {children}
            <AppNav />
            <SelectionSpeaker />
          </LocaleRoot>
        </Suspense>
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
