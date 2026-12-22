/** Haftalık sınav: istemci ve sunucunun paylaştığı tipler. */
export type TestQuestionKind = "word" | "mistake" | "choice" | "blank";

export type TestQuestionDTO = {
  kind: TestQuestionKind;
  /** word: ana dildeki anlam; mistake: hatalı cümle; choice / blank: boşluklu cümle */
  prompt: string;
  options: string[];
  emoji: string | null;
};

export type TestReviewItem = TestQuestionDTO & { given: string; answer: string; points: number };

export type WeeklyResultDTO = {
  id: number;
  score: number;
  levelBefore: string;
  levelAfter: string;
  leveledUp: boolean;
  progress: number;
  /** false: bu hafta zaten sayılan bir sınav var, bu yalnızca alıştırma */
  counted: boolean;
  review: TestReviewItem[];
};

export type WeeklyTestStateDTO = {
  /** Yeterli malzeme var mı; yoksa kaç soru çıkabiliyor */
  ready: boolean;
  available: number;
  minimum: number;
  /** Bu sınav seviyeye sayılacak mı; sayılmayacaksa sıradaki sayılan sınavın tarihi */
  counts: boolean;
  nextCountedAt: string | null;
  history: { id: number; date: string; score: number; levelBefore: string; levelAfter: string; counted: boolean }[];
};

export type WeeklyTestDTO = { id: number; questions: TestQuestionDTO[] };
