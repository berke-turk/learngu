import { callAITracked } from "@/lib/ai";
import { addLabel } from "@/lib/ai-log";
import { errorResponse, userError } from "@/lib/api-error";
import { getProfile } from "@/lib/profile";
import { targetPack } from "@/lib/prompts/target";
import { buildTranslatePrompt, locateSelection, TranslateSchema } from "@/lib/prompts/translate";
import { getLanguage } from "@/lib/languages";
import { looksTurkish } from "@/lib/prompts/lang";

// Seçili metni Türkçeye çevir: { text, context } → { translationTr, baseForm, noteTr, callId }
export async function POST(request: Request) {
  try {
    const { text, context } = (await request.json()) as { text?: string; context?: string };
    const clean = text?.replace(/\s+/g, " ").trim();
    if (!clean) return userError("emptyText");
    if (clean.length > 600) return userError("selectionTooLong");

    // Bağlam: seçimin geçtiği cümle(ler), seçim içinde işaretli
    const located = locateSelection(clean, context?.replace(/\s+/g, " ").trim() || clean);
    const profile = await getProfile();
    const lang = getLanguage(profile.nativeLanguage);
    const build = (retryNote?: string) =>
      buildTranslatePrompt({ text: clean, ...located, cefrLevel: profile.cefrLevel, retryNote, lang, target: targetPack(profile.targetLanguage) });

    const first = build();
    let { data, callId } = await callAITracked(first.prompt, TranslateSchema, {
      system: first.system,
      model: "fast",
      maxTokens: 600,
      task: "selection.translate",
    });

    // Ana dil Türkçe değilken Türkçe örneklerden Türkçe sızdıysa bir kez daha dene.
    if (looksTurkish(lang, `${data.translationTr} ${data.noteTr}`)) {
      const retry = build(`Your previous answer was partly in Turkish. Write "translationTr" and "noteTr" only in ${lang.name}.`);
      const second = await callAITracked(retry.prompt, TranslateSchema, {
        system: retry.system,
        model: "fast",
        maxTokens: 600,
        task: "selection.translate",
      });
      if (!looksTurkish(lang, `${second.data.translationTr} ${second.data.noteTr}`)) {
        await addLabel(callId, { verdict: "bad", source: "rule", reason: "wrong_language", corrected: second.data });
        ({ data, callId } = second);
      }
    }

    // Cümlenin bir parçası seçildiği halde bütün cümle çevrilmiş gibiyse bir kez daha dene.
    const selWords = clean.split(" ").length;
    const outWords = data.translationTr.trim().split(/\s+/).length;
    if (!located.whole && outWords > Math.max(6, selWords * 3)) {
      const retry = build(
        `Your previous answer "${data.translationTr}" translated the whole sentence. Explain ONLY the words inside ⟦ ⟧.`,
      );
      const second = await callAITracked(retry.prompt, TranslateSchema, {
        system: retry.system,
        model: "fast",
        maxTokens: 600,
        task: "selection.translate",
      });
      if (second.data.translationTr.trim().split(/\s+/).length < outWords) {
        // İlk cevap kötü örnek; ikinci cevap aynı girdinin düzeltilmiş hali olarak eğitim verisine girer.
        await addLabel(callId, {
          verdict: "bad",
          source: "rule",
          reason: "translated_whole_sentence",
          corrected: second.data,
        });
        ({ data, callId } = second);
      }
    }
    return Response.json({ ...data, callId });
  } catch (err) {
    return errorResponse(err);
  }
}
