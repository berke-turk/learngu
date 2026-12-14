export type PlacementQuestionDTO = {
  id: string;
  skill: "grammar" | "vocabulary" | "reading";
  prompt: string;
  options: string[];
  passageId?: string;
};

export type PlacementTestDTO = {
  questions: PlacementQuestionDTO[];
  passages: { id: string; title: string; text: string }[];
  speaking: { id: string; en: string; tr: string }[];
};

export type PlacementSubmitDTO = {
  /** Soru id → seçilen şık (null = "Bilmiyorum") */
  answers: Record<string, number | null>;
  /** Konuşma sorusu id → cevap metni */
  speaking: Record<string, string>;
};

export type PlacementResultDTO = {
  date: string;
  cefrLevel: string;
  levelProgress: number;
  nextLevel: string | null;
  mcCorrect: number;
  mcTotal: number;
  byLevel: { level: string; correct: number; total: number }[];
  bySkill: { skill: string; label: string; correct: number; total: number }[];
  speaking: {
    level: string;
    strengthsTr: string;
    summaryTr: string;
    corrections: { original: string; corrected: string; type: string; explanationTr: string }[];
  } | null;
  weakTopics: { type: string; label: string }[];
  /** Yanlış/boş bırakılan sorular ve açıklamaları */
  review: {
    prompt: string;
    level: string;
    given: string | null;
    answer: string;
    explanationTr: string;
  }[];
};

export type PlacementStateDTO = {
  placementDone: boolean;
  cefrLevel: string;
  lastResult: PlacementResultDTO | null;
};
