import type { TargetPack } from "@/lib/prompts/target";
import "server-only";
import { callAITracked } from "@/lib/ai";
import {
  buildExerciseFixPrompt,
  buildLessonVerifyPrompt,
  ExerciseSchema,
  LessonSchema,
  LessonVerifySchema,
  type Exercise,
  type LessonDraft,
} from "@/lib/prompts/lesson";
import { foreignScriptFor, NON_LATIN, type Script } from "@/lib/languages";

/**
 * Ders kalitesi: modelin ürettiği dersteki hataları bul, onar ya da yeniden yazdır.
 * Akış (createLesson): üret → sanitize (kodla onarılabilenler) → kural + denetçi kontrolü
 * → sorunlu her soruyu modele tek tek yeniden yazdır → hâlâ bozuk olan soruyu çıkar.
 */

/** Karşılaştırma için sadeleştir: büyük/küçük harf, kesme işareti, kısaltmalar, son noktalama. */
export function normalize(text: string) {
  return text
    .toLowerCase()
    .replace(/[‘’`´]/g, "'")
    .replace(/\bcan't\b|\bcannot\b/g, "can not")
    .replace(/\bwon't\b/g, "will not")
    .replace(/\bshan't\b/g, "shall not")
    .replace(/n't\b/g, " not")
    .replace(/'re\b/g, " are")
    .replace(/'ve\b/g, " have")
    .replace(/'m\b/g, " am")
    .replace(/'ll\b/g, " will")
    .replace(/[.!?,;:"]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const BLANK = /_{2,}/;
const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** Kelime karşılaştırması için sadeleştir: "Named." → "named" */
const wordKey = (w: string) => w.toLowerCase().replace(/[‘’`´]/g, "'").replace(/^[^\p{L}\p{N}_']+|[^\p{L}\p{N}_']+$/gu, "");

export type BlankIssue = "missing_blank" | "blank_overlap";

/**
 * Boşluklu soruyu (multiple_choice / fill_blank) cevapla tutarlı hale getir:
 * - Cevap, boşluğun hemen yanında zaten yazan kelimeleri tekrar ediyorsa o kelimeler cümleden çıkar.
 *   "The feature ___ named yesterday. (name)" + "was named" → "The feature ___ yesterday. (name)"
 *   (cevap bozulmaz, ipucu da anlamlı kalır).
 * - Cümlede "___" yoksa ama cevap cümlede geçiyorsa, cevabın yerine boşluk konur.
 * Saf ve idempotent: eski dersler okunurken de uygulanabilir.
 */
export function repairBlank(prompt: string, answer: string): { prompt: string; issue: BlankIssue | null } {
  const ans = answer.trim().split(/\s+/).filter(Boolean);
  if (!ans.length) return { prompt, issue: null };

  const blank = BLANK.exec(prompt);
  if (!blank) {
    const re = new RegExp(`(^|[^\\p{L}\\p{N}_'])(${ans.map(escapeRe).join("\\s+")})(?![\\p{L}\\p{N}_'])`, "iu");
    if (!re.test(prompt)) return { prompt, issue: null };
    return { prompt: prompt.replace(re, (_, pre: string) => `${pre}___`), issue: "missing_blank" };
  }

  let before = prompt.slice(0, blank.index);
  let after = prompt.slice(blank.index + blank[0].length);
  let changed = false;

  // Boşluktan SONRA: cevabın son k kelimesi = cümlenin boşluktan sonraki ilk k kelimesi
  const afterTokens = [...after.matchAll(/\S+/g)];
  for (let k = Math.min(ans.length, afterTokens.length); k >= 1; k--) {
    const tail = ans.slice(ans.length - k).map(wordKey);
    const head = afterTokens.slice(0, k).map((m) => wordKey(m[0]));
    if (tail.every((w, i) => w && w === head[i])) {
      const last = afterTokens[k - 1];
      const core = last[0].match(/^(.*[\p{L}\p{N}_'])[^\p{L}\p{N}_']*$/u)?.[1] ?? last[0]; // sondaki noktalama kalsın
      after = after.slice(last.index! + core.length);
      changed = true;
      break;
    }
  }

  // Boşluktan ÖNCE: cevabın ilk k kelimesi = cümlenin boşluktan önceki son k kelimesi
  const beforeTokens = [...before.matchAll(/\S+/g)];
  for (let k = Math.min(ans.length, beforeTokens.length); k >= 1; k--) {
    const lead = ans.slice(0, k).map(wordKey);
    const tail = beforeTokens.slice(beforeTokens.length - k).map((m) => wordKey(m[0]));
    if (lead.every((w, i) => w && w === tail[i]) && !/[^\p{L}\p{N}_']$/u.test(beforeTokens.at(-1)![0])) {
      before = before.slice(0, beforeTokens[beforeTokens.length - k].index);
      changed = true;
      break;
    }
  }

  if (!changed) return { prompt, issue: null };
  const fixed = `${before.trimEnd()}${before.trim() ? " " : ""}___${/^[\s.,!?;:]/.test(after) || !after ? "" : " "}${after}`
    .replace(/\s{2,}/g, " ")
    .replace(/___\s+([.,!?;:])/g, "___$1")
    .trim();
  return { prompt: fixed, issue: "blank_overlap" };
}

export function repairExercise(ex: Exercise): { ex: Exercise; issue: BlankIssue | null } {
  if (ex.kind === "translate") return { ex, issue: null };
  const { prompt, issue } = repairBlank(ex.prompt, ex.answer);
  return { ex: issue ? { ...ex, prompt } : ex, issue };
}

/**
 * Modelin tutarsızlıklarını düzelt: boşluk/cevap uyumsuzluğu, cevap şıklarda yoksa ekle, şıkları karıştır.
 * issues: düzeltilen sorunlar; eğitim verisinde modelin hatası sayılır (düzeltilmiş hal = doğru çıktı).
 */
export function sanitize(draft: LessonDraft): { draft: LessonDraft; issues: string[] } {
  const issues = new Set<string>();
  const exercises = draft.exercises.map((raw) => {
    const { ex, issue } = repairExercise(raw);
    if (issue) issues.add(issue);
    if (ex.kind !== "multiple_choice") return { ...ex, options: [] };
    const options = [...new Set(ex.options.map((o) => o.trim()).filter(Boolean))];
    const answer = ex.answer.trim();
    const match = options.find((o) => normalize(o) === normalize(answer));
    if (!match) {
      options.push(answer);
      issues.add("answer_not_in_options");
    }
    return { ...ex, answer: match ?? answer, options: shuffle(options) };
  });
  return { draft: { ...draft, exercises }, issues: [...issues].sort() };
}


// ── Kural kontrolleri ─────────────────────────────────────────────

/** İngilizce/Türkçe dışı yazı sistemleri (Qwen bazen Çince kelime karıştırır). */
export const FOREIGN_SCRIPT = NON_LATIN;

/**
 * Yabancı yazı denetimi: İngilizce alanlarda Latin dışı her yazı, ana dil alanlarında ise
 * Latin ve ana dilin kendi yazısı dışındakiler yabancıdır (Rusça konuşan için Kiril serbest).
 */
export function scriptCheck(lang: string, targetScripts: readonly Script[] = []) {
  // Ana dil alanları hedef dilden alıntı yapabilir (Rusça kelimeler Kiril): ikisi de serbest
  const native = foreignScriptFor(lang, targetScripts);
  const target = targetScripts.length ? foreignScriptFor("en", targetScripts) : NON_LATIN;
  const strip = (re: RegExp) => (t: string) => t.replace(new RegExp(re.source, "g"), "").replace(/[ \t]{2,}/g, " ").trim();
  return { en: target, native, cleanEn: strip(target), cleanNative: strip(native) };
}

export type Problem = {
  /** Alıştırma sırası (0'dan); ders geneliyle ilgiliyse -1. */
  index: number;
  code: "foreign_script" | "no_blank" | "duplicate_exercise" | "bad_options" | "missing_hint" | "ambiguous" | "ungrammatical";
  /** Modele verilecek açıklama (İngilizce). */
  text: string;
};

/** Ölümcül sorunlar: düzeltme denemesinden sonra da sürerse soru dersten çıkarılır. */
const DROP_CODES = new Set<Problem["code"]>(["foreign_script", "no_blank", "bad_options"]);

/** Alıştırmanın doğru cevapla tamamlanmış cümlesi: "Wir ___ müde. (sein)" + "sind" → "Wir sind müde." */
function solved(ex: Exercise) {
  if (ex.kind === "translate") return ex.answer;
  return ex.prompt
    .replace(/\s*\([^)]*\)/g, "")
    .replace(/_{2,}/, ex.answer)
    .trim();
}

/** Cümle dil bilgisi açısından doğru mu? (lib/sentence-check.ts) */
export type GrammarCheck = (sentence: string) => Promise<boolean>;

/** Aynı cümle mi? Boşluk, ipucu parantezi ve noktalama yok sayılır. */
function sentenceKey(ex: Exercise) {
  return normalize(ex.prompt.replace(/\s*\([^)]*\)/g, "").replace(/_{2,}/g, " "));
}

export function findRuleProblems(draft: LessonDraft, lang: string, scripts: readonly Script[] = []): Problem[] {
  const problems: Problem[] = [];
  const sc = scriptCheck(lang, scripts);
  const nativeText = [draft.titleTr, draft.explanationTr, ...draft.examples.map((e) => e.tr)].join(" ");
  if (sc.native.test(nativeText) || draft.examples.some((e) => sc.en.test(e.en))) {
    problems.push({ index: -1, code: "foreign_script", text: "The title, explanation or examples contain characters of another language. Use only the language being learned and the learner's native language." });
  }
  const seen = new Map<string, number>();
  draft.exercises.forEach((ex, i) => {
    const n = i + 1;
    // translate: soru cümlesi ana dilde; diğer türlerde İngilizce
    const enTexts = [ex.answer, ...ex.options, ...(ex.kind === "translate" ? [] : [ex.prompt])];
    const nativeTexts = [ex.explanationTr, ...(ex.kind === "translate" ? [ex.prompt] : [])];
    if (enTexts.some((t) => sc.en.test(t)) || nativeTexts.some((t) => sc.native.test(t))) {
      problems.push({ index: i, code: "foreign_script", text: `Exercise ${n} contains characters of another language.` });
    }
    if (ex.kind !== "translate") {
      const blanks = ex.prompt.match(/_{2,}/g)?.length ?? 0;
      if (blanks !== 1) {
        problems.push({ index: i, code: "no_blank", text: `Exercise ${n} must contain exactly one "___" (it has ${blanks}).` });
      }
    }
    if (ex.kind === "multiple_choice" && ex.options.length !== 3) {
      problems.push({ index: i, code: "bad_options", text: `Exercise ${n} must have exactly 3 options, one of them the answer "${ex.answer}".` });
    }
    if (ex.kind === "fill_blank" && !/\([^)]+\)/.test(ex.prompt)) {
      problems.push({ index: i, code: "missing_hint", text: `Exercise ${n} needs the base word in brackets at the end, e.g. "(base verb)".` });
    }
    const key = sentenceKey(ex);
    const first = seen.get(key);
    if (first !== undefined) {
      problems.push({ index: i, code: "duplicate_exercise", text: `Exercise ${n} uses the same sentence as exercise ${first + 1}. Write a completely new sentence.` });
    } else {
      seen.set(key, i);
    }
  });
  return problems;
}

