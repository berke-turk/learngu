import type { BankLesson } from "@/lib/lesson-bank";

const t = (tr: string, en: string) => ({ tr, en });

/** Almanca temel dersler (A1–A2). Konu adları: lib/mistake-types.ts */
export const DE_LESSONS: Partial<Record<string, BankLesson>> = {
  de_verb_forms: {
    title: t("Şimdiki zaman: fiil çekimi", "Present tense: verb endings"),
    explanation: t(
      "Almancada fiilin sonu kişiye göre değişir. Mastardan '-en' eki atılır ve kişi eki gelir:\n- ich wohne, du wohnst, er/sie/es wohnt\n- wir wohnen, ihr wohnt, sie/Sie wohnen\nBazı fiillerde 'du' ve 'er/sie/es' ile ünlü de değişir: sprechen → du sprichst, er spricht; fahren → du fährst, er fährt.\n'sein' ve 'haben' düzensizdir: ich bin, du bist, er ist, wir sind; ich habe, du hast, er hat, wir haben.\nTürkçede kişi eki yeterlidir ama Almancada özne (ich, du ...) hep söylenir.",
      "In German the end of the verb changes with the person. Take away '-en' and add the ending:\n- ich wohne, du wohnst, er/sie/es wohnt\n- wir wohnen, ihr wohnt, sie/Sie wohnen\nSome verbs also change their vowel with 'du' and 'er/sie/es': sprechen → du sprichst, er spricht; fahren → du fährst, er fährt.\n'sein' and 'haben' are irregular: ich bin, du bist, er ist, wir sind; ich habe, du hast, er hat, wir haben.",
    ),
    examples: [
      ["Ich wohne in Hamburg.", "Hamburg'da oturuyorum.", "I live in Hamburg."],
      ["Du sprichst sehr gut Deutsch.", "Çok iyi Almanca konuşuyorsun.", "You speak German very well."],
      ["Er fährt mit dem Bus.", "O otobüsle gidiyor.", "He goes by bus."],
      ["Wir haben heute frei.", "Bugün izinliyiz.", "We have the day off today."],
      ["Sind Sie Frau Weber?", "Siz Bayan Weber misiniz?", "Are you Ms Weber?"],
    ],
    choice: [
      ["Meine Schwester ___ in Köln.", ["arbeitet", "arbeite", "arbeiten"], t("'Meine Schwester' = sie (tekil), ek '-t': arbeitet.", "'Meine Schwester' = she, ending '-t': arbeitet.")],
      ["Wir ___ aus der Türkei.", ["kommen", "kommt", "komme"], t("'wir' ile fiil mastarla aynıdır: kommen.", "With 'wir' the verb looks like the infinitive: kommen.")],
      ["___ du müde?", ["Bist", "Ist", "Sind"], t("'sein' fiili 'du' ile 'bist' olur.", "'sein' with 'du' is 'bist'.")],
      ["Er ___ jeden Tag nach Berlin.", ["fährt", "fahrt", "fahre"], t("'fahren' fiilinde 'er' ile a → ä olur: fährt.", "In 'fahren' the vowel changes with 'er': fährt.")],
    ],
    blank: [
      ["Ich ___ einen Hund. (haben)", "habe", t("'haben' fiili 'ich' ile 'habe' olur.", "'haben' with 'ich' is 'habe'.")],
      ["Was ___ du am Wochenende? (machen)", "machst", t("'du' ile ek '-st': machst.", "With 'du' the ending is '-st': machst.")],
      ["Mein Bruder ___ drei Sprachen. (sprechen)", "spricht", t("'sprechen' fiilinde e → i olur: er spricht.", "In 'sprechen' e changes to i: er spricht.")],
      ["Die Kinder ___ im Garten. (spielen)", "spielen", t("Çoğul özne: fiil '-en' ile biter.", "Plural subject: the verb ends in '-en'.")],
    ],
    translate: [
      [t("Almanca öğreniyorum.", "I am learning German."), "Ich lerne Deutsch.", t("'ich' ile ek '-e': ich lerne.", "With 'ich' the ending is '-e': ich lerne.")],
      [t("O (kadın) Münih'te oturuyor.", "She lives in Munich."), "Sie wohnt in München.", t("Tekil 'sie' ile ek '-t': sie wohnt.", "Singular 'sie' takes '-t': sie wohnt.")],
    ],
  },
  de_gender: {
    title: t("Der, die, das: isimlerin cinsiyeti", "Der, die, das: noun gender"),
    explanation: t(
      "Almancada her ismin bir cinsiyeti vardır: eril (der), dişil (die), nötr (das). Türkçede böyle bir ayrım olmadığı için en iyi yol, her ismi artikeliyle birlikte öğrenmektir.\nBazı sonlar ipucu verir:\n- die: -ung, -heit, -keit, -schaft, -ion (die Wohnung, die Freiheit)\n- das: -chen, -lein, -ment (das Mädchen, das Dokument)\n- der: meslek ve kişi bildiren -er (der Lehrer)\n'ein' eril ve nötr isimlerde aynı kalır, dişilde 'eine' olur: ein Tisch, ein Buch, eine Lampe.",
      "Every German noun has a gender: masculine (der), feminine (die) or neuter (das). The best way is to learn each noun together with its article.\nSome endings help:\n- die: -ung, -heit, -keit, -schaft, -ion (die Wohnung, die Freiheit)\n- das: -chen, -lein, -ment (das Mädchen, das Dokument)\n- der: -er for people and jobs (der Lehrer)\n'ein' is used for masculine and neuter nouns, 'eine' for feminine: ein Tisch, ein Buch, eine Lampe.",
    ),
    examples: [
      ["Die Wohnung ist hell.", "Daire aydınlık.", "The flat is bright."],
      ["Der Lehrer kommt aus Wien.", "Öğretmen Viyanalı.", "The teacher is from Vienna."],
      ["Das Mädchen spielt Fußball.", "Kız futbol oynuyor.", "The girl plays football."],
      ["Das ist eine gute Idee.", "Bu iyi bir fikir.", "That is a good idea."],
      ["Ein Auto steht vor dem Haus.", "Evin önünde bir araba duruyor.", "There is a car in front of the house."],
    ],
    choice: [
      ["___ Zeitung liegt auf dem Tisch.", ["Die", "Der", "Das"], t("'Zeitung' -ung ile biter, dişildir: die Zeitung.", "'Zeitung' ends in -ung, so it is feminine: die Zeitung.")],
      ["___ Brötchen ist frisch.", ["Das", "Der", "Die"], t("-chen ile biten isimler nötrdür: das Brötchen.", "Nouns in -chen are neuter: das Brötchen.")],
      ["Das ist ___ Lampe.", ["eine", "ein", "einen"], t("'die Lampe' dişil: eine Lampe.", "'die Lampe' is feminine: eine Lampe.")],
      ["___ Fahrer wartet draußen.", ["Der", "Die", "Das"], t("Kişi bildiren -er: der Fahrer.", "-er for a person: der Fahrer.")],
    ],
    blank: [
      ["___ Buch ist sehr spannend. (der / die / das)", "Das", t("'Buch' nötrdür: das Buch.", "'Buch' is neuter: das Buch.")],
      ["___ Universität ist in der Stadt. (der / die / das)", "Die", t("'Universität' dişildir: die Universität.", "'Universität' is feminine: die Universität.")],
      ["Hier ist ___ Stuhl. (ein / eine; der Stuhl)", "ein", t("'der Stuhl' eril: ein Stuhl.", "'der Stuhl' is masculine: ein Stuhl.")],
      ["Das ist ___ schwierige Frage. (ein / eine; die Frage)", "eine", t("'die Frage' dişil: eine Frage.", "'die Frage' is feminine: eine Frage.")],
    ],
    translate: [
      [t("Kapı açık.", "The door is open."), "Die Tür ist offen.", t("'Tür' dişildir: die Tür.", "'Tür' is feminine: die Tür.")],
      [t("Bu bir hata.", "This is a mistake."), "Das ist ein Fehler.", t("'der Fehler' eril: ein Fehler.", "'der Fehler' is masculine: ein Fehler.")],
    ],
  },
  de_word_order: {
    title: t("Kelime sırası: fiil hep ikinci sırada", "Word order: the verb comes second"),
    explanation: t(
      "Düz cümlede çekimli fiil her zaman ikinci sıradadır. Cümle özneyle başlamak zorunda değildir; başka bir şeyle başlarsa özne fiilin arkasına geçer:\n- Ich arbeite heute zu Hause.\n- Heute arbeite ich zu Hause.\n'weil', 'dass', 'wenn' gibi bağlaçlardan sonra ise fiil cümlenin sonuna gider:\n- Ich bleibe zu Hause, weil ich krank bin.\nZaman, yerden önce gelir: Ich fahre morgen nach Berlin.\nEn sık hata: 'Heute ich arbeite'. Doğrusu: 'Heute arbeite ich'.",
      "In a statement the conjugated verb is always in second place. The sentence does not have to start with the subject; if something else comes first, the subject moves behind the verb:\n- Ich arbeite heute zu Hause.\n- Heute arbeite ich zu Hause.\nAfter 'weil', 'dass' and 'wenn' the verb goes to the end:\n- Ich bleibe zu Hause, weil ich krank bin.\nTime comes before place: Ich fahre morgen nach Berlin.\nThe most common mistake is 'Heute ich arbeite'. Correct: 'Heute arbeite ich'.",
    ),
    examples: [
      ["Morgen habe ich frei.", "Yarın izinliyim.", "I'm off tomorrow."],
      ["Am Abend sehen wir einen Film.", "Akşam bir film izliyoruz.", "In the evening we're watching a film."],
      ["Ich lerne Deutsch, weil ich in Wien arbeite.", "Viyana'da çalıştığım için Almanca öğreniyorum.", "I'm learning German because I work in Vienna."],
      ["Ich glaube, dass er recht hat.", "Onun haklı olduğunu düşünüyorum.", "I think that he is right."],
      ["Wir fahren im Sommer ans Meer.", "Yazın denize gidiyoruz.", "We're going to the sea in the summer."],
    ],
    choice: [
      ["Am Montag ___ zum Arzt.", ["gehe ich", "ich gehe", "ich gehen"], t("Cümle zamanla başlıyor: önce fiil, sonra özne.", "The sentence starts with a time: verb first, then the subject.")],
      ["Er kommt nicht, weil er keine Zeit ___.", ["hat", "haben", "habe"], t("'weil' cümlesinde fiil sondadır; 'er' ile 'hat' olur.", "After 'weil' the verb is at the end; with 'er' it is 'hat'.")],
      ["Ich weiß, dass ___.", ["du müde bist", "du bist müde", "bist du müde"], t("'dass'tan sonra fiil sona gider.", "After 'dass' the verb goes to the end.")],
      ["Jetzt ___ wir eine Pause.", ["machen", "macht", "gemacht"], t("Fiil ikinci sırada ve 'wir' ile çekilir: machen.", "The verb is second and agrees with 'wir': machen.")],
    ],
    blank: [
      ["Heute ___ ich früh ins Bett. (gehen)", "gehe", t("Fiil ikinci sırada, 'ich' ile çekilir: gehe.", "The verb is second and agrees with 'ich': gehe.")],
      ["Wenn es ___, bleiben wir zu Hause. (regnen)", "regnet", t("'wenn' cümlesinin sonunda çekimli fiil: regnet.", "The conjugated verb ends the 'wenn' clause: regnet.")],
      ["Nächste Woche ___ meine Eltern nach Berlin. (kommen)", "kommen", t("Özne 'meine Eltern' çoğul: kommen.", "The subject 'meine Eltern' is plural: kommen.")],
      ["Ich bin müde, ___ ich wenig geschlafen habe. (because)", "weil", t("Neden bildiren ve fiili sona gönderen bağlaç: weil.", "The word for a reason that sends the verb to the end: weil.")],
    ],
    translate: [
      [t("Bugün evde kalıyorum.", "Today I'm staying at home."), "Heute bleibe ich zu Hause.", t("'Heute' başta: fiil özneden önce gelir.", "'Heute' comes first, so the verb comes before the subject.")],
      [t("Hasta olduğum için gelmiyorum.", "I'm not coming because I'm ill."), "Ich komme nicht, weil ich krank bin.", t("'weil' cümlesinde fiil ('bin') en sondadır.", "In the 'weil' clause the verb ('bin') is at the very end.")],
    ],
  },
  de_cases: {
    title: t("Akkusativ ve Dativ: den ve dem", "Accusative and dative: den and dem"),
    explanation: t(
      "Artikel, ismin cümledeki görevine göre değişir.\n- Nominativ (özne): der, die, das\n- Akkusativ (nesne, 'neyi/kimi?'): den, die, das\n- Dativ ('kime/neye?'): dem, der, dem; çoğul den\nAkkusativ'de yalnızca eril değişir: der → den, ein → einen.\nBazı fiiller her zaman Dativ ister: helfen, danken, gefallen, gehören. Ich helfe dem Mann.\nTürkçe '-i' eki çoğu zaman Akkusativ'e, '-e' eki Dativ'e denk gelir; ama 'yardım etmek' gibi fiilleri tek tek öğrenmek gerekir.",
      "The article changes with the job the noun does in the sentence.\n- Nominative (subject): der, die, das\n- Accusative (direct object): den, die, das\n- Dative (to or for whom): dem, der, dem; plural den\nIn the accusative only the masculine changes: der → den, ein → einen.\nSome verbs always take the dative: helfen, danken, gefallen, gehören. Ich helfe dem Mann.",
    ),
    examples: [
      ["Ich kaufe einen Tisch.", "Bir masa satın alıyorum.", "I'm buying a table."],
      ["Siehst du den Hund?", "Köpeği görüyor musun?", "Do you see the dog?"],
      ["Wir helfen dem Nachbarn.", "Komşuya yardım ediyoruz.", "We are helping the neighbour."],
      ["Das Buch gehört der Lehrerin.", "Kitap öğretmene ait.", "The book belongs to the teacher."],
      ["Er gibt dem Kind einen Apfel.", "Çocuğa bir elma veriyor.", "He gives the child an apple."],
    ],
    choice: [
      ["Ich suche ___ Schlüssel. (der Schlüssel)", ["den", "der", "dem"], t("Nesne (neyi?) ve eril: den Schlüssel.", "Direct object and masculine: den Schlüssel.")],
      ["Wir danken ___ Kollegin. (die Kollegin)", ["der", "die", "den"], t("'danken' Dativ ister; dişilde 'der' olur.", "'danken' takes the dative; feminine 'der'.")],
      ["Hast du ___ Stift? (der Stift)", ["einen", "ein", "einem"], t("'haben' nesne alır; eril 'ein' → 'einen'.", "'haben' takes a direct object; masculine 'ein' → 'einen'.")],
      ["Die Musik gefällt ___ Kind. (das Kind)", ["dem", "das", "den"], t("'gefallen' Dativ ister; nötrde 'dem' olur.", "'gefallen' takes the dative; neuter 'dem'.")],
    ],
    blank: [
      ["Ich trinke ___ Kaffee. (ein, der Kaffee)", "einen", t("Eril nesne: einen Kaffee.", "Masculine direct object: einen Kaffee.")],
      ["Sie hilft ___ Vater. (ihr, der Vater)", "ihrem", t("'helfen' Dativ ister: ihrem Vater.", "'helfen' takes the dative: ihrem Vater.")],
      ["Wir besuchen ___ Museum. (das, das Museum)", "das", t("Akkusativ'de nötr değişmez: das Museum.", "Neuter does not change in the accusative: das Museum.")],
      ["Das Auto gehört ___ Chef. (der, der Chef)", "dem", t("'gehören' Dativ ister: dem Chef.", "'gehören' takes the dative: dem Chef.")],
    ],
    translate: [
      [t("Bir randevum var.", "I have an appointment."), "Ich habe einen Termin.", t("'der Termin' nesne olunca: einen Termin.", "'der Termin' as a direct object: einen Termin.")],
      [t("Adama yardım ediyorum.", "I am helping the man."), "Ich helfe dem Mann.", t("'helfen' Dativ ister: dem Mann.", "'helfen' takes the dative: dem Mann.")],
    ],
  },
  de_negation: {
    title: t("Olumsuzluk: nicht mi, kein mi?", "Negation: nicht or kein?"),
    explanation: t(
      "İki olumsuzluk kelimesi vardır.\n- kein: 'ein' ile kullanılan ya da artikelsiz isimleri olumsuz yapar. ein gibi çekilir: kein Auto, keine Zeit, keinen Hunger.\n- nicht: fiili, sıfatı, zamanı ya da belirli bir ismi olumsuz yapar: Ich komme nicht. Das ist nicht teuer. Das ist nicht mein Auto.\n'nicht' genellikle cümlenin sonunda, ama sıfatın, yer bildiren kısmın ve ikinci fiilin önünde durur: Ich kann heute nicht kommen.\nEn sık hata: 'Ich habe nicht Zeit'. Doğrusu: 'Ich habe keine Zeit'.",
      "There are two words for 'not'.\n- kein: for nouns with 'ein' or without an article. It takes the same endings as ein: kein Auto, keine Zeit, keinen Hunger.\n- nicht: for verbs, adjectives, times or a specific noun: Ich komme nicht. Das ist nicht teuer. Das ist nicht mein Auto.\n'nicht' usually stands at the end, but before an adjective, a place or a second verb: Ich kann heute nicht kommen.\nThe most common mistake is 'Ich habe nicht Zeit'. Correct: 'Ich habe keine Zeit'.",
    ),
    examples: [
      ["Ich habe keine Zeit.", "Vaktim yok.", "I don't have time."],
      ["Das Hotel ist nicht teuer.", "Otel pahalı değil.", "The hotel isn't expensive."],
      ["Wir arbeiten heute nicht.", "Bugün çalışmıyoruz.", "We aren't working today."],
      ["Er hat keinen Hunger.", "O aç değil.", "He isn't hungry."],
      ["Das ist nicht mein Koffer.", "Bu benim bavulum değil.", "That isn't my suitcase."],
    ],
    choice: [
      ["Ich habe ___ Geld dabei.", ["kein", "nicht", "keine"], t("Artikelsiz isim, 'das Geld' nötr: kein Geld.", "A noun without an article, 'das Geld' is neuter: kein Geld.")],
      ["Der Film ist ___ interessant.", ["nicht", "kein", "keinen"], t("Sıfat 'nicht' ile olumsuz olur.", "Adjectives are negated with 'nicht'.")],
      ["Sie hat ___ Schwester.", ["keine", "nicht", "keinen"], t("'eine Schwester' → 'keine Schwester'.", "'eine Schwester' → 'keine Schwester'.")],
      ["Ich verstehe dich ___.", ["nicht", "kein", "keine"], t("Fiil olumsuz: nicht.", "The verb is negated: nicht.")],
    ],
    blank: [
      ["Wir haben ___ Garten. (nicht / keinen)", "keinen", t("'der Garten' eril ve nesne: keinen Garten.", "'der Garten' is a masculine object: keinen Garten.")],
      ["Er kommt morgen ___. (nicht / kein)", "nicht", t("Fiili olumsuz yapıyoruz: nicht.", "We negate the verb: nicht.")],
      ["Ich trinke ___ Milch. (nicht / keine)", "keine", t("Artikelsiz isim, 'die Milch' dişil: keine Milch.", "A noun without an article, 'die Milch' is feminine: keine Milch.")],
      ["Das ist ___ meine Tasche. (nicht / keine)", "nicht", t("'meine Tasche' belirli bir çanta: nicht.", "'meine Tasche' is a specific bag: nicht.")],
    ],
    translate: [
      [t("Arabam yok.", "I don't have a car."), "Ich habe kein Auto.", t("'ein Auto' → 'kein Auto'.", "'ein Auto' → 'kein Auto'.")],
      [t("Bu doğru değil.", "That is not right."), "Das ist nicht richtig.", t("Sıfat 'nicht' ile olumsuz olur.", "Adjectives are negated with 'nicht'.")],
    ],
  },
  de_separable: {
    title: t("Ayrılabilen fiiller: aufstehen, anrufen", "Separable verbs: aufstehen, anrufen"),
    explanation: t(
      "Bazı fiillerin önünde ayrılan küçük bir parça vardır: auf-, an-, ein-, aus-, mit-, ab-, zu-, vor-. Fiil çekilince bu parça cümlenin sonuna gider:\n- aufstehen → Ich stehe um sieben Uhr auf.\n- anrufen → Er ruft seine Mutter an.\nModal fiille birlikte ayrılmaz, mastar sonda kalır: Ich muss früh aufstehen.\nbe-, ver-, er-, ge-, ent- ise hiç ayrılmaz: Ich verstehe dich.\nEn sık hata, sondaki parçayı unutmaktır.",
      "Some verbs have a small first part that separates: auf-, an-, ein-, aus-, mit-, ab-, zu-, vor-. When the verb is conjugated, this part goes to the end of the sentence:\n- aufstehen → Ich stehe um sieben Uhr auf.\n- anrufen → Er ruft seine Mutter an.\nWith a modal verb it stays together at the end: Ich muss früh aufstehen.\nbe-, ver-, er-, ge- and ent- never separate: Ich verstehe dich.\nThe most common mistake is to forget the part at the end.",
    ),
    examples: [
      ["Ich stehe um sieben Uhr auf.", "Saat yedide kalkarım.", "I get up at seven o'clock."],
      ["Rufst du mich morgen an?", "Yarın beni arar mısın?", "Will you call me tomorrow?"],
      ["Der Zug kommt um acht Uhr an.", "Tren saat sekizde varıyor.", "The train arrives at eight o'clock."],
      ["Wir kaufen am Samstag ein.", "Cumartesi alışveriş yapıyoruz.", "We go shopping on Saturday."],
      ["Ich möchte heute mitkommen.", "Bugün ben de gelmek istiyorum.", "I'd like to come along today."],
    ],
    choice: [
      ["Der Film fängt um neun Uhr ___.", ["an", "auf", "aus"], t("anfangen (başlamak): fängt ... an.", "anfangen (to start): fängt ... an.")],
      ["Ich ___ dich heute Abend an.", ["rufe", "anrufe", "rufen"], t("'an' sona gitti; ortada yalnızca 'rufe' kalır.", "'an' is at the end, so only 'rufe' stays here.")],
      ["Kannst du bitte das Fenster ___?", ["zumachen", "machst zu", "mach zu"], t("Modal fiille mastar birleşik kalır: zumachen.", "With a modal verb the infinitive stays together: zumachen.")],
      ["Wann stehst du am Sonntag ___?", ["auf", "an", "ein"], t("aufstehen (kalkmak): stehst ... auf.", "aufstehen (to get up): stehst ... auf.")],
    ],
    blank: [
      ["Er ___ am Freitag ein. (einkaufen)", "kauft", t("'ein' sonda; çekilen kısım: kauft.", "'ein' is at the end; the conjugated part is 'kauft'.")],
      ["Wir laden unsere Nachbarn ___. (einladen)", "ein", t("einladen: ayrılan parça sona gider.", "einladen: the first part goes to the end.")],
      ["Ich muss morgen früh ___. (aufstehen)", "aufstehen", t("'muss' ile mastar bütün kalır.", "With 'muss' the infinitive stays whole.")],
      ["Der Bus ___ gleich ab. (abfahren)", "fährt", t("'abfahren' 'er' ile: fährt ... ab.", "'abfahren' with 'er': fährt ... ab.")],
    ],
    translate: [
      [t("Her gün saat altıda kalkarım.", "I get up at six o'clock every day."), "Ich stehe jeden Tag um sechs Uhr auf.", t("aufstehen: 'auf' cümlenin sonuna gider.", "aufstehen: 'auf' goes to the end.")],
      [t("Beni ara!", "Call me!"), "Ruf mich an!", t("Emirde de ayrılır: Ruf ... an!", "It also separates in commands: Ruf ... an!")],
    ],
  },
  de_modals: {
    title: t("Modal fiiller: können, müssen, wollen", "Modal verbs: können, müssen, wollen"),
    explanation: t(
      "Modal fiiller istek, zorunluluk, izin ve yetenek anlatır. Modal fiil ikinci sırada çekilir, asıl fiil mastar olarak en sona gider:\n- Ich kann heute nicht kommen.\nAnlamları: können (-ebilmek), müssen (zorunda olmak), dürfen (izinli olmak), sollen (-mesi beklenmek), wollen (istemek), möchten (kibarca istemek).\n'ich' ve 'er/sie/es' aynıdır ve ek almaz: ich kann, er kann; ich muss, sie muss; ich will, er will.\nDikkat: 'nicht müssen' gerek yok demektir; yasak için 'nicht dürfen' kullanılır.",
      "Modal verbs express ability, necessity, permission and wishes. The modal verb is conjugated in second place and the main verb goes to the end as an infinitive:\n- Ich kann heute nicht kommen.\nMeanings: können (can), müssen (must), dürfen (be allowed to), sollen (be supposed to), wollen (want), möchten (would like).\n'ich' and 'er/sie/es' are the same and take no ending: ich kann, er kann; ich muss, sie muss; ich will, er will.\nCareful: 'nicht müssen' means 'don't have to'; for 'must not' use 'nicht dürfen'.",
    ),
    examples: [
      ["Ich kann gut schwimmen.", "İyi yüzebilirim.", "I can swim well."],
      ["Wir müssen jetzt gehen.", "Şimdi gitmemiz gerekiyor.", "We have to go now."],
      ["Darf ich hier parken?", "Buraya park edebilir miyim?", "May I park here?"],
      ["Er will Arzt werden.", "O doktor olmak istiyor.", "He wants to become a doctor."],
      ["Möchten Sie etwas trinken?", "Bir şey içmek ister misiniz?", "Would you like something to drink?"],
    ],
    choice: [
      ["Sie ___ sehr gut kochen.", ["kann", "kannt", "könnt"], t("Tekil 'sie' ile ek yok: kann.", "No ending with singular 'sie': kann.")],
      ["Ich muss heute lange ___.", ["arbeiten", "arbeite", "gearbeitet"], t("Asıl fiil sonda ve mastardır.", "The main verb is at the end in the infinitive.")],
      ["Hier ist Rauchen verboten. Du ___ hier nicht rauchen.", ["darfst", "dürfen", "darf"], t("Yasak: nicht dürfen; 'du' ile 'darfst'.", "Not allowed: nicht dürfen; with 'du' it is 'darfst'.")],
      ["___ ihr mitkommen?", ["Wollt", "Will", "Wollen"], t("'ihr' ile: wollt.", "With 'ihr': wollt.")],
    ],
    blank: [
      ["___ du mir helfen? (können)", "Kannst", t("'du' ile: kannst.", "With 'du': kannst.")],
      ["Er ___ zum Arzt gehen. (müssen)", "muss", t("'er' ile ek yok: muss.", "No ending with 'er': muss.")],
      ["Wir ___ ein Haus kaufen. (wollen)", "wollen", t("'wir' ile mastarla aynı: wollen.", "With 'wir' it looks like the infinitive: wollen.")],
      ["Ich möchte einen Tee ___. (trinken)", "trinken", t("Asıl fiil mastar olarak sonda.", "The main verb is an infinitive at the end.")],
    ],
    translate: [
      [t("Bugün gelemem.", "I can't come today."), "Ich kann heute nicht kommen.", t("'kann' ikinci sırada, 'kommen' sonda.", "'kann' is second, 'kommen' at the end.")],
      [t("Şimdi çalışmam gerekiyor.", "I have to work now."), "Ich muss jetzt arbeiten.", t("Zorunluluk: müssen; asıl fiil sonda.", "Necessity: müssen; the main verb is at the end.")],
    ],
  },
  de_perfekt: {
    title: t("Geçmişi anlatmak: Perfekt", "Talking about the past: Perfekt"),
    explanation: t(
      "Konuşurken geçmiş zaman için Perfekt kullanılır: haben ya da sein (ikinci sırada) + Partizip II (en sonda).\n- Ich habe gestern gearbeitet.\n- Wir sind nach Hause gegangen.\nPartizip: düzenli fiiller ge-...-t (gemacht, gekauft), düzensizler ge-...-en (gegangen, getrunken). -ieren ile bitenler ve be-/ver- ile başlayanlar ge- almaz: telefoniert, bezahlt.\nsein, bir yerden bir yere hareket ve durum değişikliği bildiren fiillerle kullanılır: gehen, fahren, kommen, fliegen, aufstehen; ayrıca bleiben ve sein. Diğer fiillerin çoğu haben alır.",
      "In conversation Germans use the Perfekt for the past: haben or sein (second place) + past participle (at the end).\n- Ich habe gestern gearbeitet.\n- Wir sind nach Hause gegangen.\nParticiples: regular verbs ge-...-t (gemacht, gekauft), irregular verbs ge-...-en (gegangen, getrunken). Verbs in -ieren and verbs with be-/ver- take no ge-: telefoniert, bezahlt.\nUse sein with movement from one place to another and with changes of state: gehen, fahren, kommen, fliegen, aufstehen; also bleiben and sein. Most other verbs take haben.",
    ),
    examples: [
      ["Ich habe einen Kaffee getrunken.", "Bir kahve içtim.", "I drank a coffee."],
      ["Wir sind gestern ins Kino gegangen.", "Dün sinemaya gittik.", "We went to the cinema yesterday."],
      ["Hast du schon gegessen?", "Yemek yedin mi?", "Have you eaten yet?"],
      ["Sie ist zu Hause geblieben.", "O evde kaldı.", "She stayed at home."],
      ["Er hat die Rechnung bezahlt.", "Hesabı o ödedi.", "He paid the bill."],
    ],
    choice: [
      ["Ich ___ gestern nach Köln gefahren.", ["bin", "habe", "bist"], t("Bir yere gitmek: sein. 'ich' ile 'bin'.", "Going somewhere: sein. With 'ich' it is 'bin'.")],
      ["Wir haben am Abend Musik ___.", ["gehört", "gehören", "hören"], t("Düzenli Partizip: ge-hör-t.", "Regular participle: ge-hör-t.")],
      ["___ du den Film gesehen?", ["Hast", "Bist", "Hat"], t("'sehen' haben alır; 'du' ile 'hast'.", "'sehen' takes haben; with 'du' it is 'hast'.")],
      ["Sie ist um sechs Uhr ___.", ["aufgestanden", "aufgesteht", "aufstehen"], t("Ayrılabilen fiilde ge- ortaya girer: auf-ge-standen.", "In separable verbs ge- goes in the middle: auf-ge-standen.")],
    ],
    blank: [
      ["Was hast du am Wochenende ___? (machen)", "gemacht", t("Düzenli fiil: ge-mach-t.", "Regular verb: ge-mach-t.")],
      ["Meine Eltern ___ mit dem Zug gekommen. (haben / sein)", "sind", t("'kommen' hareket bildirir: sein; çoğulda 'sind'.", "'kommen' is movement: sein; plural 'sind'.")],
      ["Ich habe ein neues Handy ___. (kaufen)", "gekauft", t("Düzenli fiil: ge-kauf-t.", "Regular verb: ge-kauf-t.")],
      ["Er ___ zwei Stunden telefoniert. (haben / sein)", "hat", t("'telefonieren' hareket bildirmez: haben; 'er' ile 'hat'.", "'telefonieren' is not movement: haben; with 'er' it is 'hat'.")],
    ],
    translate: [
      [t("Dün çok çalıştım.", "I worked a lot yesterday."), "Ich habe gestern viel gearbeitet.", t("haben + gearbeitet; Partizip en sonda.", "haben + gearbeitet; the participle is at the end.")],
      [t("Eve gittik.", "We went home."), "Wir sind nach Hause gegangen.", t("'gehen' sein ile: wir sind ... gegangen.", "'gehen' takes sein: wir sind ... gegangen.")],
    ],
  },
};
