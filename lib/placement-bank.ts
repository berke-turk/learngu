import "server-only";

/**
 * Seviye testi soru bankası (PLAN.md "Seviye testi").
 * Sorular elle yazılıp cevapları doğrulandı: yerel 8B model güvenilir cevap anahtarı
 * üretemediği için çoktan seçmeli kısım sabit bankadan, her testte rastgele seçilir.
 * Konuşma kısmını yapay zekâ değerlendirir.
 */

export const LEVELS = ["A1", "A2", "B1", "B2", "C1"] as const;
export type BankLevel = (typeof LEVELS)[number];

export type BankQuestion = {
  id: string;
  level: BankLevel;
  skill: "grammar" | "vocabulary" | "reading";
  /** Hata türü anahtarı (lib/mistake-types.ts) */
  topic: string;
  prompt: string;
  options: string[];
  /** options içindeki doğru cevabın sırası */
  answer: number;
  explanationTr: string;
  passageId?: string;
};

export type Passage = { id: string; band: "low" | "high"; title: string; text: string };

const q = (
  id: string,
  level: BankLevel,
  skill: BankQuestion["skill"],
  topic: string,
  prompt: string,
  options: string[],
  answer: number,
  explanationTr: string,
  passageId?: string,
): BankQuestion => ({ id, level, skill, topic, prompt, options, answer, explanationTr, passageId });

