"use client";

import { useEffect } from "react";

/**
 * Service worker'ı yalnızca production'da kaydeder. Geliştirmede (next dev) dosya adları
 * hash'li olmadığından önbellek eski kodu gösterebilir; orada eski kaydı kaldırır.
 */
export function ServiceWorkerRegister() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    if (process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }).catch(() => {});
    } else {
      navigator.serviceWorker.getRegistrations().then((regs) => regs.forEach((r) => r.unregister()));
    }
  }, []);
  return null;
}
