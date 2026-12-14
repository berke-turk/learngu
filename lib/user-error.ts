import type { Messages } from "@/lib/i18n";

type ErrorKey = { [K in keyof Messages["errors"]]: Messages["errors"][K] extends string ? K : never }[keyof Messages["errors"]];

/**
 * Kullanıcıya gösterilecek hata: mesaj değil anahtar taşır, metin isteğin dilinde
 * lib/api-error.ts içinde seçilir (lib/i18n/messages → errors).
 */
export class UserError extends Error {
  constructor(
    readonly key: ErrorKey,
    readonly status = 400,
  ) {
    super(key);
    this.name = "UserError";
  }
}