// ── Denetçi (ikinci model çağrısı) ────────────────────────────────

/**
 * Çoktan seçmeli soruları cevap anahtarını göstermeden çözdür: birden fazla şık uyuyorsa
 * soru belirsizdir, anahtardaki cevap uymuyorsa anahtar yanlıştır.
 * Boşluk doldurmada başka doğru cevaplar zaten cevap kontrolünde kabul edilir; burada bakılmaz.
 */
export async function verifyLesson(draft: LessonDraft, t: TargetPack): Promise<Problem[]> {
  const items = draft.exercises
    .map((ex, i) => ({ ex, i }))
    .filter(({ ex }) => ex.kind === "multiple_choice" && ex.options.length > 1);
  if (!items.length) return [];
  const { system, prompt } = buildLessonVerifyPrompt(
    items.map(({ ex, i }) => ({ n: i + 1, kind: "choice", sentence: ex.prompt, options: ex.options })),
    t,
  );
  const { data } = await callAITracked(prompt, LessonVerifySchema, {
    system,
    model: "fast",
    maxTokens: 800,
    task: "lesson.verify",
  });

  const problems: Problem[] = [];
  for (const { ex, i } of items) {
    const item = data.items.find((it) => it.n === i + 1);
    if (!item) continue;
    const fits = ex.options.filter((o) => item.fits.some((f) => normalize(f) === normalize(o)));
    if (!fits.length) continue; // denetçi şıkları kopyalayamadıysa karar verme
    const answerFits = fits.some((o) => normalize(o) === normalize(ex.answer));
    // Yalnızca "anahtardaki cevap + başka bir şık" uyuyorsa belirsiz say. Denetçinin "cevap yanlış"
    // kararı 8B modelde güvenilir değil (doğru soruları da yanlış buluyor), o yüzden kullanılmıyor.
    if (fits.length > 1 && answerFits) {
      problems.push({
        index: i,
        code: "ambiguous",
        text: `more than one option is correct (${fits.map((f) => `"${f}"`).join(", ")}). Only one option may be correct.`,
      });
    }
  }
  return problems;
}

