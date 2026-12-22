/** "Hatalarını düzelt": istemci ve sunucunun paylaştığı tipler. */
export type MistakeReviewItem = {
  id: number;
  /** Öğrencinin hatalı cümlesi; doğrusu cevaplanana kadar gönderilmez */
  original: string;
  typeLabel: string;
  /** 0: ilk tekrar … 4: son basamak */
  stage: number;
};

export type MistakeReviewDTO = { items: MistakeReviewItem[]; dueCount: number };

export type MistakeAnswerDTO = {
  correct: boolean;
  corrected: string;
  explanationTr: string;
  /** Son basamak da geçildi: bir daha sorulmaz */
  mastered: boolean;
};
