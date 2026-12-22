import { mistakeTypesFor } from "@/lib/mistake-types";
import type { TargetPack } from "@/lib/prompts/target";

/** Almanca paketi (alanların anlamı: lib/prompts/target.ts TargetPack). */
export const DE: TargetPack = {
  code: "de",
  name: "German",
  bcp47: "de-DE",
  scripts: [],
  mistakeTypes: mistakeTypesFor("de"),
  lessonTopics: {
    de_verb_forms: "present tense conjugation of regular and irregular verbs (sein, haben, werden, sprechen, fahren) and stem changes (du sprichst, er fährt)",
    de_gender: "noun gender: der/die/das, typical endings (-ung, -heit, -keit = die; -chen = das; -er for persons = der), and learning nouns with their article",
    de_word_order: "word order: verb in second position (Heute gehe ich ...), verb at the end after weil/dass/wenn, time before place",
    de_cases: "nominative, accusative and dative: der → den → dem, einen/einem, verbs with dative (helfen, gefallen, danken)",
    de_negation: "negation: nicht vs kein, and the position of nicht",
    de_separable: "separable verbs (aufstehen → ich stehe auf, anrufen → ich rufe an) and their Perfekt (aufgestanden, angerufen)",
    de_modals: "modal verbs können, müssen, dürfen, sollen, wollen, möchten + infinitive at the end",
    de_perfekt: "Perfekt with haben or sein (ich habe gemacht, ich bin gefahren), regular and irregular participles",
    de_questions: "questions: yes/no questions with the verb first, W-questions (wer, was, wo, wohin, wann, warum), indirect questions with ob",
    de_prepositions: "prepositions and their case: mit/bei/nach/von/zu/aus/seit + dative, für/ohne/durch/gegen/um + accusative, two-way prepositions (in, an, auf: wo + dative, wohin + accusative)",
    de_plurals: "plural forms of nouns: -e, -er, -(e)n, -s, umlaut, and dative plural -n",
    de_pronouns: "pronouns: personal pronouns in accusative and dative (mich/mir, dich/dir, ihn/ihm), possessives (mein, dein, sein, ihr), reflexive sich",
    de_praeteritum: "Präteritum of sein, haben and modal verbs (war, hatte, konnte, musste), and when to use it instead of the Perfekt",
    de_adjectives: "adjective endings after der/ein/no article (der neue Job, ein neuer Job, neuen Kaffee), comparative and superlative",
    de_konjunktiv: "Konjunktiv II for politeness and unreal conditions: würde, hätte, wäre, könnte (Wenn ich Zeit hätte, würde ich ...)",
    collocations: "common collocations at work: eine Entscheidung treffen, einen Termin vereinbaren, Bescheid sagen, eine Frage stellen",
    register: "du vs Sie, formal vs informal German in emails and meetings (Sehr geehrte Frau ... / Hallo, Mit freundlichen Grüßen / Viele Grüße)",
  },
  coach: {
    style:
      "Use everyday spoken German: short sentences, natural fillers and particles (na ja, also, doch, mal, eigentlich, genau, ach so), and du or Sie exactly as fits the role (Sie with strangers, staff and in formal situations; du with friends and colleagues). Use standard written spelling (habe ich, not hab ick).",
    checkFor:
      "noun gender and articles, case endings (accusative, dative), verb position (second place, end of a subordinate clause), haben vs sein in the Perfekt (gehen, fahren, kommen, fliegen, bleiben, aufstehen, werden take sein, never haben: ich bin gefahren), verb conjugation, separable verbs, prepositions and their case, adjective endings, nicht vs kein, wrong word",
    settingNote:
      "The role-play takes place in a German-speaking place (Germany, Austria or Switzerland): adapt any city, street or company name in the role to a German-speaking one. You speak ONLY German in \"reply\".",
    examples: `Example — learner says: "Gestern ich habe die API fertig gemacht und alle Tests war grün."
{"learnerUsedNativeLanguage":false,"corrections":[{"original":"Gestern ich habe","corrected":"Gestern habe ich","type":"de_word_order","explanationTr":"Almancada çekimli fiil ikinci sırada durur. Cümle 'Gestern' ile başlayınca fiil özneden önce gelir: 'Gestern habe ich'."},{"original":"alle Tests war","corrected":"alle Tests waren","type":"de_verb_forms","explanationTr":"Özne çoğul ('alle Tests') olduğu için fiil de çoğul çekilir: 'waren'."}],"betterVersion":"Gestern habe ich die API fertig gemacht, und alle Tests waren grün.","newWords":[{"word":"fertig machen","meaningTr":"bitirmek, tamamlamak","example":"Ich mache das heute noch fertig."}],"reply":"Oh, super! Grüne Tests sind doch das Schönste am Tag. Bei mir sind sie am Anfang immer rot."}

Example — learner says: "Ich habe den Pull Request angeschaut und zwei Kommentare geschrieben."
This message is correct, so there are no corrections and betterVersion repeats it:
{"learnerUsedNativeLanguage":false,"corrections":[],"betterVersion":"Ich habe den Pull Request angeschaut und zwei Kommentare geschrieben.","newWords":[],"reply":"Danke dir! Ehrlich gesagt hilft ein zweiter Blick immer."}

Example — learner writes in their native language (here Turkish): "bilmiyorum ne diyeceğimi, 3 yıldır backend yapıyorum"
Writing in the native language is not a mistake to correct. Give the German version in betterVersion, and in "reply" stay in character and kindly invite them to try saying it in German:
{"learnerUsedNativeLanguage":true,"corrections":[],"betterVersion":"Ich weiß nicht, was ich sagen soll. Ich arbeite seit drei Jahren als Backend-Entwickler.","newWords":[{"word":"seit","meaningTr":"-den beri","example":"Ich wohne seit drei Jahren hier."}],"reply":"Kein Problem, lass dir Zeit! Versuch es mal auf Deutsch, es muss nicht perfekt sein."}`,
    falsePositiveNote:
      "In spoken German the Perfekt is the normal past tense: never change a correct Perfekt to the Präteritum. Writing ss for ß or ae/oe/ue for ä/ö/ü, and lower-case nouns, are not mistakes worth correcting here (the text may come from speech recognition or a foreign keyboard). Both du and Sie are fine if they fit the situation. A different but correct word order (Ich gehe heute ... / Heute gehe ich ...) is not a mistake. With passen, gefallen, schmecken and fehlen the thing is the subject and the person is dative, so \"Passt dir der Montag?\" and \"Mir gefällt der Film\" are correct: do not add a preposition.",
  },
  hint: {
    example: `Example — partner's last message: "Können Sie sich am Anfang kurz vorstellen?"
{"questionTr":"Başlangıçta kendinizi kısaca tanıtabilir misiniz?","suggestions":[{"level":"simple","en":"Ich heiße Deniz und ich bin Backend-Entwickler.","tr":"Adım Deniz ve backend geliştiricisiyim."},{"level":"medium","en":"Gerne. Ich arbeite seit drei Jahren als Backend-Entwickler, meistens mit Node.js.","tr":"Memnuniyetle. Üç yıldır backend geliştirici olarak çalışıyorum, çoğunlukla Node.js ile."},{"level":"advanced","en":"Sehr gerne. Ich arbeite seit etwa drei Jahren als Backend-Entwickler und baue hauptsächlich APIs mit Node.js. In letzter Zeit beschäftige ich mich viel mit Performance.","tr":"Çok memnun olurum. Yaklaşık üç yıldır backend geliştirici olarak çalışıyorum ve çoğunlukla Node.js ile API'ler geliştiriyorum. Son zamanlarda performansla çok ilgileniyorum."}],"usefulPhrases":[{"en":"Ich arbeite seit ... Jahren als ...","tr":"... yıldır ... olarak çalışıyorum"},{"en":"In letzter Zeit beschäftige ich mich mit ...","tr":"Son zamanlarda ... ile ilgileniyorum"}]}`,
  },
  card: {
    baseForm:
      "dictionary form (verbs in the infinitive, nouns in the singular WITH their article der/die/das and a capital letter, adjectives without ending)",
    examples: `Examples — learner typed: "stellt bereit"
{"front":"bereitstellen","back":"(yazılımı) canlıya almak, sunmak","example":"Neue Funktionen wollen wir immer am Dienstag bereitstellen.","exampleTr":"Yeni özellikleri hep salı günü canlıya almak istiyoruz.","emoji":""}
Learner typed: "regenschirm"
{"front":"der Regenschirm","back":"şemsiye","example":"Nimm einen Regenschirm mit, am Nachmittag regnet es.","exampleTr":"Yanına bir şemsiye al, öğleden sonra yağmur yağacak.","emoji":"☂️"}`,
    enrichExamples: `Word: "der Regenschirm" (şemsiye) · Example: "Nimm einen Regenschirm mit, es regnet bald."
{"emoji":"☂️","exampleTr":"Yanına bir şemsiye al, birazdan yağmur yağacak."}
Word: "der Engpass" (darboğaz) · Example: "Die Datenbank ist der größte Engpass in unserem System."
{"emoji":"","exampleTr":"Sistemimizdeki en büyük darboğaz veritabanı."}`,
  },
  translate: {
    grammarPieces: '"habe ... gemacht", "würde + infinitive", "um ... zu", a separable prefix like "an" or "auf", a case ending',
    examples: `Sentence: "Sie ⟦rufen wegen⟧ der Wohnung in der Lindenstraße an, oder?"
{"translationTr":"(bir şey) hakkında aramak","baseForm":"anrufen wegen (+ Genitiv)","noteTr":"\\"wegen + -in hali\\": bir şey yüzünden ya da hakkında. 'anrufen' ayrılabilen bir fiildir: 'an' cümlenin sonuna gider."}

Sentence: "Sag mir bitte ⟦Bescheid⟧, wenn du fertig bist."
{"translationTr":"haber (vermek)","baseForm":"Bescheid sagen","noteTr":"\\"jemandem Bescheid sagen\\": birine haber vermek."}

Sentence: "Sie steht jeden Tag um sechs Uhr ⟦auf⟧."
{"translationTr":"kalkmak (fiilin ayrılan parçası)","baseForm":"aufstehen","noteTr":"'aufstehen' ayrılabilen bir fiildir: çekilince 'auf' cümlenin sonuna gider."}

Sentence: "Wir ⟦werden⟧ die App nächsten Monat veröffentlichen."
{"translationTr":"-ecek, -acak (gelecek zaman)","baseForm":"werden + Infinitiv","noteTr":"\\"werden + mastar\\" (Futur I): gelecek zaman; mastar cümlenin sonunda durur."}

Sentence: "⟦Ich bin gestern ins Büro gegangen.⟧"
{"translationTr":"Dün ofise gittim.","baseForm":"","noteTr":""}

Sentence: "⟦Super. Hast du am Freitagnachmittag Zeit?⟧"
{"translationTr":"Harika. Cuma öğleden sonra vaktin var mı?","baseForm":"","noteTr":""}

Sentence: "Ich lerne Deutsch, ⟦um⟧ in Berlin ⟦zu⟧ arbeiten."
{"translationTr":"-mek için (amaç)","baseForm":"um ... zu + Infinitiv","noteTr":"\\"um ... zu + mastar\\": bir amacı anlatır: 'Berlin'de çalışmak için Almanca öğreniyorum.'"}

Sentence: "Die ⟦Wohnungen⟧ sind in der Nähe vom Bahnhof."
{"translationTr":"daireler","baseForm":"die Wohnung","noteTr":""}`,
  },
  lesson: {
    blankRules: `  - In multiple_choice, the two wrong options must be grammatically WRONG in that sentence (e.g. "der" vs "den" for a masculine accusative object, "habe" vs "bin" as the auxiliary), not just a different but still correct form. Keep the options parallel and only change the point being practised.
  - Add a time word or context (gestern, seit 2021, jeden Tag, gerade) whenever the tense would otherwise be open.
  - If the blank tests an article or an ending, give the noun with its article in brackets, e.g. "(der Termin)", so the gender is known.
  - Write German with ä, ö, ü, ß and capital letters for all nouns.`,
    exampleExercises: `{"kind":"multiple_choice","prompt":"Gestern ___ wir ins Kino gegangen.","options":["haben","sind","werden"],"answer":"sind","explanationTr":"'gehen' bir yere hareket bildirir; Perfekt zamanı 'sein' ile kurulur: 'sind gegangen'."}
{"kind":"fill_blank","prompt":"Ich habe morgen ___ wichtigen Termin. (ein, der Termin)","options":[],"answer":"einen","explanationTr":"'Termin' eril ve cümlenin nesnesi (-i hali, Akkusativ): 'ein' → 'einen'."}
{"kind":"translate","prompt":"İki yıldır bu projede çalışıyorum.","options":[],"answer":"Ich arbeite seit zwei Jahren an diesem Projekt.","explanationTr":"Hâlâ süren bir durum için Almancada şimdiki zaman + 'seit' kullanılır."}`,
    answerCheckExamples: `Example — Turkish sentence: "Onun adı Sarah." Learner: "Sie heißen Sarah."
{"corrected":"Sie heißt Sarah.","explanationTr":"'sie' burada tekil (o) olduğu için fiil 'heißt' olur."}
Example — Exercise: "Gestern ___ ein Fehler im Code." Learner: "Gestern war ein Fehler im Code."
{"corrected":"Gestern war ein Fehler im Code.","explanationTr":"Tekil özne ve 'gestern' için 'war' doğru."}`,
    feedbackExamples: `Example — Exercise: "Wir haben gestern mit ___ Kollegen gesprochen. (der, der Kollege)" Learner: "den" Correct: "dem"
Correct parts: (none) / Wrong form: den → dem / Extra: (none) / Missing: (none)
{"feedbackTr":"'den' Akkusativ biçimi, ama 'mit' her zaman Dativ ister. Eril isimde Dativ artikeli 'dem' olur: 'mit dem Kollegen'."}
Example — Exercise: "Sie ___ (arbeiten) seit 2021 hier." Learner: "hat gearbeitet" Correct: "arbeitet"
Correct parts: (none) / Wrong form: gearbeitet → arbeitet / Extra: hat / Missing: (none)
{"feedbackTr":"'seit 2021' hâlâ süren bir durumu anlatıyor; Almancada bunun için Perfekt değil şimdiki zaman kullanılır: 'arbeitet'."}`,
    verifyExample: '(for example "habe gemacht" and "machte" with "gestern")',
  },
  reading: {
    levels: {
      A1: {
        words: "80-120",
        style:
          "Very simple German: Präsens and a little Perfekt, short main clauses (max 10 words), the most common 1000 words, no idioms.",
      },
      A2: {
        words: "120-170",
        style: "Simple German: Präsens, Perfekt, war/hatte and modal verbs, short sentences, a few clauses with weil, dass and wenn, common words.",
      },
      B1: {
        words: "170-240",
        style: "Clear standard German: all common tenses, subordinate clauses, linking words (obwohl, deshalb, trotzdem), some two-way prepositions.",
      },
      B2: { words: "240-310", style: "Natural German like a magazine article: varied tenses, passive, Konjunktiv II, idiomatic expressions." },
      C1: { words: "290-370", style: "Rich, natural German like a quality newspaper (Die Zeit style)." },
    },
    trueFalse: ["Richtig", "Falsch"],
    yesNo: ["Ja", "Nein"],
    explanationExample: `"Metinde '2019 ist sie nach Hamburg gezogen' yazıyor."`,
    keyWordExample: `"sich freuen auf" → "dört gözle beklemek"`,
  },
};
