import "server-only";
import { headers } from "next/headers";
import { connection } from "next/server";
import { cache } from "react";
import { getActiveProfile } from "@/lib/profile";
import { messagesFor, uiLocale, type Locale, type Messages } from "@/lib/i18n";
import { getLanguage, guessLanguage, type Language } from "@/lib/languages";

/** Kaydedilmiş ana dil (yoksa null: kurulum ekranı sorar). */
export const getSavedNativeLanguage = cache(async (): Promise<string | null> => {
  const profile = await getActiveProfile();
  return profile?.nativeLanguage ?? null;
});

/** Ana dil; henüz seçilmediyse tarayıcı dilinden tahmin, listede olmayan bir dilse İngilizce. */
export const getNativeLanguage = cache(async (): Promise<Language> => {
  const saved = await getSavedNativeLanguage();
  if (saved) return getLanguage(saved);
  const guess = guessLanguage((await headers()).get("accept-language"));
  return getLanguage(guess ?? "en");
});

export async function getLocale(): Promise<Locale> {
  return uiLocale((await getNativeLanguage()).code);
}

export async function getT() {
  return messagesFor(await getLocale());
}

/**
 * İstek dışında (arka plan işi, betik) ana dili okumak için: başlık yok, yalnızca kayıt.
 * Prompt üreticileri bunu kullanır.
 */
export async function getNativeLanguageForAI(): Promise<Language> {
  const profile = await getActiveProfile();
  return getLanguage(profile?.nativeLanguage);
}

/** Sayfa başlığı kullanıcının dilinde: export async function generateMetadata() { return pageMetadata("progress"); } */
export async function pageMetadata(key: Exclude<keyof Messages["meta"], "description">) {
  await connection(); // başlık profildeki dile bağlı: istek anında
  const t = await getT();
  return { title: `${t.meta[key]} · Learngu` };
}
