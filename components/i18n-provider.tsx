"use client";

import { createContext, useContext, useEffect } from "react";
import { INTL_LOCALE, messagesFor, type Locale } from "@/lib/i18n";

const LocaleContext = createContext<{ locale: Locale; native: string }>({ locale: "tr", native: "tr" });

/** Arayüz dilini ve ana dili istemci bileşenlerine iletir (değer sunucuda profilden okunur). */
export function I18nProvider({
  locale,
  native,
  children,
}: {
  locale: Locale;
  native: string;
  children: React.ReactNode;
}) {
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);
  return <LocaleContext.Provider value={{ locale, native }}>{children}</LocaleContext.Provider>;
}

export function useLocale(): Locale {
  return useContext(LocaleContext).locale;
}

/** Ana dil kodu (ör. "es"): "ES → EN" gibi etiketler için. */
export function useNativeLanguage(): string {
  return useContext(LocaleContext).native;
}

/** Arayüz metinleri: const t = useT(); t.nav.today */
export function useT() {
  return messagesFor(useLocale());
}

export function useIntlLocale() {
  return INTL_LOCALE[useLocale()];
}
