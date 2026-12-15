/** Profiller ekranı için profil özeti (istemciye giden). */
export type ProfileDTO = {
  id: number;
  name: string;
  avatar: string;
  nativeLanguage: string | null;
  targetLanguage: string;
  cefrLevel: string;
  streakDays: number;
  placementDone: boolean;
  counts: { cards: number; lessons: number; conversations: number };
  active: boolean;
};

/** Profil avatarı seçenekleri (tek emoji). */
export const AVATARS = ["🙂", "😎", "🤓", "🦊", "🐼", "🐯", "🦁", "🐸", "🐙", "🦄", "🌻", "🚀", "⚽", "🎧", "📚", "👩", "👨", "👧", "👦", "👵", "👴"] as const;