// ── Hepsi bir arada ───────────────────────────────────────────────

export type QualityResult = {
  draft: LessonDraft;
  /** Etikete yazılacak sorun kodları (onarılanlar + bulunanlar). */
  reasons: string[];
  /** Denetçi bir sorun bulduysa etiket kaynağı "verifier", yalnızca kurallar bulduysa "rule". */
  source: "rule" | "verifier";
  /** Son ders şemaya tam uyuyorsa (10 soru, sorun kalmadı) eğitim verisi için düzeltilmiş hal. */
  corrected: LessonDraft | null;
  dropped: number[];
  /** Yeniden yazılan soruların sırası. */
  rewritten: number[];
};

/** Sorunu olan alıştırmalar (missing_hint tek başına yeniden yazdırmaya değmez). */
function badIndexes(problems: Problem[]) {
  return [...new Set(problems.filter((p) => p.index >= 0 && p.code !== "missing_hint").map((p) => p.index))].sort(
    (a, b) => a - b,
  );
}

/** Modele verilecek açıklama: "Exercise 7 uses..." → alıştırma numarası olmadan. */
const problemText = (p: Problem) => p.text.replace(/^Exercise \d+:?\s*/, "");

/** En fazla bu kadar soru, her biri en fazla ATTEMPTS kez yeniden yazdırılır (her deneme ~1-2 sn). */
const MAX_REWRITES = 6;
const ATTEMPTS = 2;

