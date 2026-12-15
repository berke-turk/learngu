"use client";

import { createContext, useContext, useEffect } from "react";
import { INTL_LOCALE, messagesFor, type Locale } from "@/lib/i18n";
import { getTargetLanguage, type TargetLanguage } from "@/lib/target-languages";

const LocaleContext = createContext<{
  locale: Locale;
  native: string;
  target: string;
}>({
  locale: "tr",
  native: "tr",
  target: "en",
});

/** Arayüz dilini ve ana dili istemci bileşenlerine iletir (değer sunucuda profilden okunur). */
export function I18nProvider({
  locale,
  native,
  target = "en",
  children,
}: {
  locale: Locale;
  native: string;
  /** Aktif profilin öğrendiği dil (ses, konuşma tanıma, klavye) */
  target?: string;
  children: React.ReactNode;
}) {
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);
  return <LocaleContext.Provider value={{ locale, native, target }}>{children}</LocaleContext.Provider>;
}

export function useLocale(): Locale {
  return useContext(LocaleContext).locale;
}

/** Ana dil kodu (ör. "es"): "ES → EN" gibi etiketler için. */
export function useNativeLanguage(): string {
  return useContext(LocaleContext).native;
}

/** Öğrenilen dil (aktif profil): ses dili, konuşma tanıma, ekran klavyesi için. */
export function useTargetLanguage(): TargetLanguage {
  return getTargetLanguage(useContext(LocaleContext).target);
}

/** Öğrenilen dilin arayüz dilindeki adı ("Fransızca", "French"). */
export function useTargetName(): string {
  const target = useTargetLanguage();
  const locale = useLocale();
  try {
    const name = new Intl.DisplayNames([INTL_LOCALE[locale]], {
      type: "language",
    }).of(target.code);
    if (name && name !== target.code) return name.charAt(0).toLocaleUpperCase(INTL_LOCALE[locale]) + name.slice(1);
  } catch {}
  return target.name;
}

/**
 * Metindeki dil yer tutucularını doldurur: {L} → "Fransızca"; Türkçe ekler için
 * {L-sI} → "Fransızcasını" / "İngilizcesini", {L-yA} → "Fransızcaya" / "İngilizceye".
 */
export function fillLang(text: string, name: string): string {
  const last = [...name.toLocaleLowerCase("tr")].reverse().find((c) => "aıoueiöü".includes(c));
  const front = last !== undefined && "eiöü".includes(last);
  return text
    .replaceAll("{L-sI}", name + (front ? "sini" : "sını"))
    .replaceAll("{L-yA}", name + (front ? "ye" : "ya"))
    .replaceAll("{L}", name);
}

/** const L = useFillLang(); L(t.typeWord) */
export function useFillLang() {
  const name = useTargetName();
  return (text: string) => fillLang(text, name);
}

/** Arayüz metinleri: const t = useT(); t.nav.today */
export function useT() {
  return messagesFor(useLocale());
}

export function useIntlLocale() {
  return INTL_LOCALE[useLocale()];
}
