"use client";

// Kök yerleşim (app/layout.tsx) bile açılamadığında gösterilir: örneğin veritabanı açılamadığında.
// Uygulamanın stilleri ve i18n burada yok; bu yüzden kendi küçük stilini ve iki dilli metnini taşır.
import { useSyncExternalStore } from "react";

const TEXT = {
  en: {
    title: "Learngu couldn't open this page",
    body: "Something went wrong on the app's side. Try again; if it keeps happening, the log file below says what failed.",
    retry: "Try again",
    log: "Desktop app log file:",
    report: "Report the problem on GitHub",
    code: "Error code",
  },
  tr: {
    title: "Learngu bu sayfayı açamadı",
    body: "Uygulama tarafında bir sorun oluştu. Yeniden dene; tekrar ederse aşağıdaki log dosyası neyin bozulduğunu söyler.",
    retry: "Yeniden dene",
    log: "Masaüstü uygulamasının log dosyası:",
    report: "Sorunu GitHub'da bildir",
    code: "Hata kodu",
  },
};

const noop = () => () => {};

export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  const lang = useSyncExternalStore(
    noop,
    () => (navigator.language.toLowerCase().startsWith("tr") ? "tr" : "en"),
    () => "en" as const,
  );
  const t = TEXT[lang];
  const digest = error instanceof Error && "digest" in error ? String((error as { digest?: unknown }).digest ?? "") : "";

  return (
    <html lang={lang}>
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          fontFamily: "system-ui, sans-serif",
          background: "#f7f6fd",
          color: "#1f1a3d",
          padding: 24,
          boxSizing: "border-box",
        }}
      >
        <title>Learngu</title>
        <main style={{ maxWidth: 520 }}>
          <div style={{ fontSize: 40 }}>⚠️</div>
          <h1 style={{ fontSize: 24, margin: "12px 0 8px" }}>{t.title}</h1>
          <p style={{ lineHeight: 1.5, margin: "0 0 20px", color: "#4b4570" }}>{t.body}</p>
          <button
            onClick={() => retry()}
            style={{
              background: "#5b3ff0",
              color: "#fff",
              border: 0,
              borderRadius: 10,
              padding: "10px 18px",
              fontSize: 15,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            {t.retry}
          </button>
          <p style={{ fontSize: 14, margin: "28px 0 6px", color: "#4b4570" }}>{t.log}</p>
          <code
            style={{
              display: "block",
              background: "#ece9fb",
              borderRadius: 8,
              padding: "8px 10px",
              fontSize: 13,
              userSelect: "all",
            }}
          >
            %APPDATA%\Learngu\logs\server.log
          </code>
          <p style={{ fontSize: 14, marginTop: 16 }}>
            <a href="https://github.com/berke-turk/learngu/issues" style={{ color: "#5b3ff0" }}>
              {t.report}
            </a>
            {digest ? <span style={{ color: "#8a84a8" }}>{` · ${t.code}: ${digest}`}</span> : null}
          </p>
        </main>
      </body>
    </html>
  );
}
