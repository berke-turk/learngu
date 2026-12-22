/** Üretilmiş Prisma istemcisinden çalışma anında yalnızca hata sınıfı gerekir (lib/api-error.ts). */
export class PrismaClientKnownRequestError extends Error {
  constructor(
    message: string,
    readonly code: string,
  ) {
    super(message);
    this.name = "PrismaClientKnownRequestError";
  }
}

export const Prisma = { PrismaClientKnownRequestError };
