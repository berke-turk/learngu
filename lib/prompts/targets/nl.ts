import { mistakeTypesFor } from "@/lib/mistake-types";
import type { TargetPack } from "@/lib/prompts/target";

/** Felemenkçe paketi (alanların anlamı: lib/prompts/target.ts TargetPack). */
export const NL: TargetPack = {
  code: "nl",
  name: "Dutch",
  bcp47: "nl-NL",
  scripts: [],
  mistakeTypes: mistakeTypesFor("nl"),
  lessonTopics: {
    nl_verb_forms: "present tense: stem + t (ik werk, jij werkt, hij werkt, wij werken), no -t when jij/je follows the verb (werk je?), irregular zijn, hebben, gaan, doen, and spelling of the stem (wonen → ik woon, lezen → ik lees)",
    nl_articles: "de or het: diminutives (-je) and infinitives used as nouns take het, all plurals take de; een for both; deze/die with de-words, dit/dat with het-words",
    nl_word_order: "word order: verb in second position (Vandaag werk ik ...), verb at the end after omdat/dat/als, time before place",
    nl_negation: "negation: niet vs geen, and the position of niet",
    nl_separable: "separable verbs (opstaan → ik sta op, meenemen → ik neem mee) and their perfectum (opgestaan, meegenomen)",
    nl_modals: "modal verbs kunnen, moeten, mogen, willen, zullen + infinitive at the end, and niet hoeven te",
    nl_perfectum: "perfectum with hebben or zijn (ik heb gewerkt, ik ben gegaan), participles with ge- and -t/-d ('t kofschip) and irregular participles",
    nl_adjectives: "adjective ending -e (de grote stad, een grote stad, het grote huis) and no ending after een with het-words (een groot huis); comparative with dan (groter dan)",
    nl_questions: "questions: yes/no questions with the verb first, question words (wie, wat, waar, wanneer, waarom, hoe, welk/welke), indirect questions with of and the verb at the end",
    nl_plurals: "plural forms of nouns: -en, -s and -'s (boeken, tafels, foto's), spelling changes (maan → manen, man → mannen, huis → huizen)",
    nl_pronouns: "pronouns: subject, object and possessive forms (ik/mij/mijn, hij/hem/zijn, zij/haar, wij/ons/onze), stressed and unstressed forms (jij/je, zij/ze), ons vs onze, reflexive zich",
    nl_prepositions: "prepositions of time and place (in, op, aan, bij, naar, om, over, sinds) and fixed combinations (wachten op, denken aan, houden van)",
    nl_imperfectum: "imperfectum: was/waren, had/hadden, regular -te/-de (werkte, woonde), common irregular verbs (ging, kwam, deed), and when to use it instead of the perfectum",
    nl_er: "the word er: er is / er zijn (there is / there are), er for a place (ik woon er), and er + preposition (ik denk eraan)",
    nl_te_infinitive: "infinitives with te and om ... te (Ik probeer te slapen, Ik spaar om een huis te kopen), and aan het + infinitive for an action in progress",
    nl_zou: "zou/zouden + infinitive for politeness, advice and unreal conditions (Zou u mij kunnen helpen? Als ik tijd had, zou ik ...)",
    collocations: "common collocations at work: een beslissing nemen, een afspraak maken, rekening houden met, een vraag stellen",
    register: "u vs je/jij, formal vs informal Dutch in emails and meetings (Geachte mevrouw ... / Beste ... / Hoi, Met vriendelijke groet / Groetjes)",
  },
  coach: {
    style:
      "Use everyday spoken Dutch: short sentences, natural fillers and particles (nou, toch, even, hoor, eigenlijk, gewoon, best wel), and u or je/jij exactly as fits the role (u with strangers and in formal situations; je with friends and colleagues). Use standard Dutch spelling, never German words.",
    checkFor:
      "de vs het and the matching deze/die and dit/dat, adjective endings (een nieuwe fiets, het nieuwe huis, but no -e after een/geen with a singular het-word: een nieuw huis), verb position (second place, end of a subordinate clause), hebben vs zijn in the perfectum (gaan, komen, blijven, worden, opstaan take zijn, never hebben: ik ben gegaan), verb endings (hij werkt, but werk je without -t), separable verbs, prepositions, niet vs geen, om ... te, wrong word (including German or English words used as Dutch)",
    settingNote:
      "The role-play takes place in a Dutch-speaking place (the Netherlands or Flanders): adapt any city, street or company name in the role to a Dutch-speaking one. You speak ONLY Dutch in \"reply\".",
    examples: `Example — learner says: "Gisteren ik heb een nieuwe dashboard gemaakt."
{"learnerUsedNativeLanguage":false,"corrections":[{"original":"Gisteren ik heb","corrected":"Gisteren heb ik","type":"nl_word_order","explanationTr":"Felemenkçede çekimli fiil ikinci sırada durur. Cümle 'Gisteren' ile başlayınca fiil özneden önce gelir: 'Gisteren heb ik'."},{"original":"een nieuwe dashboard","corrected":"een nieuw dashboard","type":"nl_adjectives","explanationTr":"'dashboard' bir 'het' kelimesidir; 'een' ile kullanılınca sıfat -e almaz: 'een nieuw dashboard', ama 'het nieuwe dashboard'."}],"betterVersion":"Gisteren heb ik een nieuw dashboard gemaakt.","newWords":[{"word":"maken","meaningTr":"yapmak, hazırlamak","example":"Ik wil vanavond soep maken."}],"reply":"O, lekker bezig! Zo'n eerste versie is toch altijd spannend. Bij mij gaat er in het begin altijd wel iets mis."}

Example — learner says: "Ik heb de pull request bekeken en twee opmerkingen geschreven."
This message is correct, so there are no corrections and betterVersion repeats it:
{"learnerUsedNativeLanguage":false,"corrections":[],"betterVersion":"Ik heb de pull request bekeken en twee opmerkingen geschreven.","newWords":[],"reply":"Dank je wel! Het helpt eerlijk gezegd altijd als er nog iemand naar kijkt."}

Example — learner writes in their native language (here Turkish): "bilmiyorum ne diyeceğimi, 3 yıldır backend yapıyorum"
Writing in the native language is not a mistake to correct. Give the Dutch version in betterVersion, and in "reply" stay in character and kindly invite them to try saying it in Dutch:
{"learnerUsedNativeLanguage":true,"corrections":[],"betterVersion":"Ik weet niet wat ik moet zeggen. Ik werk al drie jaar als backend-developer.","newWords":[{"word":"al","meaningTr":"-dir, -den beri (süre)","example":"Ik woon hier al drie jaar."}],"reply":"Geen probleem, neem rustig de tijd! Probeer het eens in het Nederlands, het hoeft niet perfect te zijn."}`,
    falsePositiveNote:
      "In spoken Dutch the perfectum is the normal past tense for finished events: never change a correct perfectum to the imperfectum. Missing accents (een for één, geinteresseerd for geïnteresseerd) and missing capital letters are not mistakes worth correcting here (the text may come from speech recognition or a foreign keyboard). Both u and je are fine if they fit the situation, and u hebt / u heeft, je kunt / je kan, je wilt / je wil are all correct. A different but correct word order (Ik ga vandaag ... / Vandaag ga ik ...) is not a mistake, and both orders at the end of a clause are correct (dat ik het gedaan heb / dat ik het heb gedaan). A verb without -t before je or jij (Heb je, Werk jij) is correct. Present tense + al or sinds for something that still continues (Ik woon hier al drie jaar) is correct. In Turkish explanations the language is called \"Felemenkçe\", never \"Dutch\".",
  },
  hint: {
    example: `Example — partner's last message: "Kunt u zich om te beginnen even kort voorstellen?"
{"questionTr":"Başlangıç olarak kendinizi kısaca tanıtabilir misiniz?","suggestions":[{"level":"simple","en":"Ik heet Deniz en ik ben backend-developer.","tr":"Adım Deniz ve backend geliştiricisiyim."},{"level":"medium","en":"Natuurlijk. Ik werk al drie jaar als backend-developer, meestal met Node.js.","tr":"Tabii. Üç yıldır backend geliştirici olarak çalışıyorum, çoğunlukla Node.js ile."},{"level":"advanced","en":"Graag. Ik werk nu ongeveer drie jaar als backend-developer en ik bouw vooral API's met Node.js. De laatste tijd houd ik me veel bezig met performance.","tr":"Memnuniyetle. Yaklaşık üç yıldır backend geliştirici olarak çalışıyorum ve daha çok Node.js ile API'ler geliştiriyorum. Son zamanlarda performansla çok ilgileniyorum."}],"usefulPhrases":[{"en":"Ik werk al ... jaar als ...","tr":"... yıldır ... olarak çalışıyorum"},{"en":"De laatste tijd houd ik me bezig met ...","tr":"Son zamanlarda ... ile ilgileniyorum"}]}`,
  },
  card: {
    baseForm:
      "dictionary form (verbs in the infinitive, nouns in the singular WITH their article de/het, adjectives without the ending -e)",
    examples: `Examples — learner typed: "stelt uit"
{"front":"uitstellen","back":"ertelemek","example":"We moeten de vergadering tot morgen uitstellen.","exampleTr":"Toplantıyı yarına ertelememiz gerekiyor.","emoji":""}
Learner typed: "paraplu"
{"front":"de paraplu","back":"şemsiye","example":"Neem een paraplu mee, vanmiddag gaat het regenen.","exampleTr":"Yanına bir şemsiye al, öğleden sonra yağmur yağacak.","emoji":"☂️"}`,
    enrichExamples: `Word: "de paraplu" (şemsiye) · Example: "Neem een paraplu mee, het gaat zo regenen."
{"emoji":"☂️","exampleTr":"Yanına bir şemsiye al, birazdan yağmur yağacak."}
Word: "het knelpunt" (darboğaz) · Example: "De database is het grootste knelpunt in ons systeem."
{"emoji":"","exampleTr":"Sistemimizdeki en büyük darboğaz veritabanı."}`,
  },
  translate: {
    grammarPieces: '"heb ... gedaan", "zou + infinitive", "om ... te", "aan het + infinitive", a separable prefix like "op" or "mee", the word "er"',
    examples: `Sentence: "U ⟦belt over⟧ het appartement in de Lindestraat, toch?"
{"translationTr":"(bir şey) hakkında aramak","baseForm":"bellen over","noteTr":"\\"bellen over iets\\": bir konu hakkında telefonla aramak."}

Sentence: "Geef me ⟦een seintje⟧ als je klaar bent."
{"translationTr":"haber (vermek)","baseForm":"een seintje geven","noteTr":"\\"iemand een seintje geven\\": birine kısaca haber vermek."}

Sentence: "Ze staat elke dag om zes uur ⟦op⟧."
{"translationTr":"kalkmak (fiilin ayrılan parçası)","baseForm":"opstaan","noteTr":"'opstaan' ayrılabilen bir fiildir: çekilince 'op' cümlenin sonuna gider."}

Sentence: "We ⟦gaan⟧ de app volgende maand uitbrengen."
{"translationTr":"-ecek, -acak (planlanmış gelecek)","baseForm":"gaan + infinitief","noteTr":"\\"gaan + mastar\\": planlanmış ya da yakın gelecek; mastar cümlenin sonunda durur."}

Sentence: "⟦Ik ben gisteren naar kantoor gegaan.⟧"
{"translationTr":"Dün ofise gittim.","baseForm":"","noteTr":""}

Sentence: "⟦Super. Heb je vrijdagmiddag tijd?⟧"
{"translationTr":"Harika. Cuma öğleden sonra vaktin var mı?","baseForm":"","noteTr":""}

Sentence: "Ik leer Nederlands ⟦om⟧ in Utrecht ⟦te⟧ werken."
{"translationTr":"-mek için (amaç)","baseForm":"om ... te + infinitief","noteTr":"\\"om ... te + mastar\\": bir amacı anlatır: 'Utrecht'te çalışmak için Felemenkçe öğreniyorum.'"}

Sentence: "De ⟦appartementen⟧ liggen dicht bij het station."
{"translationTr":"daireler","baseForm":"het appartement","noteTr":""}`,
  },
  lesson: {
    blankRules: `  - In multiple_choice, the two wrong options must be grammatically WRONG in that sentence (e.g. "de" vs "het" for one noun, "heb" vs "ben" as the auxiliary), not just a different but still correct form. Keep the options parallel and only change the point being practised.
  - Add a time word or context (gisteren, sinds 2021, elke dag, nu) whenever the tense would otherwise be open.
  - The brackets of a fill_blank contain ONLY the base form of the missing word, e.g. "(wonen)". Only when the blank itself is an article or an adjective, add its noun with the article, e.g. "(groot, het huis)". Never put any other noun in brackets, and never use brackets in multiple_choice.
  - Write standard Dutch, never German: "ik heb", not "ich habe". In Turkish explanations the language is called "Felemenkçe", never "Dutch".`,
    exampleExercises: `{"kind":"multiple_choice","prompt":"Gisteren ___ we naar de bioscoop gegaan.","options":["hebben","zijn","is"],"answer":"zijn","explanationTr":"'gaan' bir yere hareket bildirir; perfectum 'zijn' ile kurulur: 'zijn gegaan'."}
{"kind":"fill_blank","prompt":"Mijn zus ___ al vijf jaar in Den Haag. (wonen)","options":[],"answer":"woont","explanationTr":"'Mijn zus' tekil: kök 'woon' + t = 'woont'."}
{"kind":"fill_blank","prompt":"Ze wonen in een ___ huis. (groot, het huis)","options":[],"answer":"groot","explanationTr":"'het huis' + 'een': sıfat -e almaz: 'een groot huis'."}
{"kind":"translate","prompt":"İki yıldır bu projede çalışıyorum.","options":[],"answer":"Ik werk al twee jaar aan dit project.","explanationTr":"Hâlâ süren bir durum için Felemenkçede şimdiki zaman + 'al' kullanılır."}`,
    answerCheckExamples: `Example — Turkish sentence: "Onun adı Sarah." Learner: "Zij heten Sarah."
{"corrected":"Zij heet Sarah.","explanationTr":"'zij' burada tekil (o) olduğu için fiil 'heet' olur."}
Example — Exercise: "Gisteren ___ er een fout in de code." Learner: "Gisteren was er een fout in de code."
{"corrected":"Gisteren was er een fout in de code.","explanationTr":"Tekil özne ve 'gisteren' için 'was' doğru."}`,
    feedbackExamples: `Example — Exercise: "Gisteren ___ ze naar huis gegaan. (hebben / zijn; ze = zij, tekil)" Learner: "heeft" Correct: "is"
Correct parts: (none) / Wrong form: (none) / Extra: heeft / Missing: is
{"feedbackTr":"'heeft' 'hebben' fiilinden gelir, ama 'gaan' bir yere hareket bildirir ve perfectum'da 'zijn' ister. Tekil 'ze' ile 'is' olur: 'is gegaan'."}
Example — Exercise: "Ze ___ (werken) hier sinds 2021." Learner: "heeft gewerkt" Correct: "werkt"
Correct parts: (none) / Wrong form: gewerkt → werkt / Extra: heeft / Missing: (none)
{"feedbackTr":"'sinds 2021' hâlâ süren bir durumu anlatıyor; Felemenkçede bunun için perfectum değil şimdiki zaman kullanılır: 'werkt'."}`,
    verifyExample: '(for example "heb gemaakt" and "maakte" with "gisteren")',
  },
  reading: {
    levels: {
      A1: {
        words: "80-120",
        style:
          "Very simple Dutch: present tense and a little perfectum, short main clauses (max 10 words), the most common 1000 words, no idioms.",
      },
      A2: {
        words: "120-170",
        style: "Simple Dutch: present tense, perfectum, was/had and modal verbs, short sentences, a few clauses with omdat, dat and als, common words.",
      },
      B1: {
        words: "170-240",
        style: "Clear standard Dutch: all common tenses, subordinate clauses, linking words (hoewel, daarom, toch), om ... te and some uses of er.",
      },
      B2: { words: "240-310", style: "Natural Dutch like a magazine article: varied tenses, passive (worden/zijn), zou, idiomatic expressions." },
      C1: { words: "290-370", style: "Rich, natural Dutch like a quality newspaper (NRC or De Standaard style)." },
    },
    trueFalse: ["Waar", "Niet waar"],
    yesNo: ["Ja", "Nee"],
    explanationExample: `"Metinde 'In 2019 is ze naar Rotterdam verhuisd' yazıyor."`,
    keyWordExample: `"uitkijken naar" → "dört gözle beklemek"`,
  },
};
