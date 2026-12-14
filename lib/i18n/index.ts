import { en, type Messages } from "@/lib/i18n/messages/en";
import { tr } from "@/lib/i18n/messages/tr";

/**
 * Arayüz dili. Ana dili Türkçe olanlar Türkçe arayüzü, diğerleri İngilizce arayüzü görür.
 * Yeni bir arayüz dili eklemek için: messages/<kod>.ts dosyasını en.ts'den kopyalayıp çevir,
 * aşağıdaki MESSAGES listesine ekle (bkz. CONTRIBUTING.md).
 */
export type Locale = "tr" | "en";

export const MESSAGES: Record<Locale, Messages> = { tr, en };

export function uiLocale(nativeLanguage: string | null | undefined): Locale {
  return nativeLanguage && nativeLanguage in MESSAGES ? (nativeLanguage as Locale) : "en";
}

export function messagesFor(locale: Locale): Messages {
  return MESSAGES[locale];
}

/** Tarih ve sayı biçimleri için BCP 47 etiketi */
export const INTL_LOCALE: Record<Locale, string> = { tr: "tr-TR", en: "en-US" };

export type { Messages };