export const QUESTIONS: BankQuestion[] = [
  // A1
  q("a1-1", "A1", "grammar", "subject_verb_agreement", "She ___ a software developer.", ["am", "is", "are", "be"], 1, "'She' ile 'to be' fiili 'is' olur."),
  q("a1-2", "A1", "grammar", "verb_tenses", "I ___ coffee every morning.", ["drinks", "drink", "drinking", "am drink"], 1, "Geniş zamanda 'I' öznesiyle fiil yalın kalır."),
  q("a1-3", "A1", "grammar", "plurals_countables", "There are two ___ on my desk.", ["computer", "computers", "computer's", "computeres"], 1, "'two' çoğul ister: computers."),
  q("a1-4", "A1", "grammar", "questions", "___ you like your new job?", ["Are", "Does", "Do", "Is"], 2, "'like' bir fiil; 'you' ile soru yardımcısı 'Do' olur."),
  q("a1-5", "A1", "grammar", "prepositions", "My office is ___ the second floor.", ["in", "at", "on", "to"], 2, "Kat için 'on' kullanılır: on the second floor."),
  q("a1-6", "A1", "grammar", "pronouns", "This is ___ laptop. It belongs to me.", ["my", "me", "I", "mine"], 0, "İsimden önce iyelik sıfatı gelir: my laptop."),
  q("a1-7", "A1", "grammar", "articles", "We have ___ meeting at 10 o'clock.", ["a", "an", "the", "—"], 0, "İlk kez bahsedilen tekil, sayılabilir isim: a meeting."),
  q("a1-8", "A1", "grammar", "verb_tenses", "He ___ work on Sundays.", ["don't", "doesn't", "isn't", "not"], 1, "He/she/it ile geniş zamanın olumsuzu 'doesn't' olur."),

  // A2
  q("a2-1", "A2", "grammar", "past_simple", "I ___ the report yesterday.", ["send", "sent", "have sent", "was send"], 1, "'yesterday' bitmiş geçmiş zaman: past simple (sent)."),
  q("a2-2", "A2", "grammar", "present_perfect", "Have you ever ___ abroad?", ["work", "worked", "working", "works"], 1, "Have + V3: Have you ever worked...?"),
  q("a2-3", "A2", "grammar", "verb_tenses", "We ___ a meeting right now. Can I call you back?", ["have", "are having", "had", "has"], 1, "'right now' şu anda olan eylem: present continuous."),
  q("a2-4", "A2", "grammar", "plurals_countables", "How ___ time do we have before the demo?", ["many", "much", "more", "lot"], 1, "'time' sayılamaz: how much."),
  q("a2-5", "A2", "grammar", "other", "This bug is ___ than the last one.", ["more easy", "easyer", "easier", "most easy"], 2, "Kısa sıfatlarda karşılaştırma: easy → easier."),
  q("a2-6", "A2", "grammar", "modals", "You ___ wear a suit. The office is casual.", ["mustn't", "don't have to", "can't", "shouldn't to"], 1, "Gerek yok anlamı: don't have to. 'mustn't' yasak demektir."),
  q("a2-7", "A2", "grammar", "verb_tenses", "I'm going ___ the new feature next week.", ["start", "to start", "starting", "started"], 1, "Plan için 'be going to + fiil'."),
  q("a2-8", "A2", "grammar", "prepositions", "She was born ___ 1998.", ["on", "at", "in", "since"], 2, "Yıllarla 'in' kullanılır."),

  // B1
  q("b1-1", "B1", "grammar", "present_perfect", "I ___ here since 2022.", ["work", "worked", "have worked", "am working"], 2, "'since' ile bugüne süren durum: present perfect."),
  q("b1-2", "B1", "grammar", "conditionals", "If the tests pass, we ___ the code tonight.", ["deploy", "will deploy", "would deploy", "deployed"], 1, "First conditional: If + present, will + fiil."),
  q("b1-3", "B1", "grammar", "gerund_infinitive", "I'm not used to ___ in English all day.", ["speak", "speaking", "spoke", "be speaking"], 1, "'be used to' sonrası -ing gelir ('to' burada edat)."),
  q("b1-4", "B1", "grammar", "questions", "Can you tell me where ___?", ["is the meeting room", "the meeting room is", "does the meeting room", "the meeting room it is"], 1, "Dolaylı soruda düz cümle sırası: where the meeting room is."),
  q("b1-5", "B1", "grammar", "verb_tenses", "The app ___ by over a million users.", ["uses", "is used", "is using", "has use"], 1, "Edilgen yapı: is used (kullanılıyor)."),
  q("b1-6", "B1", "grammar", "plurals_countables", "Could you give me some ___ on my pull request?", ["feedbacks", "feedback", "a feedback", "feedback's"], 1, "'feedback' sayılamaz; çoğul eki ve 'a' almaz."),
  q("b1-7", "B1", "grammar", "gerund_infinitive", "She suggested ___ the meeting to Friday.", ["to move", "moving", "move", "moved"], 1, "'suggest' fiilinden sonra -ing gelir."),
  q("b1-8", "B1", "vocabulary", "collocations", "We need to ___ a decision before the deadline.", ["do", "make", "have", "put"], 1, "Kalıp: make a decision."),

  // B2
  q("b2-1", "B2", "grammar", "conditionals", "If I ___ more experience, I would apply for the senior role.", ["have", "had", "would have", "will have"], 1, "Second conditional: If + past, would + fiil."),
  q("b2-2", "B2", "grammar", "verb_tenses", "By the time I joined, they ___ the migration.", ["finished", "have finished", "had finished", "were finishing"], 2, "Geçmişteki bir andan önce bitmiş eylem: past perfect."),
  q("b2-3", "B2", "grammar", "modals", "The server ___ have crashed. The logs show no errors.", ["can't", "mustn't", "shouldn't", "needn't"], 0, "Geçmişe dair güçlü 'olamaz' çıkarımı: can't have + V3."),
  q("b2-4", "B2", "grammar", "verb_tenses", "I'd rather you ___ to the main branch directly.", ["don't push", "didn't push", "not push", "won't push"], 1, "'I'd rather + başka özne' sonrası past simple gelir."),
  q("b2-5", "B2", "grammar", "gerund_infinitive", "Despite ___ late, the release went smoothly.", ["it was", "being", "of being", "to be"], 1, "'despite' sonrası isim ya da -ing gelir, 'of' almaz."),
  q("b2-6", "B2", "grammar", "pronouns", "The manager, ___ team I work in, is very supportive.", ["who", "whose", "which", "that"], 1, "İyelik bildiren ilgi zamiri: whose team."),
  q("b2-7", "B2", "vocabulary", "prepositions", "We should ___ this issue with the client tomorrow.", ["discuss about", "discuss", "talk", "mention about"], 1, "'discuss' edat almaz: discuss this issue."),
  q("b2-8", "B2", "vocabulary", "vocabulary", "The project was delayed ___ a lack of resources.", ["because", "due to", "despite", "although"], 1, "İsimden önce 'due to'; 'because' cümle ister."),

  // C1
  q("c1-1", "C1", "grammar", "conditionals", "Had I known about the outage, I ___ the release.", ["would postpone", "would have postponed", "had postponed", "will postpone"], 1, "Third conditional (devrik): would have + V3."),
  q("c1-2", "C1", "grammar", "word_order", "Not only ___ the deadline, but we also exceeded expectations.", ["we met", "did we meet", "we did meet", "met we"], 1, "'Not only' başta olunca devrik yapı: did we meet."),
  q("c1-3", "C1", "vocabulary", "vocabulary", "The new architecture is ___ more scalable than the old one.", ["far", "very", "too", "so"], 0, "Karşılaştırmayı güçlendirmek için 'far/much' kullanılır, 'very' değil."),
  q("c1-4", "C1", "grammar", "verb_tenses", "It's high time we ___ our testing strategy.", ["review", "reviewed", "will review", "are reviewing"], 1, "'It's high time + özne' sonrası past simple gelir."),
  q("c1-5", "C1", "vocabulary", "collocations", "We need to ___ the risks before committing to this approach.", ["weigh up", "weigh on", "way up", "weight up"], 0, "'weigh up' = artısını eksisini tartmak."),
  q("c1-6", "C1", "vocabulary", "vocabulary", "The bug only ___ under heavy load, which made it hard to reproduce.", ["manifested itself", "showed off", "brought up", "came up with"], 0, "'manifest itself' = kendini göstermek, ortaya çıkmak."),
  q("c1-7", "C1", "vocabulary", "vocabulary", "___ the budget cuts, the team managed to ship on time.", ["Notwithstanding", "Although", "Even though", "In spite"], 0, "İsimden önce 'notwithstanding' (= despite); although/even though cümle ister, 'in spite' 'of' ister."),
  q("c1-8", "C1", "vocabulary", "register", "I'd appreciate it if you ___ me know by Friday.", ["could let", "can let", "would letting", "let to"], 0, "Kibar rica kalıbı: I'd appreciate it if you could..."),

  // Okuma — düşük bant (A2–B1)
  q("r-standup-1", "A2", "reading", "vocabulary", "What time does tomorrow's standup start?", ["9:30", "10:00", "10:30", "On Thursday"], 1, "'will start at 10:00 instead of 9:30'", "standup"),
  q("r-standup-2", "B1", "reading", "vocabulary", "Why is the meeting time changing?", ["Ali is on holiday.", "The product manager has an appointment.", "Elif is busy.", "The tickets are not ready."], 1, "'because the product manager has a doctor's appointment'", "standup"),
  q("r-standup-3", "B1", "reading", "vocabulary", "Who will review Ali's pull requests?", ["Elif", "The product manager", "Mert", "Ali"], 2, "'Mert will review his pull requests'", "standup"),
  q("r-lena-1", "A2", "reading", "vocabulary", "In which city does Lena work now?", ["Berlin", "Amsterdam", "London", "Munich"], 1, "'moved from Berlin to Amsterdam'", "lena"),
  q("r-lena-2", "B1", "reading", "vocabulary", "How does Lena get to work?", ["By bus", "By train", "By bike", "On foot"], 2, "'she cycles to work every day'", "lena"),
  q("r-lena-3", "B1", "reading", "vocabulary", "What did Lena find most difficult?", ["The language", "Finding colleagues", "The weather", "Cycling"], 2, "'the hardest part was not the language ... but the rainy weather'", "lena"),

  // Okuma — yüksek bant (B2–C1)
  q("r-postmortem-1", "B2", "reading", "vocabulary", "What was the real cause of the outage?", ["The deployment", "An earlier configuration change", "A bug in the monitoring", "Too much traffic"], 1, "'not caused by the deployment itself, but by a configuration change ... two days earlier'", "postmortem"),
  q("r-postmortem-2", "B2", "reading", "vocabulary", "Why didn't the monitoring detect the problem?", ["It was switched off.", "It only shows global data.", "Nobody checked it for two days.", "The region had no traffic."], 1, "'dashboards, which aggregate data globally, failed to flag it'", "postmortem"),
  q("r-postmortem-3", "C1", "reading", "vocabulary", "What does the last sentence suggest about the new measures?", ["They cost nothing.", "The team rejected them.", "They are worth the extra effort.", "They will cause more incidents."], 2, "'the cost of another undetected incident would be far higher' → ek yük buna değer.", "postmortem"),
  q("r-remote-1", "B2", "reading", "vocabulary", "According to the survey, developers who work from home…", ["work fewer hours.", "work longer hours.", "attend more meetings.", "sleep less."], 1, "'tend to put in longer hours'", "remote"),
  q("r-remote-2", "B2", "reading", "vocabulary", "Why do some remote developers work longer, according to the text?", ["Their managers ask them to.", "Nothing marks the end of the working day.", "They have no-meeting afternoons.", "They want to be promoted."], 1, "'they no longer have a commute that marks the end of the day'", "remote"),
  q("r-remote-3", "C1", "reading", "vocabulary", "What do the critics believe?", ["The policies solve the main problem.", "Remote work should be banned.", "Unrealistic workloads are the real problem.", "Developers should commute again."], 2, "'treat the symptoms rather than the cause, which they see as unrealistic workloads'", "remote"),
];

