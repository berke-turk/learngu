import type { BankLesson } from "@/lib/lesson-bank";

const t = (tr: string, en: string) => ({ tr, en });

/** Felemenkçe temel dersler (A1–A2). Konu adları: lib/mistake-types.ts */
export const NL_LESSONS: Partial<Record<string, BankLesson>> = {
  nl_verb_forms: {
    title: t("Şimdiki zaman: fiil çekimi", "Present tense: verb endings"),
    explanation: t(
      "Mastardan '-en' ekini atınca fiilin kökü kalır (werken → werk). Sonra kişi eki gelir:\n- ik werk\n- jij/je werkt, u werkt, hij/zij/het werkt\n- wij, jullie, zij werken\nÖnemli: 'jij' ya da 'je' fiilden sonra gelirse -t düşer: Werk je morgen?\nUzun ünlü kökte iki harfle yazılır: wonen → ik woon, hij woont; lezen → ik lees, hij leest.\n'zijn' ve 'hebben' düzensizdir: ik ben, jij bent, hij is, wij zijn; ik heb, jij hebt, hij heeft, wij hebben.\nTürkçede kişi eki yeterlidir ama Felemenkçede özne (ik, jij ...) hep söylenir.",
      "Take '-en' away from the infinitive to get the stem (werken → werk). Then add the ending:\n- ik werk\n- jij/je werkt, u werkt, hij/zij/het werkt\n- wij, jullie, zij werken\nImportant: when 'jij' or 'je' comes after the verb, the -t disappears: Werk je morgen?\nA long vowel is written with two letters in the stem: wonen → ik woon, hij woont; lezen → ik lees, hij leest.\n'zijn' and 'hebben' are irregular: ik ben, jij bent, hij is, wij zijn; ik heb, jij hebt, hij heeft, wij hebben.",
    ),
    examples: [
      ["Ik woon in Rotterdam.", "Rotterdam'da oturuyorum.", "I live in Rotterdam."],
      ["Je spreekt goed Nederlands.", "İyi Felemenkçe konuşuyorsun.", "You speak good Dutch."],
      ["Hij werkt bij een bank.", "O bir bankada çalışıyor.", "He works at a bank."],
      ["Wij hebben vandaag vrij.", "Bugün izinliyiz.", "We have the day off today."],
      ["Werk je morgen ook?", "Yarın da çalışıyor musun?", "Are you working tomorrow too?"],
    ],
    choice: [
      ["Mijn zus ___ in Den Haag.", ["werkt", "werk", "werken"], t("'Mijn zus' = zij (tekil), ek '-t': werkt.", "'Mijn zus' = she, ending '-t': werkt.")],
      ["Wij ___ uit Turkije.", ["komen", "komt", "kom"], t("'wij' ile fiil mastarla aynıdır: komen.", "With 'wij' the verb looks like the infinitive: komen.")],
      ["___ jij moe?", ["Ben", "Bent", "Is"], t("'jij' fiilden sonra gelince -t düşer: ben jij.", "When 'jij' comes after the verb, the -t disappears: ben jij.")],
      ["Hij ___ elke dag de krant.", ["leest", "lees", "lezen"], t("'hij' ile kök + t: leest.", "With 'hij': stem + t, leest.")],
    ],
    blank: [
      ["Ik ___ een hond. (hebben)", "heb", t("'hebben' fiili 'ik' ile 'heb' olur.", "'hebben' with 'ik' is 'heb'.")],
      ["Wat ___ je dit weekend? (doen)", "doe", t("'je' fiilden sonra geldiği için -t yok: doe je.", "'je' comes after the verb, so there is no -t: doe je.")],
      ["Mijn broer ___ drie talen. (spreken)", "spreekt", t("Kök 'spreek' (uzun e iki harfle), 'hij' ile + t.", "The stem is 'spreek' (long e, two letters), + t with 'hij'.")],
      ["De kinderen ___ in de tuin. (spelen)", "spelen", t("Çoğul özne: fiil mastarla aynı.", "Plural subject: the verb looks like the infinitive.")],
    ],
    translate: [
      [t("Felemenkçe öğreniyorum.", "I am learning Dutch."), "Ik leer Nederlands.", t("'ik' ile yalnızca kök: leer.", "With 'ik' only the stem: leer.")],
      [t("O (kadın) Utrecht'te oturuyor.", "She lives in Utrecht."), "Zij woont in Utrecht.", t("Tekil 'zij' ile kök + t: woont.", "Singular 'zij' takes stem + t: woont.")],
    ],
  },
  nl_articles: {
    title: t("De mi, het mi? İsimlerin artikeli", "De or het? The articles"),
    explanation: t(
      "Felemenkçede iki belirli artikel vardır: de ve het. İsimlerin çoğu 'de' alır; en iyi yol, her ismi artikeliyle birlikte öğrenmektir.\nİpuçları:\n- het: -je ile biten küçültmeler (het meisje, het kopje), isim olarak kullanılan mastarlar (het eten), dil adları (het Nederlands)\n- de: bütün çoğullar (de huizen), kişi ve meslek bildiren isimlerin çoğu (de leraar), -heid ile bitenler (de vrijheid)\n'een' ikisinde de aynıdır: een man, een huis.\n'bu' ve 'şu' da artikele göre değişir:\n- de → deze / die: deze stoel, die stoel\n- het → dit / dat: dit boek, dat boek",
      "Dutch has two definite articles: de and het. Most nouns take 'de'; the best way is to learn each noun together with its article.\nSome help:\n- het: diminutives in -je (het meisje, het kopje), infinitives used as nouns (het eten), names of languages (het Nederlands)\n- de: all plurals (de huizen), most nouns for people and jobs (de leraar), nouns in -heid (de vrijheid)\n'een' is the same for both: een man, een huis.\n'this' and 'that' also depend on the article:\n- de → deze / die: deze stoel, die stoel\n- het → dit / dat: dit boek, dat boek",
    ),
    examples: [
      ["De tuin is groot.", "Bahçe büyük.", "The garden is big."],
      ["Het meisje speelt voetbal.", "Kız futbol oynuyor.", "The girl plays football."],
      ["De leraar komt uit Gent.", "Öğretmen Gentli.", "The teacher is from Ghent."],
      ["Dit boek is spannend.", "Bu kitap sürükleyici.", "This book is exciting."],
      ["De kinderen zijn op school.", "Çocuklar okulda.", "The children are at school."],
    ],
    choice: [
      ["___ kopje staat op tafel.", ["Het", "De", "Deze"], t("-je ile biten küçültmeler hep 'het' alır: het kopje.", "Diminutives in -je always take 'het': het kopje.")],
      ["___ boeken zijn nieuw.", ["De", "Het", "Dit"], t("Çoğul isimler her zaman 'de' alır: de boeken.", "Plural nouns always take 'de': de boeken.")],
      ["Ken je ___ man? (de man)", ["die", "dat", "het"], t("'de man' olduğu için: die man.", "It is 'de man', so: die man.")],
      ["___ vrijheid is belangrijk.", ["De", "Het", "Dit"], t("-heid ile biten isimler 'de' alır: de vrijheid.", "Nouns in -heid take 'de': de vrijheid.")],
    ],
    blank: [
      ["___ brood is vers. (de / het)", "Het", t("'brood' bir het kelimesidir: het brood.", "'brood' is a het-word: het brood.")],
      ["___ auto staat buiten. (de / het)", "De", t("'auto' bir de kelimesidir: de auto.", "'auto' is a de-word: de auto.")],
      ["Ik vind ___ huis mooi. (deze / dit; het huis)", "dit", t("'het huis' olduğu için: dit huis.", "It is 'het huis', so: dit huis.")],
      ["___ stoel is kapot. (deze / dit; de stoel)", "Deze", t("'de stoel' olduğu için: deze stoel.", "It is 'de stoel', so: deze stoel.")],
    ],
    translate: [
      [t("Kapı açık.", "The door is open."), "De deur is open.", t("'deur' bir de kelimesidir: de deur.", "'deur' is a de-word: de deur.")],
      [t("Bu ev büyük.", "This house is big."), "Dit huis is groot.", t("'het huis' → 'dit huis'.", "'het huis' → 'dit huis'.")],
    ],
  },
  nl_word_order: {
    title: t("Kelime sırası: fiil hep ikinci sırada", "Word order: the verb comes second"),
    explanation: t(
      "Düz cümlede çekimli fiil her zaman ikinci sıradadır. Cümle özneyle başlamak zorunda değildir; başka bir şeyle başlarsa özne fiilin arkasına geçer:\n- Ik werk vandaag thuis.\n- Vandaag werk ik thuis.\n'omdat', 'dat', 'als' gibi bağlaçlardan sonra ise fiil cümlenin sonuna gider:\n- Ik blijf thuis omdat ik ziek ben.\n'en', 'maar', 'want' ve 'of' (veya) sırayı değiştirmez: Ik blijf thuis, want ik ben ziek.\nZaman, yerden önce gelir: Ik ga morgen naar Utrecht.\nEn sık hata: 'Vandaag ik werk'. Doğrusu: 'Vandaag werk ik'.",
      "In a statement the conjugated verb is always in second place. The sentence does not have to start with the subject; if something else comes first, the subject moves behind the verb:\n- Ik werk vandaag thuis.\n- Vandaag werk ik thuis.\nAfter 'omdat', 'dat' and 'als' the verb goes to the end:\n- Ik blijf thuis omdat ik ziek ben.\n'en', 'maar', 'want' and 'of' (or) do not change the order: Ik blijf thuis, want ik ben ziek.\nTime comes before place: Ik ga morgen naar Utrecht.\nThe most common mistake is 'Vandaag ik werk'. Correct: 'Vandaag werk ik'.",
    ),
    examples: [
      ["Morgen heb ik vrij.", "Yarın izinliyim.", "I'm off tomorrow."],
      ["Vanavond kijken we een film.", "Bu akşam bir film izliyoruz.", "We're watching a film tonight."],
      ["Ik leer Nederlands omdat ik in Utrecht werk.", "Utrecht'te çalıştığım için Felemenkçe öğreniyorum.", "I'm learning Dutch because I work in Utrecht."],
      ["Ik denk dat hij gelijk heeft.", "Onun haklı olduğunu düşünüyorum.", "I think that he is right."],
      ["We gaan in de zomer naar zee.", "Yazın denize gidiyoruz.", "We're going to the seaside in the summer."],
    ],
    choice: [
      ["Op maandag ___ naar de dokter.", ["ga ik", "ik ga", "ik gaan"], t("Cümle zamanla başlıyor: önce fiil, sonra özne.", "The sentence starts with a time: verb first, then the subject.")],
      ["Hij komt niet omdat hij geen tijd ___.", ["heeft", "heb", "hebben"], t("'omdat' cümlesinde fiil sondadır; 'hij' ile 'heeft' olur.", "After 'omdat' the verb is at the end; with 'hij' it is 'heeft'.")],
      ["Ik weet dat ___.", ["je moe bent", "je bent moe", "ben je moe"], t("'dat'tan sonra fiil sona gider.", "After 'dat' the verb goes to the end.")],
      ["Nu ___ we een pauze.", ["nemen", "neemt", "genomen"], t("Fiil ikinci sırada ve 'we' ile çekilir: nemen.", "The verb is second and agrees with 'we': nemen.")],
    ],
    blank: [
      ["Vandaag ___ ik vroeg naar bed. (gaan)", "ga", t("Fiil ikinci sırada, 'ik' ile çekilir: ga.", "The verb is second and agrees with 'ik': ga.")],
      ["Als het ___, blijven we thuis. (regenen)", "regent", t("'als' cümlesinin sonunda çekimli fiil: regent.", "The conjugated verb ends the 'als' clause: regent.")],
      ["Volgende week ___ mijn ouders naar Utrecht. (komen)", "komen", t("Özne 'mijn ouders' çoğul: komen.", "The subject 'mijn ouders' is plural: komen.")],
      ["Ik ben moe ___ ik weinig geslapen heb. (want / omdat)", "omdat", t("Fiil ('heb') sonda: bunu 'omdat' yapar, 'want' sırayı değiştirmez.", "The verb ('heb') is at the end: 'omdat' does that, 'want' does not change the order.")],
    ],
    translate: [
      [t("Bugün evde kalıyorum.", "Today I'm staying at home."), "Vandaag blijf ik thuis.", t("'Vandaag' başta: fiil özneden önce gelir.", "'Vandaag' comes first, so the verb comes before the subject.")],
      [t("Hasta olduğum için gelmiyorum.", "I'm not coming because I'm ill."), "Ik kom niet omdat ik ziek ben.", t("'omdat' cümlesinde fiil ('ben') en sondadır.", "In the 'omdat' clause the verb ('ben') is at the very end.")],
    ],
  },
  nl_negation: {
    title: t("Olumsuzluk: niet mi, geen mi?", "Negation: niet or geen?"),
    explanation: t(
      "İki olumsuzluk kelimesi vardır.\n- geen: 'een' ile kullanılan ya da artikelsiz isimleri olumsuz yapar. Hiç değişmez: geen auto, geen tijd, geen honger.\n- niet: fiili, sıfatı, zamanı ya da belirli bir ismi (de, het, mijn ...) olumsuz yapar: Ik kom niet. Dat is niet duur. Dat is niet mijn auto.\n'niet' genellikle cümlenin sonunda, ama sıfatın, edatlı kısmın ve sondaki ikinci fiilin önünde durur: Ik woon niet in Amsterdam. Ik kan vandaag niet komen.\nEn sık hata: 'Ik heb niet tijd'. Doğrusu: 'Ik heb geen tijd'.",
      "There are two words for 'not'.\n- geen: for nouns with 'een' or without an article. It never changes: geen auto, geen tijd, geen honger.\n- niet: for verbs, adjectives, times or a specific noun (de, het, mijn ...): Ik kom niet. Dat is niet duur. Dat is niet mijn auto.\n'niet' usually stands at the end, but before an adjective, a part with a preposition or a second verb at the end: Ik woon niet in Amsterdam. Ik kan vandaag niet komen.\nThe most common mistake is 'Ik heb niet tijd'. Correct: 'Ik heb geen tijd'.",
    ),
    examples: [
      ["Ik heb geen tijd.", "Vaktim yok.", "I don't have time."],
      ["Het hotel is niet duur.", "Otel pahalı değil.", "The hotel isn't expensive."],
      ["We werken vandaag niet.", "Bugün çalışmıyoruz.", "We aren't working today."],
      ["Hij heeft geen honger.", "O aç değil.", "He isn't hungry."],
      ["Dat is niet mijn koffer.", "Bu benim bavulum değil.", "That isn't my suitcase."],
    ],
    choice: [
      ["Ik heb ___ geld bij me.", ["geen", "niet", "nee"], t("Artikelsiz isim 'geen' ile olumsuz olur: geen geld.", "A noun without an article is negated with 'geen': geen geld.")],
      ["De film is ___ interessant.", ["niet", "geen", "nee"], t("Sıfat 'niet' ile olumsuz olur.", "Adjectives are negated with 'niet'.")],
      ["Ze heeft ___ zus.", ["geen", "niet", "nee"], t("'een zus' → 'geen zus'.", "'een zus' → 'geen zus'.")],
      ["Ik begrijp je ___.", ["niet", "geen", "nee"], t("Fiil olumsuz: niet.", "The verb is negated: niet.")],
    ],
    blank: [
      ["We hebben ___ tuin. (niet / geen)", "geen", t("'een tuin' → 'geen tuin'.", "'een tuin' → 'geen tuin'.")],
      ["Hij komt morgen ___. (niet / geen)", "niet", t("Fiili olumsuz yapıyoruz: niet.", "We negate the verb: niet.")],
      ["Ik drink ___ melk. (niet / geen)", "geen", t("Artikelsiz isim: geen melk.", "A noun without an article: geen melk.")],
      ["Dat is ___ mijn tas. (niet / geen)", "niet", t("'mijn tas' belirli bir çanta: niet.", "'mijn tas' is a specific bag: niet.")],
    ],
    translate: [
      [t("Arabam yok.", "I don't have a car."), "Ik heb geen auto.", t("'een auto' → 'geen auto'.", "'een auto' → 'geen auto'.")],
      [t("Kahve sıcak değil.", "The coffee isn't warm."), "De koffie is niet warm.", t("Sıfat 'niet' ile olumsuz olur.", "Adjectives are negated with 'niet'.")],
    ],
  },
  nl_separable: {
    title: t("Ayrılabilen fiiller: opstaan, meenemen", "Separable verbs: opstaan, meenemen"),
    explanation: t(
      "Bazı fiillerin önünde ayrılan küçük bir parça vardır: op-, aan-, uit-, mee-, af-, in-, terug-. Fiil çekilince bu parça cümlenin sonuna gider:\n- opstaan → Ik sta om zeven uur op.\n- meenemen → Ze neemt een jas mee.\nModal fiille birlikte ayrılmaz, mastar sonda kalır: Ik moet vroeg opstaan.\nbe-, ver-, ont-, ge-, her- ise hiç ayrılmaz: Ik begrijp je.\nEn sık hata, sondaki parçayı unutmaktır.",
      "Some verbs have a small first part that separates: op-, aan-, uit-, mee-, af-, in-, terug-. When the verb is conjugated, this part goes to the end of the sentence:\n- opstaan → Ik sta om zeven uur op.\n- meenemen → Ze neemt een jas mee.\nWith a modal verb it stays together at the end: Ik moet vroeg opstaan.\nbe-, ver-, ont-, ge- and her- never separate: Ik begrijp je.\nThe most common mistake is to forget the part at the end.",
    ),
    examples: [
      ["Ik sta om zeven uur op.", "Saat yedide kalkarım.", "I get up at seven o'clock."],
      ["Neem je een paraplu mee?", "Yanına şemsiye alıyor musun?", "Are you taking an umbrella?"],
      ["De trein komt om acht uur aan.", "Tren saat sekizde varıyor.", "The train arrives at eight o'clock."],
      ["We nodigen onze buren uit.", "Komşularımızı davet ediyoruz.", "We are inviting our neighbours."],
      ["Ik wil vandaag meekomen.", "Bugün ben de gelmek istiyorum.", "I'd like to come along today."],
    ],
    choice: [
      ["Ik vul het formulier ___.", ["in", "mee", "terug"], t("invullen (doldurmak): vul ... in.", "invullen (to fill in): vul ... in.")],
      ["Ik ___ je vanavond op.", ["bel", "opbel", "bellen"], t("'op' sona gitti; ortada yalnızca 'bel' kalır.", "'op' is at the end, so only 'bel' stays here.")],
      ["Kun je het raam ___?", ["dichtdoen", "doe dicht", "doet dicht"], t("Modal fiille mastar birleşik kalır: dichtdoen.", "With a modal verb the infinitive stays together: dichtdoen.")],
      ["Hoe laat sta je morgen ___?", ["op", "uit", "mee"], t("opstaan (kalkmak): sta ... op.", "opstaan (to get up): sta ... op.")],
    ],
    blank: [
      ["Hij ___ zijn jas aan. (aantrekken)", "trekt", t("'aan' sonda; çekilen kısım: trekt.", "'aan' is at the end; the conjugated part is 'trekt'.")],
      ["Ze nodigt haar collega's ___. (uitnodigen)", "uit", t("uitnodigen: ayrılan parça sona gider.", "uitnodigen: the first part goes to the end.")],
      ["Ik moet morgen vroeg ___. (opstaan)", "opstaan", t("'moet' ile mastar bütün kalır.", "With 'moet' the infinitive stays whole.")],
      ["De bus ___ over vijf minuten weg. (weggaan)", "gaat", t("'weggaan' 'hij' ile: gaat ... weg.", "'weggaan' with 'hij': gaat ... weg.")],
    ],
    translate: [
      [t("Her gün saat altıda kalkarım.", "I get up at six o'clock every day."), "Ik sta elke dag om zes uur op.", t("opstaan: 'op' cümlenin sonuna gider.", "opstaan: 'op' goes to the end.")],
      [t("Bir şemsiye al yanına!", "Take an umbrella with you!"), "Neem een paraplu mee!", t("Emirde de ayrılır: Neem ... mee!", "It also separates in commands: Neem ... mee!")],
    ],
  },
  nl_modals: {
    title: t("Modal fiiller: kunnen, moeten, willen", "Modal verbs: kunnen, moeten, willen"),
    explanation: t(
      "Modal fiiller istek, zorunluluk, izin ve yetenek anlatır. Modal fiil ikinci sırada çekilir, asıl fiil mastar olarak en sona gider:\n- Ik kan vandaag niet komen.\nAnlamları: kunnen (-ebilmek), moeten (zorunda olmak), mogen (izinli olmak), willen (istemek), zullen (-ecek; öneri: Zullen we ...?).\n'ik' ve 'hij/zij' aynıdır, -t almaz: ik kan, hij kan; ik moet, hij moet; ik mag, hij mag; ik wil, hij wil.\nDikkat: gerek yok demek için 'niet hoeven te' kullanılır: Je hoeft niet te komen. Yasak için 'niet mogen': Je mag hier niet roken.",
      "Modal verbs express ability, necessity, permission and wishes. The modal verb is conjugated in second place and the main verb goes to the end as an infinitive:\n- Ik kan vandaag niet komen.\nMeanings: kunnen (can), moeten (must), mogen (be allowed to), willen (want), zullen (will; suggestions: Zullen we ...?).\n'ik' and 'hij/zij' are the same and take no -t: ik kan, hij kan; ik moet, hij moet; ik mag, hij mag; ik wil, hij wil.\nCareful: for 'don't have to' use 'niet hoeven te': Je hoeft niet te komen. For 'must not' use 'niet mogen': Je mag hier niet roken.",
    ),
    examples: [
      ["Ik kan goed zwemmen.", "İyi yüzebilirim.", "I can swim well."],
      ["We moeten nu gaan.", "Şimdi gitmemiz gerekiyor.", "We have to go now."],
      ["Mag ik hier parkeren?", "Buraya park edebilir miyim?", "May I park here?"],
      ["Hij wil dokter worden.", "O doktor olmak istiyor.", "He wants to become a doctor."],
      ["Zullen we samen eten?", "Birlikte yemek yiyelim mi?", "Shall we eat together?"],
    ],
    choice: [
      ["Mijn moeder ___ heel goed koken.", ["kan", "kant", "kunnen"], t("Tekil özneyle ek yok: kan.", "No ending with a singular subject: kan.")],
      ["Ik moet vandaag lang ___.", ["werken", "werk", "gewerkt"], t("Asıl fiil sonda ve mastardır.", "The main verb is at the end in the infinitive.")],
      ["Roken is hier verboden. Je ___ hier niet roken.", ["mag", "mogen", "magt"], t("Yasak: niet mogen; 'je' ile 'mag'.", "Not allowed: niet mogen; with 'je' it is 'mag'.")],
      ["___ jullie meekomen?", ["Willen", "Wil", "Wilt"], t("'jullie' çoğuldur: willen.", "'jullie' is plural: willen.")],
    ],
    blank: [
      ["___ ik je helpen? (kunnen)", "Kan", t("'ik' ile: kan.", "With 'ik': kan.")],
      ["Hij ___ naar de dokter gaan. (moeten)", "moet", t("'hij' ile: moet.", "With 'hij': moet.")],
      ["We ___ een huis kopen. (willen)", "willen", t("'we' ile mastarla aynı: willen.", "With 'we' it looks like the infinitive: willen.")],
      ["Ik wil graag een kop thee ___. (drinken)", "drinken", t("Asıl fiil mastar olarak sonda.", "The main verb is an infinitive at the end.")],
    ],
    translate: [
      [t("Bugün gelemem.", "I can't come today."), "Ik kan vandaag niet komen.", t("'kan' ikinci sırada, 'komen' sonda.", "'kan' is second, 'komen' at the end.")],
      [t("Şimdi çalışmam gerekiyor.", "I have to work now."), "Ik moet nu werken.", t("Zorunluluk: moeten; asıl fiil sonda.", "Necessity: moeten; the main verb is at the end.")],
    ],
  },
  nl_perfectum: {
    title: t("Geçmişi anlatmak: perfectum", "Talking about the past: perfectum"),
    explanation: t(
      "Konuşurken biten olaylar için perfectum kullanılır: hebben ya da zijn (ikinci sırada) + geçmiş zaman ortacı (en sonda).\n- Ik heb gisteren gewerkt.\n- We zijn naar huis gegaan.\nDüzenli ortaç: ge + kök + t ya da d. Mastardan -en atınca son ses t, k, f, s, ch, p ise -t gelir ('t kofschip kuralı): werken → gewerkt. Değilse -d: bellen → gebeld, wonen → gewoond.\nDüzensizler ezberlenir: gegaan, gekomen, gedronken, gekocht. be-, ver-, ont-, her- ile başlayanlar ge- almaz: betaald, verteld.\nzijn, bir yere hareket ve durum değişikliği bildiren fiillerle kullanılır: gaan, komen, opstaan, worden; ayrıca blijven ve zijn. Diğer fiillerin çoğu hebben alır.",
      "In conversation Dutch uses the perfectum for finished events: hebben or zijn (second place) + past participle (at the end).\n- Ik heb gisteren gewerkt.\n- We zijn naar huis gegaan.\nRegular participles: ge + stem + t or d. Take -en away from the infinitive; if the last sound is t, k, f, s, ch or p, add -t (the 't kofschip rule): werken → gewerkt. Otherwise -d: bellen → gebeld, wonen → gewoond.\nIrregular ones are learnt by heart: gegaan, gekomen, gedronken, gekocht. Verbs with be-, ver-, ont-, her- take no ge-: betaald, verteld.\nUse zijn with movement to a place and with changes of state: gaan, komen, opstaan, worden; also blijven and zijn. Most other verbs take hebben.",
    ),
    examples: [
      ["Ik heb een koffie gedronken.", "Bir kahve içtim.", "I drank a coffee."],
      ["We zijn gisteren naar de bioscoop gegaan.", "Dün sinemaya gittik.", "We went to the cinema yesterday."],
      ["Heb je al gegeten?", "Yemek yedin mi?", "Have you eaten yet?"],
      ["Ze is thuis gebleven.", "O evde kaldı.", "She stayed at home."],
      ["Hij heeft de rekening betaald.", "Hesabı o ödedi.", "He paid the bill."],
    ],
    choice: [
      ["Ik ___ gisteren naar Utrecht gegaan.", ["ben", "heb", "is"], t("Bir yere gitmek: zijn. 'ik' ile 'ben'.", "Going somewhere: zijn. With 'ik' it is 'ben'.")],
      ["De kinderen hebben buiten ___.", ["gespeeld", "gespeelt", "spelen"], t("spelen → speel: son ses l, bu yüzden -d: gespeeld.", "spelen → speel: the last sound is l, so -d: gespeeld.")],
      ["___ je de film gezien?", ["Heb", "Hebt", "Ben"], t("'zien' hebben alır; 'je' fiilden sonra gelince -t yok: heb je.", "'zien' takes hebben; with 'je' after the verb there is no -t: heb je.")],
      ["Ze is om zes uur ___.", ["opgestaan", "geopstaan", "opstaan"], t("Ayrılabilen fiilde ge- ortaya girer: op-ge-staan.", "In separable verbs ge- goes in the middle: op-ge-staan.")],
    ],
    blank: [
      ["Wat heb je dit weekend ___? (doen)", "gedaan", t("Düzensiz fiil: doen → gedaan.", "Irregular verb: doen → gedaan.")],
      ["Mijn ouders ___ met de trein gekomen. (hebben / zijn)", "zijn", t("'komen' hareket bildirir: zijn; çoğulda 'zijn'.", "'komen' is movement: zijn; the plural is 'zijn'.")],
      ["Ik heb een nieuwe telefoon ___. (kopen)", "gekocht", t("Düzensiz fiil: kopen → gekocht.", "Irregular verb: kopen → gekocht.")],
      ["Hij ___ twee uur gewacht. (hebben / zijn)", "heeft", t("'wachten' hareket bildirmez: hebben; 'hij' ile 'heeft'.", "'wachten' is not movement: hebben; with 'hij' it is 'heeft'.")],
    ],
    translate: [
      [t("Dün çok çalıştım.", "I worked a lot yesterday."), "Ik heb gisteren veel gewerkt.", t("hebben + gewerkt; ortaç en sonda.", "hebben + gewerkt; the participle is at the end.")],
      [t("Eve gittik.", "We went home."), "We zijn naar huis gegaan.", t("'gaan' zijn ile: we zijn ... gegaan.", "'gaan' takes zijn: we zijn ... gegaan.")],
    ],
  },
  nl_adjectives: {
    title: t("Sıfatlar: een groot huis, het grote huis", "Adjectives: een groot huis, het grote huis"),
    explanation: t(
      "Sıfat ismin önündeyse çoğunlukla -e alır: de grote stad, een grote stad, het grote huis, mooie huizen.\nÖnemli istisna: 'het' alan tekil bir isim 'een' ya da 'geen' ile kullanılırsa ek yoktur:\n- het huis → een groot huis\n- het boek → geen duur boek\nSıfat isimden sonra geliyorsa ek almaz: Het huis is groot. De stad is mooi.\nEk gelince yazım değişebilir: groot → grote, duur → dure (uzun ünlü tek harfle), wit → witte, dik → dikke (ünsüz ikilenir), lief → lieve, vies → vieze.",
      "Before a noun the adjective usually takes -e: de grote stad, een grote stad, het grote huis, mooie huizen.\nThe important exception: a singular het-word with 'een' or 'geen' has no ending:\n- het huis → een groot huis\n- het boek → geen duur boek\nAfter the noun the adjective has no ending: Het huis is groot. De stad is mooi.\nThe spelling can change with the ending: groot → grote, duur → dure (long vowel, one letter), wit → witte, dik → dikke (double consonant), lief → lieve, vies → vieze.",
    ),
    examples: [
      ["Gent is een mooie stad.", "Gent güzel bir şehir.", "Ghent is a beautiful city."],
      ["We wonen in een groot huis.", "Büyük bir evde oturuyoruz.", "We live in a big house."],
      ["Het oude huis is verkocht.", "Eski ev satıldı.", "The old house has been sold."],
      ["De soep is warm.", "Çorba sıcak.", "The soup is warm."],
      ["Ik heb nieuwe schoenen.", "Yeni ayakkabılarım var.", "I have new shoes."],
    ],
    choice: [
      ["Dat is een ___ idee. (het idee)", ["goed", "goede", "goeds"], t("'het idee' + 'een': ek yok: een goed idee.", "'het idee' + 'een': no ending: een goed idee.")],
      ["Ik zoek een ___ fiets. (de fiets)", ["nieuwe", "nieuw", "nieuws"], t("'de fiets' ile -e gelir: een nieuwe fiets.", "With 'de fiets' the adjective takes -e: een nieuwe fiets.")],
      ["Deze jas is te ___.", ["duur", "dure", "duurs"], t("Sıfat isimden sonra: ek yok.", "The adjective comes after the noun: no ending.")],
      ["Het ___ huis op de hoek is te koop.", ["witte", "wit", "wits"], t("'het' ile belirli isim: -e gelir: het witte huis.", "A definite noun with 'het' takes -e: het witte huis.")],
    ],
    blank: [
      ["Ze heeft een ___ hond. (klein, de hond)", "kleine", t("'de hond' ile -e: een kleine hond.", "With 'de hond' add -e: een kleine hond.")],
      ["Ik wil een ___ glas water. (groot, het glas)", "groot", t("'het glas' + 'een': ek yok: een groot glas.", "'het glas' + 'een': no ending: een groot glas.")],
      ["De ___ tafel is van hout. (oud, de tafel)", "oude", t("İsmin önünde ve 'de' ile: oude.", "Before the noun and with 'de': oude.")],
      ["We hebben ___ buren. (aardig, de buren)", "aardige", t("Çoğul isimde -e: aardige buren.", "Plural nouns take -e: aardige buren.")],
    ],
    translate: [
      [t("Bu güzel bir kitap.", "This is a nice book."), "Dit is een mooi boek.", t("'het boek' + 'een': ek yok: een mooi boek.", "'het boek' + 'een': no ending: een mooi boek.")],
      [t("Kırmızı araba yeni.", "The red car is new."), "De rode auto is nieuw.", t("İsmin önünde 'rode', isimden sonra eksiz 'nieuw'.", "'rode' before the noun, 'nieuw' without an ending after it.")],
    ],
  },
  nl_questions: {
    title: t("Soru sormak: Woon je ...? Waar woon je?", "Asking questions: Woon je ...? Waar woon je?"),
    explanation: t(
      "Evet/hayır sorularında çekimli fiil en başa gelir, özne hemen arkasında durur:\n- Je woont in Gent. → Woon je in Gent?\n- Hij heeft tijd. → Heeft hij tijd?\nSoru kelimesi varsa önce o, sonra fiil, sonra özne gelir: Waar woon je? Wanneer begint de les?\nSoru kelimeleri: wie (kim), wat (ne), waar (nerede), wanneer (ne zaman), waarom (neden), hoe (nasıl), hoeveel (kaç, ne kadar), welke / welk (hangi; 'welk' yalnızca tekil het isimleriyle: welk boek).\nDolaylı sorularda fiil sona gider; evet/hayır sorusu 'of' ile bağlanır: Ik weet niet of hij komt.\nUnutma: 'je' fiilden sonra gelince -t düşer: Woon je ...?",
      "In yes/no questions the conjugated verb comes first and the subject follows it:\n- Je woont in Gent. → Woon je in Gent?\n- Hij heeft tijd. → Heeft hij tijd?\nWith a question word the order is: question word, verb, subject: Waar woon je? Wanneer begint de les?\nQuestion words: wie (who), wat (what), waar (where), wanneer (when), waarom (why), hoe (how), hoeveel (how much, how many), welke / welk (which; 'welk' only with singular het-words: welk boek).\nIn indirect questions the verb goes to the end; a yes/no question starts with 'of': Ik weet niet of hij komt.\nThere is no word like 'do' in Dutch questions, and the -t disappears when 'je' follows the verb: Woon je ...?",
    ),
    examples: [
      ["Woon je in Gent?", "Gent'te mi oturuyorsun?", "Do you live in Ghent?"],
      ["Waar werkt je broer?", "Erkek kardeşin nerede çalışıyor?", "Where does your brother work?"],
      ["Heeft u een reservering?", "Rezervasyonunuz var mı?", "Do you have a reservation?"],
      ["Welke trein gaat naar Leiden?", "Hangi tren Leiden'e gidiyor?", "Which train goes to Leiden?"],
      ["Weet je of de winkel open is?", "Mağaza açık mı, biliyor musun?", "Do you know if the shop is open?"],
    ],
    choice: [
      ["___ je in Utrecht?", ["Woon", "Woont", "Wonen"], t("'je' fiilden sonra gelince -t yok: woon je.", "When 'je' comes after the verb there is no -t: woon je.")],
      ["Wanneer ___?", ["begint de les", "de les begint", "beginnen de les"], t("Soru kelimesi, fiil, özne: Wanneer begint de les?", "Question word, verb, subject: Wanneer begint de les?")],
      ["___ boek lees je? (het boek)", ["Welk", "Welke", "Wie"], t("'het boek' tekil bir het kelimesi: welk boek.", "'het boek' is a singular het-word: welk boek.")],
      ["Ik weet niet ___ hij morgen komt.", ["of", "als", "wat"], t("Dolaylı evet/hayır sorusu 'of' ile bağlanır.", "An indirect yes/no question starts with 'of'.")],
    ],
    blank: [
      ["___ kost dit brood? (wie / wat)", "Wat", t("Fiyat 'wat' ile sorulur: Wat kost ...?", "Ask for a price with 'wat': Wat kost ...?")],
      ["Hoe laat ___ de film? (beginnen)", "begint", t("Soru kelimesinden sonra çekimli fiil: begint de film.", "The conjugated verb follows the question word: begint de film.")],
      ["___ blijf je vandaag thuis? (waar / waarom)", "Waarom", t("Neden soruluyor: waarom.", "We ask for a reason: waarom.")],
      ["Kunt u mij zeggen waar het station ___? (zijn)", "is", t("Dolaylı soruda fiil sondadır: ... waar het station is.", "In an indirect question the verb is at the end: ... waar het station is.")],
    ],
    translate: [
      [t("Nerede çalışıyorsun?", "Where do you work?"), "Waar werk je?", t("Soru kelimesi + fiil + özne; 'je' fiilden sonra, -t yok.", "Question word + verb + subject; 'je' after the verb, no -t.")],
      [t("Vaktin var mı?", "Do you have time?"), "Heb je tijd?", t("Evet/hayır sorusu fiille başlar: Heb je ...?", "A yes/no question starts with the verb: Heb je ...?")],
    ],
  },
  nl_plurals: {
    title: t("Çoğul: -en mi, -s mi?", "Plurals: -en or -s?"),
    explanation: t(
      "Çoğul için en sık iki ek kullanılır:\n- -en: isimlerin çoğu: boek → boeken, stoel → stoelen\n- -s: vurgusuz -el, -em, -en, -er ve -je ile bitenler: tafel → tafels, kamer → kamers, meisje → meisjes\n- -'s: tek a, i, o, u, y ile bitenler: foto → foto's, auto → auto's\nYazım değişebilir:\n- uzun ünlü tek harfe düşer: maan → manen, boom → bomen\n- kısa ünlüden sonra ünsüz ikilenir: man → mannen, bus → bussen\n- f → v, s → z: brief → brieven, huis → huizen\nBirkaç isim -eren alır: kind → kinderen, ei → eieren.\nÇoğulda artikel hep 'de'dir. Türkçeden farklı olarak sayıdan sonra da çoğul kullanılır: twee boeken (ama: drie uur, vijf jaar, tien euro).",
      "Two endings are used most:\n- -en: most nouns: boek → boeken, stoel → stoelen\n- -s: nouns ending in unstressed -el, -em, -en, -er and in -je: tafel → tafels, kamer → kamers, meisje → meisjes\n- -'s: nouns ending in a single a, i, o, u, y: foto → foto's, auto → auto's\nThe spelling can change:\n- a long vowel is written with one letter: maan → manen, boom → bomen\n- the consonant doubles after a short vowel: man → mannen, bus → bussen\n- f → v, s → z: brief → brieven, huis → huizen\nA few nouns take -eren: kind → kinderen, ei → eieren.\nThe article of a plural is always 'de'. After a number use the plural: twee boeken (but: drie uur, vijf jaar, tien euro).",
    ),
    examples: [
      ["De boeken liggen op tafel.", "Kitaplar masanın üstünde.", "The books are on the table."],
      ["We hebben twee kamers.", "İki odamız var.", "We have two rooms."],
      ["Ik maak veel foto's.", "Çok fotoğraf çekerim.", "I take a lot of photos."],
      ["De huizen in deze straat zijn oud.", "Bu sokaktaki evler eski.", "The houses in this street are old."],
      ["De kinderen spelen buiten.", "Çocuklar dışarıda oynuyor.", "The children are playing outside."],
    ],
    choice: [
      ["Er staan vier ___ in de keuken. (de stoel)", ["stoelen", "stoels", "stoel"], t("Sayıdan sonra çoğul: stoel → stoelen.", "Use the plural after a number: stoel → stoelen.")],
      ["We hebben drie ___ nodig. (de tafel)", ["tafels", "tafelen", "tafel"], t("Vurgusuz -el ile biten isim -s alır: tafels.", "Nouns ending in unstressed -el take -s: tafels.")],
      ["In het park staan oude ___. (de boom)", ["bomen", "boomen", "booms"], t("Uzun ünlü çoğulda tek harfle yazılır: bomen.", "The long vowel is written with one letter in the plural: bomen.")],
      ["Heb je de ___ gezien? (de foto)", ["foto's", "fotos", "fotoen"], t("Tek -o ile biten isim -'s alır: foto's.", "Nouns ending in a single -o take -'s: foto's.")],
    ],
    blank: [
      ["Twee ___ wachten op de bus. (de man)", "mannen", t("Kısa ünlüden sonra ünsüz ikilenir: mannen.", "The consonant doubles after a short vowel: mannen.")],
      ["Ik schrijf drie ___. (de brief)", "brieven", t("f → v: brief → brieven.", "f → v: brief → brieven.")],
      ["Hoeveel ___ hebben jullie? (het kind)", "kinderen", t("Düzensiz çoğul: kind → kinderen.", "Irregular plural: kind → kinderen.")],
      ["De ___ zijn vandaag open. (de winkel)", "winkels", t("Vurgusuz -el ile biten isim -s alır: winkels.", "Nouns ending in unstressed -el take -s: winkels.")],
    ],
    translate: [
      [t("İki arabamız var.", "We have two cars."), "We hebben twee auto's.", t("Tek -o ile biten isim -'s alır: auto's.", "Nouns ending in a single -o take -'s: auto's.")],
      [t("Bu evler yeni.", "These houses are new."), "Deze huizen zijn nieuw.", t("s → z: huizen; çoğulda 'bu' = deze.", "s → z: huizen; 'these' is always deze.")],
    ],
  },
  nl_pronouns: {
    title: t("Zamirler: ik, mij, mijn", "Pronouns: ik, mij, mijn"),
    explanation: t(
      "Zamir, cümledeki görevine göre değişir.\n- Özne: ik, jij/je, u, hij, zij/ze, wij/we, jullie, zij/ze\n- Nesne ('beni, bana'): mij/me, jou/je, u, hem, haar, ons, jullie, hen/hun/ze\n- Sahiplik ('benim'): mijn, jouw/je, uw, zijn, haar, ons/onze, jullie, hun\nKısa biçimler (je, ze, we, me) günlük konuşmada daha sıktır; uzunlar vurgu için kullanılır: Ik bel jou, niet hem.\n'ons' yalnızca tekil het isimleriyle: ons huis. Diğerlerinde 'onze': onze auto, onze kinderen.\nTürkçede 'o' tek kelimedir; Felemenkçede erkek ve kadın ayrılır: hij / zij, zijn boek / haar boek.",
      "A pronoun changes with its job in the sentence.\n- Subject: ik, jij/je, u, hij, zij/ze, wij/we, jullie, zij/ze\n- Object: mij/me, jou/je, u, hem, haar, ons, jullie, hen/hun/ze\n- Possessive: mijn, jouw/je, uw, zijn, haar, ons/onze, jullie, hun\nThe short forms (je, ze, we, me) are more common in conversation; the long ones add stress: Ik bel jou, niet hem.\nUse 'ons' only with singular het-words: ons huis. Everywhere else 'onze': onze auto, onze kinderen.",
    ),
    examples: [
      ["Kun je me helpen?", "Bana yardım edebilir misin?", "Can you help me?"],
      ["Ik ken haar niet.", "Onu (kadını) tanımıyorum.", "I don't know her."],
      ["Dit is mijn collega.", "Bu benim iş arkadaşım.", "This is my colleague."],
      ["Ons huis is klein.", "Evimiz küçük.", "Our house is small."],
      ["Zij wonen naast ons.", "Onlar bizim yanımızda oturuyor.", "They live next to us."],
    ],
    choice: [
      ["Ik zie ___ morgen op kantoor.", ["hem", "hij", "zijn"], t("Nesne (kimi?): hem.", "Direct object: hem.")],
      ["Dat is ___ auto. (wij, de auto)", ["onze", "ons", "wij"], t("'de auto' olduğu için: onze auto.", "It is 'de auto', so: onze auto.")],
      ["Kunt u ___ helpen?", ["mij", "ik", "mijn"], t("Nesne (bana): mij.", "Object: mij.")],
      ["Mijn zus zoekt ___ sleutels.", ["haar", "zij", "hem"], t("Kadının anahtarları: haar sleutels.", "The keys belong to her: haar sleutels.")],
    ],
    blank: [
      ["Hij belt ___ moeder elke dag. (hij)", "zijn", t("Erkeğin annesi: zijn moeder.", "His mother: zijn moeder.")],
      ["Mevrouw, is dit ___ jas? (u)", "uw", t("'u' için sahiplik: uw jas.", "The possessive of 'u' is uw: uw jas.")],
      ["Geef het boek aan ___, alsjeblieft. (ik)", "mij", t("Edattan sonra nesne biçimi: aan mij.", "Use the object form after a preposition: aan mij.")],
      ["___ kantoor is in het centrum. (wij, het kantoor)", "Ons", t("'het kantoor' tekil bir het kelimesi: ons kantoor.", "'het kantoor' is a singular het-word: ons kantoor.")],
    ],
    translate: [
      [t("Seni seviyorum.", "I love you."), "Ik hou van je.", t("'houden van' + nesne zamiri: je (vurgulu: jou).", "'houden van' + object pronoun: je (stressed: jou).")],
      [t("Bu onun (erkek) çantası.", "This is his bag."), "Dit is zijn tas.", t("Erkek için sahiplik: zijn.", "The possessive for a man is zijn.")],
    ],
  },
  nl_prepositions: {
    title: t("Edatlar: in, op, aan, naar", "Prepositions: in, op, aan, naar"),
    explanation: t(
      "Zaman:\n- om + saat: om acht uur\n- op + gün ve tarih: op maandag, op 5 mei\n- in + ay, mevsim, yıl: in mei, in de zomer, in 2020\nYer:\n- in: içinde; şehir ve ülkeler: in het huis, in Utrecht\n- op: üstünde: op tafel; ayrıca op school, op kantoor\n- aan: asılı ya da kıyısında: aan de muur, aan zee\n- bij: yanında, birinin yerinde: bij het station, bij de bakker\nYön: naar: naar huis, naar Utrecht.\nBazı fiillerin edatı sabittir ve Türkçeye birebir çevrilmez: wachten op (beklemek), denken aan (düşünmek), houden van (sevmek), luisteren naar (dinlemek).",
      "Time:\n- om + clock time: om acht uur\n- op + days and dates: op maandag, op 5 mei\n- in + months, seasons, years: in mei, in de zomer, in 2020\nPlace:\n- in: inside; cities and countries: in het huis, in Utrecht\n- op: on top of: op tafel; also op school, op kantoor\n- aan: hanging on or at the edge of: aan de muur, aan zee\n- bij: near, at somebody's place: bij het station, bij de bakker\nDirection: naar: naar huis, naar Utrecht.\nSome verbs have a fixed preposition that differs from English: wachten op (wait for), denken aan (think of), houden van (love), luisteren naar (listen to).",
    ),
    examples: [
      ["De les begint om negen uur.", "Ders saat dokuzda başlıyor.", "The lesson starts at nine o'clock."],
      ["Op vrijdag werk ik thuis.", "Cuma günü evden çalışıyorum.", "On Friday I work from home."],
      ["De foto hangt aan de muur.", "Fotoğraf duvarda asılı.", "The photo is on the wall."],
      ["Ik wacht op de bus.", "Otobüsü bekliyorum.", "I'm waiting for the bus."],
      ["We gaan in juli naar Antwerpen.", "Temmuzda Anvers'e gidiyoruz.", "We're going to Antwerp in July."],
    ],
    choice: [
      ["De winkel sluit ___ zes uur.", ["om", "op", "aan"], t("Saatten önce 'om' gelir.", "Use 'om' before a clock time.")],
      ["Mijn verjaardag is ___ maart.", ["in", "op", "om"], t("Ay adından önce 'in' gelir.", "Use 'in' before a month.")],
      ["We wachten al een uur ___ de trein.", ["op", "naar", "van"], t("Sabit kalıp: wachten op.", "Fixed combination: wachten op.")],
      ["Morgen vliegt ze ___ Istanbul.", ["naar", "op", "aan"], t("Yön: naar.", "Direction: naar.")],
    ],
    blank: [
      ["Het glas staat ___ tafel. (op / in / naar)", "op", t("Üstünde: op tafel.", "On top of: op tafel.")],
      ["Ik luister graag ___ muziek. (op / naar / van)", "naar", t("Sabit kalıp: luisteren naar.", "Fixed combination: luisteren naar.")],
      ["___ zaterdag doen we boodschappen. (om / op / in)", "Op", t("Gün adından önce 'op' gelir.", "Use 'op' before a day.")],
      ["Mijn oma woont ___ Rotterdam. (in / naar / op)", "in", t("Şehir adından önce 'in' gelir.", "Use 'in' before a city.")],
    ],
    translate: [
      [t("Eve gidiyorum.", "I'm going home."), "Ik ga naar huis.", t("Yön: naar huis. 'thuis' ise evde demektir.", "Direction: naar huis. 'thuis' means at home.")],
      [t("Toplantı saat üçte.", "The meeting is at three o'clock."), "De vergadering is om drie uur.", t("Saatten önce 'om' gelir.", "Use 'om' before a clock time.")],
    ],
  },
};
