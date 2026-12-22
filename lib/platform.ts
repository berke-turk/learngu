/** Android uygulamasında mı çalışıyoruz? (mobile/index.html işaretler; web'de ve sunucuda hep false) */
export const IS_MOBILE_APP = typeof window !== "undefined" && "__LEARNGU_MOBILE__" in window;

/** Kokoro yapay zekâ sesi sunucuda çalışır ve yalnızca İngilizce okur; gerisi cihazın sesidir. */
export const usesDeviceVoice = (target: string) => IS_MOBILE_APP || target !== "en";
