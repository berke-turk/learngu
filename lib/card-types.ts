// İstemci ve sunucu arasında paylaşılan kart tipleri (sunucu importu yok).

export type CardDTO = {
  id: number;
  front: string;
  back: string;
  example: string;
  source: string;
  state: number;
  /** Her puanlama butonu için bir sonraki tekrar süresi ("10 dk", "3 gün"...) */
  intervals: Record<1 | 2 | 3 | 4, string>;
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
