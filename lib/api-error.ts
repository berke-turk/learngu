import Anthropic from "@anthropic-ai/sdk";
import { AIError } from "@/lib/ai";
import { Prisma } from "@/lib/generated/prisma/client";
import { getT } from "@/lib/i18n/server";
import { UserError } from "@/lib/user-error";

/** Sunucu hatasını kullanıcının arayüz dilinde gösterilecek bir JSON cevabına çevirir. */
export async function errorResponse(err: unknown) {
  console.error(err);
  const e = (await getT()).errors;
  let message = e.unexpected;
  let status = 500;

  if (err instanceof UserError) {
    message = e[err.key];
    status = err.status;
  } else if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") {
    // Kayıt yok ya da başka bir profile ait (where: { id, profileId })
    message = e.notFound;
    status = 404;
  } else if (err instanceof AIError) {
    message = {
      config: e.noApiKey,
      invalid_key: e.invalidKey,
      rate_limit: e.rateLimit,
      no_credit: e.noCredit,
      connection: e.connection,
      api: e.apiError(err.message),
      refusal: e.refusal,
      max_tokens: e.maxTokens,
      parse: e.parse,
    }[err.kind];
    status = { config: 503, invalid_key: 503, rate_limit: 429, no_credit: 402 }[err.kind as string] ?? 502;
  } else if (err instanceof Anthropic.AuthenticationError) {
    message = e.invalidKey;
    status = 503;
  } else if (err instanceof Anthropic.RateLimitError) {
    message = e.rateLimit;
    status = 429;
  } else if (err instanceof Anthropic.APIConnectionError) {
    message = e.connection;
    status = 502;
  } else if (err instanceof Anthropic.APIError && /credit balance/i.test(err.message)) {
    message = e.noCredit;
    status = 402;
  } else if (err instanceof Anthropic.APIError) {
    message = e.apiError(`${err.status ?? "?"}: ${err.message}`);
    status = 502;
  } else if (err instanceof Error) {
    message = err.message;
  }
  return Response.json({ error: message }, { status });
}

/** Rota içi doğrulama hatası: { error } isteğin dilinde. */
export async function userError(key: UserError["key"], status = 400) {
  return Response.json({ error: (await getT()).errors[key] }, { status });
}
