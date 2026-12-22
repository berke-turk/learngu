import "server-only";
import { AIError, callAITracked, getProvider } from "@/lib/ai";
import { warmLocal } from "@/lib/ai-local";
import { addLabel } from "@/lib/ai-log";
import { draftCard } from "@/lib/cards";
import { normalize, saveFeedback, toHistory } from "@/lib/coach";
import type { ChatMessage } from "@/lib/coach-types";
import { db } from "@/lib/db";
import { getLanguage } from "@/lib/languages";
import { getLearningWords, getWeakTopics } from "@/lib/learning";
import { trimReply } from "@/lib/live-reply";
import { MAX_LIVE_MESSAGES, type LiveConfig, type LiveDTO, type LiveSummary } from "@/lib/live-types";
import { getProfile, getProfileId } from "@/lib/profile";
import { buildLivePrompt, buildLiveReviewPrompt, liveReplySchema, liveReviewSchema } from "@/lib/prompts/live";
import { targetPack } from "@/lib/prompts/target";
import { scenarioOpener } from "@/lib/scenario-openers";
import { getScenario } from "@/lib/scenarios";
import { checkSentence } from "@/lib/sentence-check";
import { liveSettings } from "@/lib/settings";
import { sttState } from "@/lib/stt";
import { countWords, splitSentences } from "@/lib/sentences";
import { withoutArticle } from "@/lib/typing";
import { UserError } from "@/lib/user-error";

/**
 * Canlı konuşma: `Conversation` tablosunda kind = "live". Her tur hemen kaydedilir, uygulama kapanırsa
 * sohbet kaybolmaz. Düzeltme sohbet bitince mesaj mesaj yapılır; yarıda kalırsa kaldığı yerden sürer.
 */
type Row = { id: number; scenario: string; messages: string; feedbackSummary: string | null; createdAt: Date };
type UserMessage = Extract<ChatMessage, { role: "user" }>;

const messagesOf = (c: Row) => JSON.parse(c.messages) as ChatMessage[];
const isPending = (m: ChatMessage): m is UserMessage => m.role === "user" && !m.feedback;

export function toLiveDTO(c: Row): LiveDTO {
  const messages = messagesOf(c);
  return {
    id: c.id,
    scenario: c.scenario,
    messages,
    createdAt: c.createdAt.toISOString(),
    summary: c.feedbackSummary ? (JSON.parse(c.feedbackSummary) as LiveSummary) : null,
    pending: messages.filter(isPending).length,
  };
}

export async function getLive(id: number): Promise<Row> {
  const c = await db.conversation.findUnique({ where: { id, profileId: await getProfileId(), kind: "live" } });
  if (!c) throw new UserError("notFound", 404);
  return c;
}

async function save(id: number, data: { messages?: ChatMessage[]; summary?: LiveSummary | null }) {
  const saved = await db.conversation.update({
    where: { id, profileId: await getProfileId() },
    data: {
      ...(data.messages ? { messages: JSON.stringify(data.messages) } : {}),
      ...(data.summary !== undefined ? { feedbackSummary: data.summary && JSON.stringify(data.summary) } : {}),
    },
  });
  return toLiveDTO(saved);
}

export async function listLive(): Promise<LiveDTO[]> {
  const rows = await db.conversation.findMany({
    where: { profileId: await getProfileId(), kind: "live", messages: { contains: '"role":"user"' } },
    orderBy: { updatedAt: "desc" },
    take: 20,
  });
  return rows.map(toLiveDTO);
}

export async function liveConfig(): Promise<LiveConfig> {
  const { engine, models } = liveSettings();
  return { engine, model: engine === "local" ? null : models[engine], stt: engine === "local" ? await sttState() : null };
}

export async function startLive(scenarioId: string) {
  const scenario = getScenario(scenarioId);
  if (!scenario) throw new UserError("notFound", 404);
  const profile = await getProfile();
  const messages: ChatMessage[] = [{ role: "assistant", content: scenarioOpener(scenario, profile.targetLanguage) }];
  // Model belleğe açılış cümlesi okunurken yüklensin: ilk cevap 15 saniye beklemesin
  if (getProvider() === "local" && liveSettings().engine === "local") warmLocal();
  return toLiveDTO(
    await db.conversation.create({
      data: { profileId: profile.id, scenario: scenario.id, kind: "live", messages: JSON.stringify(messages) },
    }),
  );
}

