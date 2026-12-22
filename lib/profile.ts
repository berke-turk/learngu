import "server-only";
import { cookies } from "next/headers";
import { cache } from "react";
import { db } from "@/lib/db";
import type { Profile } from "@/lib/generated/prisma/client";
import { isLanguageCode } from "@/lib/languages";
import { GOALS, goalOf } from "@/lib/plan";
import type { ProfileDTO } from "@/lib/profile-types";
import { targetPack, type TargetPack } from "@/lib/prompts/target";
import { isTargetLanguageCode } from "@/lib/target-languages";
import { UserError } from "@/lib/user-error";

/**
 * Yerel profiller (docs/yol-haritasi/10-profiller-ve-hedef-dil.md).
 * Bir bilgisayarda birden çok kişi ve dil çifti olabilir ("Berke · İngilizce", "Bilal · Fransızca").
 * Parola yoktur; aktif profil tarayıcı çerezinde durur, böylece telefondan bağlanan başka bir
 * aile üyesi kendi profilini seçebilir.
 */
export const PROFILE_COOKIE = "lg_profile";
const ONE_YEAR = 60 * 60 * 24 * 365;

export type { Profile };

/**
 * Bu isteğin profili. Çerez yoksa ya da silinmiş bir profili gösteriyorsa en son kullanılan profil.
 * Hiç profil yoksa null (proxy ilk açılışta profil oluşturma ekranına yönlendirir).
 */
export const getActiveProfile = cache(async (): Promise<Profile | null> => {
  const id = Number((await cookies()).get(PROFILE_COOKIE)?.value);
  if (Number.isInteger(id) && id > 0) {
    const p = await db.profile.findUnique({ where: { id } });
    if (p) return p;
  }
  return db.profile.findFirst({ orderBy: { lastUsedAt: "desc" } });
});

/** Aktif profil; yoksa kullanıcıya "önce profil seç" hatası. Kütüphane kodu bunu kullanır. */
export async function getProfile(): Promise<Profile> {
  const p = await getActiveProfile();
  if (!p) throw new UserError("noProfile", 409);
  return p;
}

/** Aktif profilin öğrendiği dilin prompt paketi (lib/prompts/target.ts). */
export async function getTargetPack(): Promise<TargetPack> {
  return targetPack((await getActiveProfile())?.targetLanguage);
}

/** Aktif profilin kimliği: sorguları profile bağlamak için (where: { profileId }). */
export async function getProfileId(): Promise<number> {
  return (await getProfile()).id;
}

/** Profili bu tarayıcıda aktif yapar (yalnızca Route Handler / Server Action içinde). */
export async function selectProfile(id: number) {
  const p = await db.profile.update({ where: { id }, data: { lastUsedAt: new Date() } });
  (await cookies()).set(PROFILE_COOKIE, String(p.id), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: ONE_YEAR,
  });
  return p;
}

export type ProfileInput = {
  name?: unknown;
  avatar?: unknown;
  nativeLanguage?: unknown;
  targetLanguage?: unknown;
  dailyGoalMinutes?: unknown;
};

const MAX_NAME = 40;

/** Formdan gelen alanları doğrular; yalnızca geçerli olanları döner. */
export function parseProfileInput(input: ProfileInput, { partial }: { partial: boolean }) {
  const data: { name?: string; avatar?: string; nativeLanguage?: string; targetLanguage?: string; dailyGoalMinutes?: number } = {};
  if (input.name !== undefined || !partial) {
    const name = String(input.name ?? "").trim().replace(/\s+/g, " ").slice(0, MAX_NAME);
    if (!name) throw new UserError("profileNameRequired");
    data.name = name;
  }
  if (input.avatar !== undefined) {
    const avatar = String(input.avatar).trim();
    // tek bir grafem (emoji birleşimleri dahil), en fazla 16 kod birimi
    const one = [...new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(avatar)];
    if (one.length === 1 && avatar.length <= 16) data.avatar = avatar;
  }
  if (input.nativeLanguage !== undefined || !partial) {
    if (!isLanguageCode(input.nativeLanguage)) throw new UserError("profileLanguage");
    data.nativeLanguage = input.nativeLanguage;
  }
  if (input.targetLanguage !== undefined || !partial) {
    if (!isTargetLanguageCode(input.targetLanguage, { availableOnly: true })) throw new UserError("profileLanguage");
    data.targetLanguage = input.targetLanguage;
  }
  if (input.dailyGoalMinutes !== undefined) {
    const goal = GOALS.find((g) => g === Number(input.dailyGoalMinutes));
    if (goal) data.dailyGoalMinutes = goal;
  }
  if (data.nativeLanguage && data.targetLanguage && data.nativeLanguage === data.targetLanguage) {
    throw new UserError("profileSameLanguage");
  }
  return data;
}

/** Profiller ekranı için: her profilin özeti ve veri sayıları. */
export async function listProfileDTOs(): Promise<ProfileDTO[]> {
  const [profiles, active] = await Promise.all([
    db.profile.findMany({
      orderBy: [{ lastUsedAt: "desc" }, { id: "asc" }],
      include: { _count: { select: { cards: true, lessons: true, conversations: true } } },
    }),
    getActiveProfile(),
  ]);
  return profiles.map((p) => ({
    id: p.id,
    name: p.name,
    avatar: p.avatar,
    nativeLanguage: p.nativeLanguage,
    targetLanguage: p.targetLanguage,
    cefrLevel: p.cefrLevel,
    dailyGoalMinutes: goalOf(p.dailyGoalMinutes),
    streakDays: p.streakDays,
    placementDone: p.placementDone,
    counts: { cards: p._count.cards, lessons: p._count.lessons, conversations: p._count.conversations },
    active: p.id === active?.id,
  }));
}

/** Profili ve ona ait bütün öğrenme verisini siler (kartlar, hatalar, dersler…: onDelete Cascade). */
export async function deleteProfile(id: number) {
  const active = await getActiveProfile();
  await db.profile.delete({ where: { id } });
  if (active?.id === id) (await cookies()).delete(PROFILE_COOKIE);
}
