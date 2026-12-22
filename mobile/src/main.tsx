import { App as NativeApp } from "@capacitor/app";
import { Capacitor } from "@capacitor/core";
import { useEffect, useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { AppNav } from "@/components/app-nav";
import { I18nProvider } from "@/components/i18n-provider";
import { SelectionSpeaker } from "@/components/selection-speaker";
import { uiLocale } from "@/lib/i18n";
import { getNativeLanguage } from "@/lib/i18n/server";
import { getActiveProfile } from "@/lib/profile";
import { installApi } from "./engine/api";
import { store } from "./engine/db";
import { installNativeSpeech } from "./native-speech";
import { renderPage } from "./server-pages";
import { navigate, RedirectError, usePathname, useSearchParams, useVersion } from "./shims/next-navigation";
import "./styles.css";

type View = { page: ReactNode; native: string; target: string };

/** app/layout.tsx'in karşılığı: profili oku, sayfayı çöz, menüyle birlikte göster. */
function Shell() {
  const path = usePathname();
  const search = useSearchParams().toString();
  const version = useVersion();
  const [view, setView] = useState<View | null>(null);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let current = true;
    (async () => {
      const [native, profile] = await Promise.all([getNativeLanguage(), getActiveProfile()]);
      // Web'de bunu proxy.ts yapar: profil yoksa önce profil ekranı
      if (!profile && path !== "/profiles") return navigate("/profiles?new=1", true);
      const page = await renderPage(path, search);
      if (page === null) return navigate("/", true);
      if (!current) return;
      setError(null);
      setView({ page, native: native.code, target: profile?.targetLanguage ?? "en" });
    })().catch((err: Error) => {
      if (!current) return;
      if (err instanceof RedirectError) navigate(err.to, true);
      else {
        console.error(err);
        setError(err);
      }
    });
    return () => {
      current = false;
    };
  }, [path, search, version]);

  if (error) {
    return (
      <main className="flex flex-col items-start gap-3 p-6">
        <p className="font-semibold">Learngu</p>
        <p className="text-destructive text-sm">{error.message}</p>
        <button type="button" className="text-primary font-semibold underline" onClick={() => location.reload()}>
          ↻
        </button>
      </main>
    );
  }
  if (!view) return null;
  return (
    <I18nProvider locale={uiLocale(view.native)} native={view.native} target={view.target}>
      {view.page}
      <AppNav />
      <SelectionSpeaker />
    </I18nProvider>
  );
}

installNativeSpeech();
installApi();
// API dışında (sayfa çizilirken) değişen bir şey varsa arka plana geçerken yazılsın
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") store.flush().catch(console.error);
});
if (Capacitor.isNativePlatform()) {
  void NativeApp.addListener("backButton", () => {
    if (location.pathname === "/") void NativeApp.exitApp();
    else history.back();
  });
}
createRoot(document.getElementById("root")!).render(<Shell />);