/**
 * Üretilen dersi kontrol et; sorunlu soruları birer birer yeniden yazdır. Model hatası verirse elde olanla
 * devam edilir: ders oluşturma hiçbir zaman kalite adımı yüzünden başarısız olmaz.
 */
export async function ensureLessonQuality(
  raw: LessonDraft,
  lesson: { system: string; prompt: string },
  lang: string,
  t: TargetPack,
  isCorrect?: GrammarCheck,
): Promise<QualityResult> {
  // Denetçi çalışmazsa soruyu suçlama
  const passes: GrammarCheck = async (s) => (isCorrect ? isCorrect(s).catch(() => true) : true);
  const UNGRAMMATICAL = "the sentence with the correct answer in it is not correct. Check gender, case and verb form.";
  const first = sanitize(raw);
  const reasons = new Set(first.issues);
  const exercises = [...first.draft.exercises];
  let draft: LessonDraft = { ...first.draft, exercises };

  const ruleProblems = findRuleProblems(draft, lang, t.scripts);
  let verifierProblems: Problem[] = [];
  try {
    verifierProblems = await verifyLesson(draft, t);
  } catch (e) {
    console.warn("[lesson] denetçi çalışmadı:", (e as Error).message);
  }
  const grammar = await Promise.all(exercises.map((ex) => passes(solved(ex))));
  const grammarProblems = grammar.flatMap((ok, index): Problem[] => (ok ? [] : [{ index, code: "ungrammatical", text: UNGRAMMATICAL }]));
  const problems = [...ruleProblems, ...verifierProblems, ...grammarProblems];
  for (const p of problems) reasons.add(p.code);

  for (const i of badIndexes(problems).slice(0, MAX_REWRITES)) {
    let problem = problems
      .filter((p) => p.index === i)
      .map(problemText)
      .join(" ");
    for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
      try {
        const { system, prompt } = buildExerciseFixPrompt({
          lessonSystem: lesson.system,
          lessonPrompt: lesson.prompt,
          kind: exercises[i].kind,
          problem,
          avoid: exercises.map((ex) => ex.prompt),
        });
        const { data } = await callAITracked(prompt, ExerciseSchema, {
          system,
          model: "smart",
          effort: "low",
          maxTokens: 600,
          task: "lesson.fix",
        });
        const candidate = sanitize({ ...draft, exercises: [{ ...data, kind: exercises[i].kind }] }).draft.exercises[0];
        const trial = { ...draft, exercises: exercises.map((ex, j) => (j === i ? candidate : ex)) };
        const own = findRuleProblems(trial, lang, t.scripts).filter((p) => p.index === i && p.code !== "missing_hint");
        // Yeni çoktan seçmeli soru da tek doğru şıklı mı? (denetçi çalışmazsa kural kontrolü yeter)
        if (!own.length && candidate.kind === "multiple_choice") {
          own.push(...(await verifyLesson({ ...draft, exercises: [candidate] }, t).catch(() => [])));
        }
        if (!own.length && !(await passes(solved(candidate)))) own.push({ index: i, code: "ungrammatical", text: UNGRAMMATICAL });
        if (!own.length) {
          exercises[i] = candidate;
          draft = { ...draft, exercises };
          break;
        }
        problem = own.map(problemText).join(" ");
      } catch (e) {
        console.warn(`[lesson] soru ${i + 1} yeniden yazılamadı:`, (e as Error).message);
        break;
      }
    }
  }

  // Hâlâ ölümcül sorunu olan soruları çıkar; ders geneli yabancı karakterleri temizle.
  const remaining = findRuleProblems(draft, lang, t.scripts);
  const stillAmbiguous = verifierProblems.filter((p) => exercises[p.index] === first.draft.exercises[p.index]);
  // Dil bilgisi yanlış kalan soru öğretmez, yanlış öğretir: her durumda çıkar
  const stillWrong = grammarProblems.filter((p) => exercises[p.index] === first.draft.exercises[p.index]).map((p) => p.index);
  const dropped = [...new Set([...remaining.filter((p) => p.index >= 0 && DROP_CODES.has(p.code)).map((p) => p.index), ...stillWrong])];
  const goodExamples = await Promise.all(draft.examples.map((e) => passes(e.en)));
  if (goodExamples.includes(false)) reasons.add("ungrammatical");
  const sc = scriptCheck(lang, t.scripts);
  const final: LessonDraft = {
    ...draft,
    titleTr: sc.cleanNative(draft.titleTr),
    explanationTr: sc.cleanNative(draft.explanationTr),
    examples: draft.examples.filter((e, i) => goodExamples[i] && !sc.en.test(e.en) && !sc.native.test(e.tr)),
    exercises: exercises.filter((_, i) => !dropped.includes(i)),
  };

  const complete =
    final.exercises.length === 10 &&
    final.examples.length === 5 &&
    !remaining.some((p) => p.index >= 0 && p.code !== "missing_hint") &&
    !stillAmbiguous.length &&
    LessonSchema.safeParse(final).success;
  return {
    draft: final,
    reasons: [...reasons].sort(),
    source: verifierProblems.length || grammarProblems.length ? "verifier" : "rule",
    corrected: reasons.size && complete ? final : null,
    dropped,
    rewritten: badIndexes(problems)
      .slice(0, MAX_REWRITES)
      .filter((i) => exercises[i] !== first.draft.exercises[i]),
  };
}
