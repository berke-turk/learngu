// İstemci ve sunucu arasında paylaşılan kart tipleri (sunucu importu yok).

export type CardDTO = {
  id: number;
  front: string;
  back: string;
  example: string;
  /** Örnek cümlenin ana dildeki çevirisi; yoksa null */
  exampleTr: string | null;
  /** Somut kelimeler için tek emoji; yoksa null */
  emoji: string | null;
  source: string;
  state: number;
  /** Her puanlama butonu için bir sonraki tekrar süresi ("10 dk", "3 gün"...) */
  intervals: Record<1 | 2 | 3 | 4, string>;
};

/** Kelime listesi ("Kelimelerim") satırı */
export type CardListItem = {
  id: number;
  front: string;
  back: string;
  example: string;
  exampleTr: string | null;
  emoji: string | null;
  source: string;
  /** 0 yeni, 1 öğreniliyor, 2 öğrenildi (tekrar), 3 yeniden öğreniliyor */
  state: number;
  due: string;
  lastReview: string | null;
  reps: number;
  /** Unutulma sayısı ("Tekrar" basıldı) */
  lapses: number;
  createdAt: string;
};

export type QueueDTO = {
  card: CardDTO | null;
  counts: { learning: number; review: number; new: number };
  newToday: number;
  newLimit: number;
  /** Şu an kart yoksa, bir sonraki kartın zamanı */
  nextDueAt: string | null;
  totalCards: number;
};
