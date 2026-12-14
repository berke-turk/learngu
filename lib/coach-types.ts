// İstemci ve sunucu arasında paylaşılan konuşma tipleri (sunucu importu yok).

export type FeedbackCorrection = {
  mistakeId: number;
  original: string;
  corrected: string;
  type: string;
  explanationTr: string;
  flaggedWrong?: boolean;
};

export type TurnFeedback = {
  /** Öğrenci ana dilinde yazdıysa betterVersion, mesajın İngilizcesidir. */
  usedNativeLanguage?: boolean;
  /** Eski kayıtlarda (ana dil seçimi gelmeden önce) aynı alanın adı. */
  usedTurkish?: boolean;
  corrections: FeedbackCorrection[];
  betterVersion: string;
  newWords: { word: string; meaningTr: string; example: string; added: boolean }[];
};

export type ChatMessage =
  /** callId: bu cevabı üreten AiCall; rating: kullanıcının 👍/👎 değerlendirmesi. */
  | { role: "assistant"; content: string; callId?: number; rating?: "good" | "bad" }
  | { role: "user"; content: string; feedback?: TurnFeedback };

export type ConversationDTO = {
  id: number;
  scenario: string;
  messages: ChatMessage[];
  createdAt: string;
};

/** "Ne diyeceğimi bilmiyorum" ipucu */
export type Hint = {
  questionTr: string;
  suggestions: { en: string; tr: string; level: "simple" | "medium" | "advanced" }[];
  usefulPhrases: { en: string; tr: string }[];
};
