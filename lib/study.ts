import "server-only";
import type { BlockKey } from "@/lib/blocks";
import { dayKey } from "@/lib/dates";
import { db } from "@/lib/db";
import { todaysPlan } from "@/lib/plan";
import { getProfile, getProfileId } from "@/lib/profile";

/** Bir günün seriye sayılması için gereken en az çalışma süresi (dk). */
export const STREAK_MIN_MINUTES = 10;
/** Tek blokta günlük üst sınır: açık unutulan sekme saatlerce süre yazmasın. */
const MAX_BLOCK_MINUTES = 240;

/** Bloğun bugünkü hedef süresi (profilin günlük hedefine göre). */
async function targetOf(block: BlockKey, now: Date) {
  return todaysPlan(await getProfile(), now).find((b) => b.key === block)?.minutes ?? 30;
}

/**
 * Çalışma süresi ekle (tarayıcı, sayfa açık ve kullanıcı aktifken dakikada bir çağırır).
 * Kelime ve konuşma blokları hedef süreye ulaşınca tamamlanmış sayılır;
 * ders, günün dersi bitince tamamlanır (markBlockCompleted).
 */
export async function addStudyMinutes(block: BlockKey, minutes = 1, now = new Date()) {
  const date = dayKey(now);
  const profileId = await getProfileId();
  const key = { profileId_date_block: { profileId, date, block } };
  const existing = await db.studySession.findUnique({ where: key });
  if ((existing?.minutes ?? 0) >= MAX_BLOCK_MINUTES) return existing;

  const total = (existing?.minutes ?? 0) + minutes;
  const reachedTarget = (block === "vocab" || block === "speaking") && total >= (await targetOf(block, now));
  const session = await db.studySession.upsert({
    where: key,
    create: { profileId, date, block, minutes, completed: reachedTarget },
    update: { minutes: { increment: minutes }, ...(reachedTarget ? { completed: true } : {}) },
  });
  await refreshStreak(now);
  return session;
}

/** Bloğu tamamlandı olarak işaretle (ör. ders bitti, bugünkü kartlar bitti). */
export async function markBlockCompleted(block: BlockKey, now = new Date()) {
  const date = dayKey(now);
  const profileId = await getProfileId();
  await db.studySession.upsert({
    where: { profileId_date_block: { profileId, date, block } },
    create: { profileId, date, block, minutes: 0, completed: true },
    update: { completed: true },
  });
  await refreshStreak(now);
}

/** Gün → toplam dakika ve en az bir blok tamamlandı mı. */
async function studyDays() {
  const sessions = await db.studySession.findMany({
    where: { profileId: await getProfileId() },
    select: { date: true, minutes: true, completed: true },
  });
  const days = new Map<string, { minutes: number; completed: boolean }>();
  for (const s of sessions) {
    const d = days.get(s.date) ?? { minutes: 0, completed: false };
    d.minutes += s.minutes;
    d.completed ||= s.completed;
    days.set(s.date, d);
  }
  return days;
}

function qualifies(d?: { minutes: number; completed: boolean }) {
  return Boolean(d && (d.minutes >= STREAK_MIN_MINUTES || d.completed));
}

function addDays(d: Date, n: number) {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}

/**
 * Seri: bugünden (bugün henüz çalışılmadıysa dünden) geriye kesintisiz çalışılan gün sayısı.
 * En uzun seri de hesaplanır.
 */
export async function getStreak(now = new Date()) {
  const days = await studyDays();
  const todayDone = qualifies(days.get(dayKey(now)));

  let current = 0;
  let cursor = todayDone ? now : addDays(now, -1);
  while (qualifies(days.get(dayKey(cursor)))) {
    current++;
    cursor = addDays(cursor, -1);
  }

  const dates = [...days.entries()].filter(([, d]) => qualifies(d)).map(([k]) => k).sort();
  let longest = 0;
  let run = 0;
  let prev: Date | null = null;
  for (const k of dates) {
    const [y, m, d] = k.split("-").map(Number);
    const date = new Date(y, m - 1, d);
    run = prev && dayKey(addDays(prev, 1)) === k ? run + 1 : 1;
    longest = Math.max(longest, run);
    prev = date;
  }

  return { current, longest: Math.max(longest, current), todayDone };
}

/** Profile.streakDays / lastStudyDate alanlarını güncel tut. */
async function refreshStreak(now: Date) {
  const { current, todayDone } = await getStreak(now);
  await db.profile.update({
    where: { id: await getProfileId() },
    data: { streakDays: current, ...(todayDone ? { lastStudyDate: now } : {}) },
  });
}