/** Rol, seviye ve öğrencinin çalıştığı konular: üç motor da aynı talimatı kullanır. */
export async function livePrompt(scenarioId: string) {
  const scenario = getScenario(scenarioId);
  if (!scenario) throw new UserError("notFound", 404);
  const [profile, weakTopics, learningWords] = await Promise.all([getProfile(), getWeakTopics(2), getLearningWords(5)]);
  const target = targetPack(profile.targetLanguage);
  return { system: buildLivePrompt({ scenario, cefrLevel: profile.cefrLevel, weakTopics, learningWords, target }), target, scenario, profile };
}

/** Yerel motor: öğrencinin söylediğini kaydeder ve yalnızca cevap üretir. */
export async function liveReply(id: number, text: string) {
  const c = await getLive(id);
  const messages = messagesOf(c);
  if (messages.length >= MAX_LIVE_MESSAGES) throw new UserError("messageTooLong");
  const { system, target } = await livePrompt(c.scenario);
  const ask = (extra = "") =>
    callAITracked(text, liveReplySchema(target), {
      model: "smart",
      effort: "low",
      maxTokens: 400,
      system: system + extra,
      // Uzun sohbette istem büyüdükçe yerel model yavaşlar: son turlar yeter
      history: toHistory(messages.slice(-12)),
      task: "live.reply",
    });

  const earlier = messages.filter((m) => m.role === "assistant").map((m) => m.content);
  let { data, callId } = await ask();
  let reply = trimReply(data.reply, earlier);
  if (!reply) {
    const retry = await ask("\n\nIMPORTANT: Your previous attempt only repeated earlier sentences. Say something NEW that answers the learner.");
    reply = trimReply(retry.data.reply, earlier);
    await addLabel(callId, { verdict: "bad", source: "rule", reason: "repeated_reply", ...(reply ? { corrected: { reply } } : {}) });
    ({ data, callId } = retry);
    // İkinci kez de tekrar: susmaktansa söylediğini ver
    if (!reply) reply = data.reply.trim();
  }
  if (normalize(reply) !== normalize(data.reply)) {
    await addLabel(callId, { verdict: "bad", source: "rule", reason: "too_long_or_repeated", corrected: { reply } });
  }
  return save(id, {
    messages: [...messages, { role: "user", content: text }, { role: "assistant", content: reply, ...(callId ? { callId } : {}) }],
    summary: null,
  });
}

/** API motorları: dökümü ekran tutar ve her turda bütününü yollar. Denetlenmiş mesajların geri bildirimi korunur. */
export async function saveTranscript(id: number, input: unknown) {
  if (!Array.isArray(input) || input.length > MAX_LIVE_MESSAGES) throw new UserError("messageTooLong");
  const old = messagesOf(await getLive(id));
  const messages: ChatMessage[] = [];
  for (const m of input as { role?: unknown; content?: unknown }[]) {
    const content = String(m?.content ?? "").trim().slice(0, 4000);
    if (!content || (m.role !== "user" && m.role !== "assistant")) continue;
    const before = old[messages.length];
    messages.push(before?.role === m.role && before.content === content ? before : ({ role: m.role, content } as ChatMessage));
  }
  if (!messages.some((m) => m.role === "user")) return toLiveDTO(await getLive(id));
  return save(id, { messages, summary: null });
}

/** "Böyle demedim": yanlış duyulan cümleyi düzelt (text) ya da at (null). Ondan çıkan hatalar silinir. */
export async function fixMessage(id: number, index: number, text: string | null) {
  const c = await getLive(id);
  const messages = messagesOf(c);
  const m = messages[index];
  if (m?.role !== "user") throw new UserError("notFound", 404);
  const ids = m.feedback?.corrections.map((x) => x.mistakeId) ?? [];
  if (ids.length) await db.mistake.deleteMany({ where: { id: { in: ids }, profileId: await getProfileId() } });
  if (text) messages[index] = { role: "user", content: text };
  // Atılan cümle dökümde kalmaz; sıra bozulmasın diye yerinden çıkarılır
  else messages.splice(index, 1);
  return save(id, { messages });
}

/** Bu kadar kelimeden kısa cümlede ("Ja, gern.") denetlenecek bir şey yoktur. */
const MIN_WORDS = 3;
/** Bir sohbette en fazla bu kadar cümle denetlenir (yerel modelde birkaç saniye/cümle). */
const MAX_SENTENCES = 30;