export const PASSAGES: Passage[] = [
  {
    id: "standup",
    band: "low",
    title: "A message from your team lead",
    text: "Hi team, tomorrow's standup will start at 10:00 instead of 9:30 because the product manager has a doctor's appointment. Please update your tickets before the meeting. Ali is on holiday until Thursday, so Mert will review his pull requests. If you have any blockers, write them in the team channel today. Thanks, Elif",
  },
  {
    id: "lena",
    band: "low",
    title: "A new life in Amsterdam",
    text: "Lena moved from Berlin to Amsterdam last year to work as a backend developer. At first, she found the city expensive, and it took her three months to find a flat. Now she shares an apartment with two colleagues near the office, so she cycles to work every day. She says the hardest part was not the language, because most people speak English, but the rainy weather.",
  },
  {
    id: "postmortem",
    band: "high",
    title: "Incident postmortem",
    text: "Our postmortem concluded that the outage was not caused by the deployment itself, but by a configuration change that had been made two days earlier and had gone unnoticed. Because the change only affected traffic from one region, our monitoring dashboards, which aggregate data globally, failed to flag it. Going forward, every configuration change will require a second reviewer, and alerts will be set up per region rather than globally. While these measures add some overhead, the team agreed that the cost of another undetected incident would be far higher.",
  },
  {
    id: "remote",
    band: "high",
    title: "The hidden cost of remote work",
    text: "Remote work has given many developers more flexibility, yet it has also blurred the line between work and private life. A recent survey found that developers who work from home tend to put in longer hours, partly because they no longer have a commute that marks the end of the day. Some companies have responded by introducing 'no-meeting' afternoons or encouraging staff to log off at a fixed time. Critics argue, however, that such policies treat the symptoms rather than the cause, which they see as unrealistic workloads.",
  },
];

