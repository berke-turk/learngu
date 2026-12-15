import type { Metadata, Viewport } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { Geist_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { AppNav } from "@/components/app-nav";
import { I18nProvider } from "@/components/i18n-provider";
import { SelectionSpeaker } from "@/components/selection-speaker";
import { ServiceWorkerRegister } from "@/components/sw-register";
import { getNativeLanguage, getT } from "@/lib/i18n/server";
import { uiLocale } from "@/lib/i18n";
import { getActiveProfile } from "@/lib/profile";
import "./globals.css";

// Plus Jakarta Sans: yuvarlak, sıcak; Türkçe ve diğer Latin harfleri için latin-ext gerekli.
// Kiril, Arapça, CJK gibi yazılar sistem yazı tipine düşer.
const sans = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin", "latin-ext"],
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
    { media: "(prefers-color-scheme: light)", color: "#faf9ff" },
    { media: "(prefers-color-scheme: dark)", color: "#16122b" },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="tr"
      className={`${sans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col pb-(--nav-bottom)">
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