/** Sıradaki mesajı denetler; ekran `pending` sıfırlanana kadar çağırır. Hepsi bitince özet çıkarılır. */
export async function reviewNext(id: number, seconds: number) {
  const c = await getLive(id);
  const messages = messagesOf(c);
  const index = messages.findIndex(isPending);
  if (index < 0) return c.feedbackSummary ? toLiveDTO(c) : summarize(c, seconds);

  const profile = await getProfile();
  const m = messages[index] as UserMessage;
  const sentences = splitSentences(m.content);
  const before = messages.slice(0, index).reduce((n, x) => n + (x.role === "user" ? splitSentences(x.content).length : 0), 0);
  const scenario = getScenario(c.scenario);
  const context = messages[index - 1]?.content ?? "";
  const checked = await Promise.all(
    sentences.map((sentence, i) =>
      countWords(sentence) < MIN_WORDS || before + i >= MAX_SENTENCES
        ? { corrected: sentence, errors: [], callId: null }
        : checkSentence({
            text: m.content,
            sentence,
            task: `A SPOKEN reply (from speech recognition: ignore punctuation, capital letters and fillers) in this role-play: ${scenario?.setting ?? ""} The partner had just said: "${context}"`,
            level: profile.cefrLevel,
            lang: getLanguage(profile.nativeLanguage),
            target: targetPack(profile.targetLanguage),
          }).catch((err: Error) => {
            // Servise ulaşılamıyorsa dur, sonra kaldığı yerden sürsün; tek cümlede bozuk cevap ise o cümleyi geç
            if (err instanceof UserError || (err instanceof AIError && !["parse", "max_tokens", "refusal"].includes(err.kind))) throw err;
            console.warn("[live] cümle denetlenemedi:", err.message);
            return { corrected: sentence, errors: [], callId: null };
          }),
    ),
  );
  const feedback = await saveFeedback(
    profile.id,
    c.id,
    {
      learnerUsedNativeLanguage: false,
      corrections: checked.flatMap((x) => x.errors),
      betterVersion: checked.map((x) => x.corrected).join(" "),
      newWords: [],
    },
    checked.find((x) => x.errors.length)?.callId,
  );
  // Denetim sürerken cümle düzeltilmiş olabilir: güncel kaydı oku, yalnızca aynı mesaja yaz
  const fresh = messagesOf(await getLive(id));
  const at = fresh.findIndex((x, i) => isPending(x) && x.content === m.content && i <= index);
  if (at < 0) {
    await db.mistake.deleteMany({ where: { id: { in: feedback.corrections.map((x) => x.mistakeId) }, profileId: profile.id } });
    return toLiveDTO(await getLive(id));
  }
  fresh[at] = { role: "user", content: m.content, feedback };
  return save(id, { messages: fresh });
}

async function summarize(c: Row, seconds: number) {
  const messages = messagesOf(c);
  const said = messages.filter((m): m is UserMessage => m.role === "user");
  const summary: LiveSummary = {
    seconds: Math.max(0, Math.min(4 * 3600, Math.round(seconds) || 0)),
    words: said.reduce((n, m) => n + countWords(m.content), 0),
    newWords: [],
  };
  if (!said.length) return toLiveDTO(c);

  const profile = await getProfile();
  const lang = getLanguage(profile.nativeLanguage);
  const target = targetPack(profile.targetLanguage);
  try {
    const { data, callId } = await callAITracked(
      `Conversation:\n${messages.slice(-40).map((m) => `${m.role === "assistant" ? "Partner" : "Learner"}: ${m.content}`).join("\n")}`,
      liveReviewSchema(target),
      { model: "smart", effort: "low", maxTokens: 900, task: "live.review", system: buildLiveReviewPrompt({ cefrLevel: profile.cefrLevel, lang, target }) },
    );
    // Kelimeler kart üreticisinden geçer: doğru sözlük biçimi, cinsiyet ve anlam
    const candidates = data.words.filter((w) => [...withoutArticle(w.word)].length > 3).slice(0, 5);
    const drafts = await Promise.all(candidates.map((w) => draftCard(w.word).catch(() => null)));
    const words = drafts
      .filter((d) => d !== null)
      .filter((d) => d.front.split(" ").length <= 4)
      .map((d) => ({ word: d.front, meaningTr: d.back, example: d.example }));
    const saved = await saveFeedback(profile.id, c.id, { learnerUsedNativeLanguage: false, corrections: [], betterVersion: "", newWords: words }, callId);
    summary.newWords = saved.newWords;
  } catch (err) {
    // Kelimeler olmadan da özet değerlidir: düzeltmeler zaten kaydedildi
    console.warn("[live] özet çıkarılamadı:", (err as Error).message);
  }
  return save(c.id, { summary });
}