/** Konuşma bölümü: 3 soru, her biri ~1 dakika. */
export const SPEAKING_QUESTIONS = [
  {
    id: "s1",
    en: "Tell me about yourself: your background, your job and what you do on a normal working day.",
    tr: "Kendini anlat: geçmişin, işin ve normal bir iş gününde neler yaptığın.",
  },
  {
    id: "s2",
    en: "Describe a difficult technical problem you solved. What happened, and what did you do?",
    tr: "Çözdüğün zor bir teknik problemi anlat. Ne oldu, sen ne yaptın?",
  },
  {
    id: "s3",
    en: "Imagine a company in another country offers you a job. Would you accept it? Why or why not?",
    tr: "Başka bir ülkedeki bir şirket sana iş teklif etse kabul eder miydin? Neden?",
  },
];

/** Testte her seviyeden kaç gramer/kelime sorusu sorulacak (+ 2 okuma parçası × 3 soru = 30). */
export const PER_LEVEL: Record<BankLevel, number> = { A1: 4, A2: 5, B1: 5, B2: 5, C1: 5 };

/** Türkçe dışındaki arayüz dilleri için cevap açıklamaları (okuma soruları metinden alıntı, çeviri gerekmez). */
const EXPLANATIONS_EN: Record<string, string> = {
  "a1-1": "With 'she', the verb 'to be' is 'is'.",
  "a1-2": "In the present simple, the verb stays in its base form after 'I'.",
  "a1-3": "'two' needs a plural: computers.",
  "a1-4": "'like' is a main verb; with 'you' the question helper is 'Do'.",
  "a1-5": "Use 'on' for floors: on the second floor.",
  "a1-6": "A possessive adjective comes before the noun: my laptop.",
  "a1-7": "A singular countable noun mentioned for the first time: a meeting.",
  "a1-8": "With he/she/it, the present simple negative is 'doesn't'.",
  "a2-1": "'yesterday' is a finished past time: past simple (sent).",
  "a2-2": "Have + past participle: Have you ever worked...?",
  "a2-3": "'right now' is happening at the moment: present continuous.",
  "a2-4": "'time' is uncountable here: how much.",
  "a2-5": "Short adjectives compare with -er: easy → easier.",
  "a2-6": "'Not necessary' is don't have to. 'mustn't' means it is forbidden.",
  "a2-7": "For plans, use 'be going to + verb'.",
  "a2-8": "Use 'in' with years.",
  "b1-1": "'since' with a situation that continues until now: present perfect.",
  "b1-2": "First conditional: If + present, will + verb.",
  "b1-3": "After 'be used to' comes -ing ('to' is a preposition here).",
  "b1-4": "Indirect questions use statement word order: where the meeting room is.",
  "b1-5": "Passive voice: is used.",
  "b1-6": "'feedback' is uncountable; it takes no plural -s and no 'a'.",
  "b1-7": "After the verb 'suggest' comes -ing.",
  "b1-8": "Collocation: make a decision.",
  "b2-1": "Second conditional: If + past, would + verb.",
  "b2-2": "An action finished before another past moment: past perfect.",
  "b2-3": "A strong 'impossible' conclusion about the past: can't have + past participle.",
  "b2-4": "After 'I'd rather + another subject' comes the past simple.",
  "b2-5": "'despite' is followed by a noun or -ing, without 'of'.",
  "b2-6": "Relative pronoun for possession: whose team.",
  "b2-7": "'discuss' takes no preposition: discuss this issue.",
  "b2-8": "'due to' comes before a noun; 'because' needs a clause.",
  "c1-1": "Third conditional (inverted): would have + past participle.",
  "c1-2": "With 'Not only' at the start, use inversion: did we meet.",
  "c1-3": "Use 'far/much' to make a comparative stronger, not 'very'.",
  "c1-4": "After 'It's high time + subject' comes the past simple.",
  "c1-5": "'weigh up' = to consider the pros and cons.",
  "c1-6": "'manifest itself' = to show itself, to appear.",
  "c1-7": "'notwithstanding' (= despite) comes before a noun; although/even though need a clause, 'in spite' needs 'of'.",
  "c1-8": "Polite request pattern: I'd appreciate it if you could...",
  "r-postmortem-3": "'the cost of another undetected incident would be far higher' → the extra effort is worth it.",
};

/** Sorunun cevap açıklaması arayüz dilinde. */
export function bankExplanation(q: Pick<BankQuestion, "id" | "explanationTr">, locale: string): string {
  if (locale === "tr") return q.explanationTr;
  return EXPLANATIONS_EN[q.id] ?? q.explanationTr;
}
