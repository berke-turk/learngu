import { UserError } from "@/lib/user-error";

export const warmLocal = () => undefined;
export const releaseLocal = () => undefined;

/** Telefonda yerel model yok: 5 GB'lık modeller telefonun belleğine sığmaz. */
export async function callLocal(): Promise<never> {
  throw new UserError("noApiKey", 503);
}
