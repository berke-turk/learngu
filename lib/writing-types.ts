import type { MistakeType } from "@/lib/mistake-types";

/** Yazma bloğu: istemci ve sunucunun paylaştığı tipler ve görev listesi. */

/**
 * Görevler elle yazıldı (model beklemeden açılır). `prompt` değerlendirmede modele verilir;
 * öğrenciye görünen metinler lib/i18n/messages → write.tasks altında.
 */
export const WRITING_TASKS = {
  introduce: { level: "A1", prompt: "Introduce yourself to a new neighbour in a short message: name, where you are from, what you do, what you like." },
  my_day: { level: "A1", prompt: "Describe a normal day in your life: when you get up, work or study, meals, evening." },
  invitation: { level: "A1", prompt: "Write a message inviting a friend to dinner: day, time, place, what you will cook." },
  weekend: { level: "A2", prompt: "Tell a friend about your last weekend: what you did, with whom, how it was." },
  landlord: { level: "A2", prompt: "Write to your landlord: something in the flat is broken. Explain the problem and ask for a repair date." },
  postpone: { level: "A2", prompt: "Write an email to a colleague asking to move a meeting. Give the reason and suggest a new time." },
  sick_note: { level: "A2", prompt: "Write to your manager that you are ill today. Say what happens with your work." },
  standup: { level: "B1", prompt: "Write a status update for your team: what you finished, what you are working on, what blocks you." },
  complaint: { level: "B1", prompt: "Write a complaint to an online shop: a product arrived late and damaged. Say what you expect." },
  application: { level: "B1", prompt: "Write a short application message for a job abroad: who you are, your experience, why this job." },
  opinion: { level: "B2", prompt: "Give your opinion: should companies let everyone work from home? Give two reasons and one counter-argument." },
  feedback: { level: "B2", prompt: "Write constructive feedback to a teammate whose work is good but often late. Stay polite and concrete." },
} as const satisfies Record<string, { level: string; prompt: string }>;

export type WritingTaskKey = keyof typeof WRITING_TASKS;

export function isWritingTask(key: unknown): key is WritingTaskKey {
  return typeof key === "string" && Object.hasOwn(WRITING_TASKS, key);
}

/** Seviyeye göre hedef kelime sayısı. */
export const WORD_GOALS: Record<string, [number, number]> = {
  A1: [30, 60],
  A2: [50, 90],
  B1: [80, 140],
  B2: [120, 200],
  C1: [150, 250],
};

export type WritingSentence = {
  original: string;
  corrected: string;
  errors: { mistakeId: number; type: MistakeType; original: string; corrected: string; explanationTr: string }[];
};

export type WritingResult = {
  sentences: WritingSentence[];
  /** Genel değerlendirme; model cevap veremediyse null */
  review: { taskDone: boolean; strengthTr: string; nextStepTr: string; naturalVersion: string } | null;
};

export type WritingDTO = {
  id: number;
  date: string;
  level: string;
  task: string;
  text: string;
  result: WritingResult;
  /** Hatasız cümle yüzdesi */
  score: number;
};

export type WritingStateDTO = {
  level: string;
  wordGoal: [number, number];
  suggestedTask: WritingTaskKey;
  /** Seviyeye uygun görevler önce */
  tasks: { key: WritingTaskKey; level: string }[];
  recent: WritingDTO[];
};
