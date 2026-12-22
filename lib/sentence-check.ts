import "server-only";
import { callAITracked } from "@/lib/ai";
import { addLabel } from "@/lib/ai-log";
import { applyGrammarRules } from "@/lib/grammar-rules";
import { getT } from "@/lib/i18n/server";
import { normalize } from "@/lib/lesson-quality";
import { looksEnglish } from "@/lib/prompts/lang";
import { buildSentenceCheckPrompt, sentenceCheckSchema } from "@/lib/prompts/writing";

/**
 * Tek cümlenin dil denetimi. Yerel 8B model yalnızca buna odaklanınca belirgin şekilde daha isabetli:
 * doğru cümleyi bozmuyor (ölçüm: tests/eval-correction.mts). Yazma bloğu ve yerel modelde sohbet kullanır.
 */
export async function checkSentence(opts: Parameters<typeof buildSentenceCheckPrompt>[0]) {
  const { sentence, target } = opts;
  const { system, prompt } = buildSentenceCheckPrompt(opts);
  const ask = (p: string) =>
    callAITracked(p, sentenceCheckSchema(target), { system, model: "smart", effort: "low", maxTokens: 900, task: "writing.correct" });
  let { data, callId } = await ask(prompt);
  // Açıklama ana dilde değilse bir kez daha: öğrenci anlamadığı açıklamadan öğrenemez
  if (data.errors.some((e) => looksEnglish(opts.lang, e.explanationTr))) {
    const retry = await ask(`${prompt}\nIMPORTANT: "explanationTr" must be in ${opts.lang.name}, not in English.`);
    if (!retry.data.errors.some((e) => looksEnglish(opts.lang, e.explanationTr))) {
      await addLabel(callId, { verdict: "bad", source: "rule", reason: "wrong_language", corrected: retry.data });
      ({ data, callId } = retry);
    }
  }
  // Cümleyi değiştirip hata yazmamak şüphelidir: doğru cümleyi bozuyor olabilir ("Passt dir der Donnerstag?" →
  // "am Donnerstag"). Aynı soru baştan sorulur. İki cevap aynı düzeltmede birleşirse düzeltme kalır; ikisi de
  // açıklamasız ve farklıysa öğrencinin cümlesine dokunulmaz.
  const unexplained = (d: typeof data) => !!d.corrected.trim() && !d.errors.length && normalize(d.corrected) !== normalize(sentence);
  if (unexplained(data)) {
    const retry = await ask(prompt);
    const agreed = normalize(retry.data.corrected) === normalize(data.corrected);
    const settled = unexplained(retry.data) && !agreed ? { corrected: sentence, errors: [] } : retry.data;
    if (!agreed || settled.errors.length) {
      await addLabel(callId, { verdict: "bad", source: "rule", reason: "change_without_error", corrected: settled });
    }
    data = settled;
    callId = retry.callId;
  }
  // Modelin kaçırdığı kesin kurallar kodla tamamlanır (lib/grammar-rules.ts)
  const fromModel = data.corrected.trim() || sentence;
  const { sentence: corrected, fixes } = applyGrammarRules(target.code, fromModel);
  const changed = normalize(corrected) !== normalize(sentence);
  // Cümleyi değiştirmeden hata bildirmek modelin kendisiyle çelişmesidir
  if (normalize(fromModel) === normalize(sentence) && data.errors.length) {
    await addLabel(callId, { verdict: "bad", source: "rule", reason: "no_change_but_errors", corrected: { corrected: sentence, errors: [] } });
  }
  const modelChanged = normalize(fromModel) !== normalize(sentence);
  const errors = modelChanged ? data.errors.filter((e) => normalize(e.original) !== normalize(e.corrected)) : [];
  if (fixes.length) {
    const t = (await getT()).grammarRules;
    for (const { rule, ...fix } of fixes) errors.push({ ...fix, explanationTr: t[rule] });
    await addLabel(callId, { verdict: "bad", source: "rule", reason: `missed_rule:${fixes[0].rule}`, corrected: { corrected, errors } });
  }
  return { original: sentence, corrected: changed ? corrected : sentence, errors, callId };
}
