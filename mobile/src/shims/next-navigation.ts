import { useMemo, useSyncExternalStore } from "react";

/** next/navigation'ın uygulamada kullanılan kısmı, tarayıcı geçmişi üzerinde. */
export class RedirectError extends Error {
  constructor(readonly to: string) {
    super(`redirect: ${to}`);
  }
}

export function redirect(to: string): never {
  throw new RedirectError(to);
}

const CHANGE = "app:navigate";
/** router.refresh(): sunucu sayfaları ve profil yeniden okunur */
let version = 0;

const emit = () => window.dispatchEvent(new Event(CHANGE));

export function navigate(to: string, replace = false) {
  history[replace ? "replaceState" : "pushState"](null, "", to);
  window.scrollTo({ top: 0 });
  emit();
}

const router = {
  push: (to: string) => navigate(to),
  replace: (to: string) => navigate(to, true),
  back: () => history.back(),
  refresh: () => {
    version++;
    emit();
  },
  prefetch: () => {},
};
export const useRouter = () => router;

function subscribe(cb: () => void) {
  window.addEventListener(CHANGE, cb);
  window.addEventListener("popstate", cb);
  return () => {
    window.removeEventListener(CHANGE, cb);
    window.removeEventListener("popstate", cb);
  };
}

export const usePathname = () => useSyncExternalStore(subscribe, () => location.pathname);
export const useVersion = () => useSyncExternalStore(subscribe, () => version);
const useSearch = () => useSyncExternalStore(subscribe, () => location.search);
export function useSearchParams() {
  const search = useSearch();
  return useMemo(() => new URLSearchParams(search), [search]);
}
