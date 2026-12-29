import type { Scenario } from "@/lib/scenarios";

/**
 * Senaryoların hedef dile göre açılış cümleleri (İngilizcesi lib/scenarios.ts `opener`).
 * Rol tanımı (setting) İngilizce kalır; koç prompt'u yeri ve adları o dilin konuşulduğu bir yere
 * uyarlamasını söyler (lib/prompts/target.ts settingNote). Hitap rolün gerektirdiği gibidir:
 * yabancılara, görevlilere vous/вы/Sie/u; arkadaş ve iş arkadaşlarına tu/ты/du/je.
 */
const OPENERS: Record<string, Record<string, string>> = {
  fr: {
    job_interview: "Bonjour, merci d'être là aujourd'hui ! Vous pouvez commencer par vous présenter un peu ?",
    daily_standup:
      "Bonjour tout le monde ! On commence. Qu'est-ce que tu as fait hier, et qu'est-ce qui est prévu pour toi aujourd'hui ?",
    code_review:
      "Salut, j'ai laissé quelques commentaires sur ta pull request. Tu as une minute pour qu'on les regarde ensemble ?",
    one_on_one: "Merci d'avoir pris le temps. Alors, comment ça se passe pour toi cette semaine ?",
    small_talk: "Salut ! Toi aussi, tu viens prendre un café ? C'était comment, ton week-end ?",
    apartment_rental: "Allô, ici Sophie Lambert. Vous appelez pour l'appartement de la rue des Lilas, c'est ça ?",
    doctor: "Bonjour, asseyez-vous, je vous en prie. Qu'est-ce qui vous amène aujourd'hui ?",
    free_talk: "Salut ! De quoi tu as envie de parler aujourd'hui ?",
    introduce_yourself: "Salut ! Moi, c'est Lucie. Enchantée ! Tu t'appelles comment ?",
    coffee_shop: "Bonjour, bienvenue ! Qu'est-ce que je vous sers ?",
    restaurant: "Bonsoir et bienvenue ! Une table pour une personne, ou vous attendez quelqu'un ?",
    supermarket: "Bonjour ! Vous trouvez ce que vous cherchez, ou je peux vous aider ?",
    clothes_shopping:
      "Bonjour ! N'hésitez pas si vous avez besoin d'aide. Vous cherchez quelque chose en particulier ?",
    asking_directions: "Oh, bonjour ! Vous avez l'air de chercher quelque chose. Je peux vous aider ?",
    pharmacy: "Bonjour, qu'est-ce que je peux faire pour vous ?",
    hairdresser: "Bonjour, entrez, installez-vous ! Alors, qu'est-ce qu'on fait aujourd'hui ?",
    phone_appointment: "Bonjour, cabinet dentaire du Sourire, Claire à l'appareil. Que puis-je faire pour vous ?",
    public_transport: "Bonjour, vous allez où aujourd'hui ?",
    airport_checkin: "Bonjour ! Votre passeport, s'il vous plaît. Vous partez pour quelle destination aujourd'hui ?",
    passport_control: "Bonjour. Passeport, s'il vous plaît. Quel est le motif de votre visite ?",
    hotel_checkin: "Bonsoir, bienvenue à l'hôtel des Berges ! Vous avez une réservation chez nous ?",
    hotel_complaint:
      "Bonjour, je suis le responsable de service. On m'a dit qu'il y avait un problème avec votre chambre ?",
    taxi: "Bonjour ! Je vous emmène où ?",
    lost_luggage:
      "Bonjour, je suis désolé pour votre valise. Je peux voir votre carte d'embarquement et votre étiquette bagage ?",
    car_rental: "Bonjour ! Vous avez une réservation chez nous, ou vous voulez louer une voiture aujourd'hui ?",
    tourist_info: "Bonjour et bienvenue ! Qu'est-ce que je peux faire pour vous ? C'est votre première visite ici ?",
    bank_account: "Bonjour, asseyez-vous. Vous souhaitez ouvrir un compte chez nous, c'est bien ça ?",
    city_registration: "Bonjour. Vous avez un rendez-vous ? Dites-moi ce dont vous avez besoin aujourd'hui.",
    phone_contract: "Bonjour ! Vous cherchez un nouveau forfait, ou un nouveau téléphone ?",
    repair_request: "Allô, Colin à l'appareil. Ah, bonjour ! Tout va bien dans l'appartement ?",
    flatmate: "Salut ! Tu as une minute ? Je me disais qu'on pourrait parler de l'organisation de l'appart.",
    gym_membership: "Salut, bienvenue ! Tu veux t'inscrire à la salle ?",
    police_report: "Bonjour, qu'est-ce que je peux faire pour vous ? Asseyez-vous, je vous en prie.",
    language_school: "Bonjour, bienvenue dans notre école ! Un de nos cours vous intéresse ?",
    tech_interview:
      "Bonjour, je m'appelle Rachid. Aujourd'hui, j'aimerais qu'on conçoive un petit système ensemble. On y va ? Commençons par un raccourcisseur d'URL. Comment vous vous y prendriez ?",
    hr_offer:
      "Bonjour ! Bonne nouvelle : l'équipe a beaucoup aimé votre entretien, et nous aimerions vous faire une offre. Vous avez quelques minutes pour qu'on voie les détails ?",
    sprint_planning:
      "Bon, on planifie le prochain sprint. On commence par la nouvelle page de connexion. Tu penses que ça va prendre combien de temps ?",
    client_demo:
      "Bonjour ! On a hâte de voir le nouveau tableau de bord. Quand vous voulez, montrez-nous ce que vous avez préparé.",
    production_incident:
      "Salut, on a un incident. L'API de paiement renvoie des erreurs 500. Tu peux jeter un œil aux logs ? Qu'est-ce que tu vois ?",
    onboarding_buddy:
      "Salut, bienvenue dans l'équipe ! Moi, c'est Julie, je vais t'accompagner cette semaine. Comment ça se passe, ce premier jour ?",
    performance_review: "Merci pour ce moment. Commençons par toi : quelle est ta plus grande réussite cette année ?",
    meetup_networking: "Salut ! Super présentation, non ? Moi, c'est Daniel, au fait. Qu'est-ce qui t'amène ici ?",
    asking_for_help: "Ça n'a pas l'air d'aller. Qu'est-ce qui se passe ?",
    weekend_plans: "Salut ! Tu as des projets pour le week-end ? J'ai vraiment envie de sortir de chez moi.",
    birthday_party: "Salut ! Je crois qu'on ne se connaît pas. Moi, c'est Jacques. Tu connais Sarah comment ?",
    movies_series: "Bon, il me faut une nouvelle série. Qu'est-ce que tu regardes en ce moment ?",
    football_match: "Tu as vu ça ? Il y avait clairement penalty ! Tu es pour quelle équipe ce soir ?",
    first_date: "Salut ! Ça fait plaisir de se voir enfin en vrai. Tu as trouvé l'endroit facilement ?",
    travel_stories: "Alors, c'est quoi le plus beau voyage que tu aies jamais fait ? Je veux tout savoir !",
    hobbies_club: "Salut ! Alors, qu'est-ce que tu aimes faire pendant ton temps libre ?",
    food_cooking: "Je fais à dîner ce soir et je manque d'idées. C'est quoi ton plat préféré ?",
    debate:
      "Bon, petite question : tu trouves que le télétravail, c'est mieux que le bureau ? J'ai un avis très tranché là-dessus !",
  },
  ru: {
    job_interview: "Здравствуйте, спасибо, что пришли! Расскажите, пожалуйста, немного о себе.",
    daily_standup: "Всем доброе утро! Давайте начнём. Какие у тебя были задачи вчера и что в планах на сегодня?",
    code_review: "Привет, я оставил пару комментариев к твоему пул-реквесту. Есть минутка их обсудить?",
    one_on_one: "Спасибо за время. Ну, как у тебя дела на этой неделе?",
    small_talk: "Привет! Тоже за кофе? Как прошли выходные?",
    apartment_rental: "Алло, это Светлана Морозова. Вы звоните насчёт квартиры на Липовой улице, да?",
    doctor: "Доброе утро, присаживайтесь. Что вас беспокоит?",
    free_talk: "Привет! О чём хочешь поговорить сегодня?",
    introduce_yourself: "Привет! Я Лена. Очень приятно! Как тебя зовут?",
    coffee_shop: "Здравствуйте, добро пожаловать! Что вам предложить?",
    restaurant: "Добрый вечер, добро пожаловать! Столик на одного или вы кого-то ждёте?",
    supermarket: "Здравствуйте! Вы всё нашли или вам помочь?",
    clothes_shopping: "Здравствуйте! Если нужна помощь, скажите. Вы ищете что-то конкретное?",
    asking_directions: "Ой, здравствуйте! Вы, кажется, что-то ищете. Вам помочь?",
    pharmacy: "Здравствуйте, чем могу помочь?",
    hairdresser: "Здравствуйте, проходите, садитесь! Ну, что будем делать сегодня?",
    phone_appointment: "Доброе утро, стоматология «Улыбка», Ирина, слушаю вас. Чем могу помочь?",
    public_transport: "Здравствуйте, куда едете сегодня?",
    airport_checkin: "Доброе утро! Ваш паспорт, пожалуйста. Куда вы летите сегодня?",
    passport_control: "Добрый день. Паспорт, пожалуйста. Какова цель вашего визита?",
    hotel_checkin: "Добрый вечер, добро пожаловать в гостиницу «Набережная»! У вас есть бронь?",
    hotel_complaint: "Здравствуйте, я дежурный менеджер. Мне сказали, что у вас проблема с номером?",
    taxi: "Здравствуйте! Куда едем?",
    lost_luggage:
      "Здравствуйте, очень жаль, что так вышло с вашим багажом. Можно ваш посадочный талон и багажную бирку?",
    car_rental: "Здравствуйте! У вас есть бронь или вы хотите взять машину сегодня?",
    tourist_info: "Здравствуйте, добро пожаловать в наш город! Чем могу помочь? Вы у нас впервые?",
    bank_account: "Доброе утро, присаживайтесь. Вы хотите открыть у нас счёт, верно?",
    city_registration: "Доброе утро. Вы записаны на приём? Скажите, пожалуйста, что вам нужно сегодня.",
    phone_contract: "Здравствуйте! Ищете новый тариф или новый телефон?",
    repair_request: "Алло, Николай слушает. А, здравствуйте! В квартире всё в порядке?",
    flatmate: "Привет! Есть минутка? Я подумал, что нам стоит обсудить, как мы всё организуем в квартире.",
    gym_membership: "Привет, добро пожаловать! Хочешь записаться в зал?",
    police_report: "Здравствуйте, чем могу помочь? Присаживайтесь, пожалуйста.",
    language_school: "Здравствуйте, добро пожаловать в нашу школу! Вас интересует какой-нибудь из наших курсов?",
    tech_interview:
      "Здравствуйте, меня зовут Рамиль. Сегодня давайте вместе спроектируем небольшую систему. Готовы? Начнём с сервиса сокращения ссылок. Как бы вы к этому подошли?",
    hr_offer:
      "Здравствуйте! Отличные новости: вы очень понравились команде, и мы хотим сделать вам предложение. Есть пара минут обсудить детали?",
    sprint_planning:
      "Так, давайте планировать следующий спринт. Первая задача — новая страница входа. Как думаешь, сколько времени это займёт?",
    client_demo: "Здравствуйте! Нам очень интересно посмотреть новый дашборд. Как будете готовы, показывайте.",
    production_incident:
      "Слушай, у нас инцидент. API оплаты отдаёт пятисотые ошибки. Можешь глянуть логи? Что там видно?",
    onboarding_buddy:
      "Привет, добро пожаловать в команду! Я Женя, на этой неделе я буду тебе помогать. Как ощущения в первый день?",
    performance_review: "Спасибо, что зашли. Давайте начнём с вас: чем вы больше всего гордитесь в этом году?",
    meetup_networking: "Привет! Отличный доклад, правда? Я, кстати, Даниил. А что тебя сюда привело?",
    asking_for_help: "Что-то не получается? Что случилось?",
    weekend_plans: "Привет! Есть планы на выходные? Очень хочется куда-нибудь выбраться из дома.",
    birthday_party: "Привет! Кажется, мы не знакомы. Я Саша. Откуда ты знаешь Сару?",
    movies_series: "Так, мне нужен новый сериал. Что ты сейчас смотришь?",
    football_match: "Нет, ну это же явный пенальти! За кого ты сегодня болеешь?",
    first_date: "Привет! Так приятно наконец встретиться вживую. Место легко было найти?",
    travel_stories: "Ну что, какое у тебя было самое лучшее путешествие? Хочу знать всё!",
    hobbies_club: "Привет! Чем ты любишь заниматься в свободное время?",
    food_cooking: "Я сегодня готовлю ужин, и у меня совсем нет идей. Какое твоё любимое блюдо?",
    debate:
      "Так, быстрый вопрос: как думаешь, работать из дома лучше, чем в офисе? У меня на этот счёт очень твёрдое мнение!",
  },
  de: {
    job_interview: "Guten Tag, schön, dass Sie heute da sind! Können Sie sich am Anfang kurz vorstellen?",
    daily_standup: "Guten Morgen zusammen! Fangen wir an. Woran hast du gestern gearbeitet, und was steht heute bei dir an?",
    code_review:
      "Hey, ich habe ein paar Kommentare zu deinem Pull Request geschrieben. Hast du kurz Zeit, sie zusammen durchzugehen?",
    one_on_one: "Danke, dass du dir Zeit nimmst. Und, wie läuft es bei dir diese Woche?",
    small_talk: "Hey! Holst du dir auch einen Kaffee? Wie war dein Wochenende?",
    apartment_rental: "Guten Tag, Sabine Keller hier. Sie rufen wegen der Wohnung in der Lindenstraße an, richtig?",
    doctor: "Guten Morgen, nehmen Sie bitte Platz. Was führt Sie heute zu mir?",
    free_talk: "Hallo! Worüber möchtest du heute sprechen?",
    introduce_yourself: "Hi! Ich bin Lucie. Freut mich! Wie heißt du?",
    coffee_shop: "Hallo, herzlich willkommen! Was darf es heute sein?",
    restaurant: "Guten Abend und herzlich willkommen! Ein Tisch für eine Person, oder erwarten Sie noch jemanden?",
    supermarket: "Hallo! Finden Sie alles, oder kann ich Ihnen beim Suchen helfen?",
    clothes_shopping: "Hallo! Sagen Sie gern Bescheid, wenn Sie Hilfe brauchen. Suchen Sie etwas Bestimmtes?",
    asking_directions: "Oh, hallo! Sie sehen aus, als würden Sie etwas suchen. Kann ich Ihnen helfen?",
    pharmacy: "Guten Tag, wie kann ich Ihnen helfen?",
    hairdresser: "Hallo, kommen Sie rein und nehmen Sie Platz! Also, was machen wir heute?",
    phone_appointment: "Guten Morgen, Zahnarztpraxis Sonnenschein, Grün am Apparat. Was kann ich für Sie tun?",
    public_transport: "Guten Tag, wohin möchten Sie heute fahren?",
    airport_checkin: "Guten Morgen! Ihren Reisepass, bitte. Wohin fliegen Sie heute?",
    passport_control: "Guten Tag. Ihren Pass, bitte. Was ist der Grund für Ihren Aufenthalt?",
    hotel_checkin: "Guten Abend, willkommen im Hotel am Ufer! Haben Sie bei uns reserviert?",
    hotel_complaint: "Guten Tag, ich bin hier der diensthabende Manager. Es gibt ein Problem mit Ihrem Zimmer, habe ich gehört?",
    taxi: "Guten Tag! Wohin darf ich Sie bringen?",
    lost_luggage:
      "Guten Tag, das mit Ihrem Koffer tut mir leid. Darf ich bitte Ihre Bordkarte und den Gepäckabschnitt sehen?",
    car_rental: "Hallo! Haben Sie bei uns reserviert, oder möchten Sie heute ein Auto mieten?",
    tourist_info: "Hallo und willkommen in unserer Stadt! Wie kann ich Ihnen helfen? Sind Sie zum ersten Mal hier?",
    bank_account: "Guten Morgen, nehmen Sie bitte Platz. Sie möchten bei uns ein Konto eröffnen, richtig?",
    city_registration: "Guten Morgen. Haben Sie einen Termin? Was kann ich heute für Sie tun?",
    phone_contract: "Hallo! Suchen Sie einen neuen Tarif oder ein neues Handy?",
    repair_request: "Hallo, Kramer hier. Ach, guten Tag! Ist mit der Wohnung alles in Ordnung?",
    flatmate: "Hey! Hast du kurz Zeit? Ich dachte, wir könnten mal besprechen, wie wir die Sachen in der WG organisieren.",
    gym_membership: "Hey, willkommen! Möchtest du dich bei uns im Fitnessstudio anmelden?",
    police_report: "Guten Tag, wie kann ich Ihnen helfen? Bitte, nehmen Sie Platz.",
    language_school: "Hallo, willkommen in unserer Schule! Interessieren Sie sich für einen unserer Kurse?",
    tech_interview:
      "Hallo, ich bin Raj. Heute möchte ich mit Ihnen zusammen ein kleines System entwerfen. Sind Sie bereit? Beginnen wir mit einem URL-Shortener. Wie würden Sie das angehen?",
    hr_offer:
      "Hallo! Gute Nachrichten: Das Team war begeistert von Ihnen, und wir möchten Ihnen ein Angebot machen. Haben Sie ein paar Minuten, um die Details zu besprechen?",
    sprint_planning:
      "Okay, planen wir den nächsten Sprint. Als Erstes kommt die neue Login-Seite. Was denkst du, wie lange brauchen wir dafür?",
    client_demo:
      "Guten Tag! Wir sind schon sehr gespannt auf das neue Dashboard. Wenn Sie so weit sind, zeigen Sie uns gern, was Sie vorbereitet haben.",
    production_incident:
      "Hey, wir haben einen Ausfall. Die Checkout-API wirft lauter 500er-Fehler. Kannst du mal in die Logs schauen? Was siehst du?",
    onboarding_buddy:
      "Hi, willkommen im Team! Ich bin Jenny und helfe dir diese Woche beim Einstieg. Wie fühlst du dich an deinem ersten Tag?",
    performance_review: "Danke, dass du da bist. Fangen wir mit dir an: Worauf bist du dieses Jahr am meisten stolz?",
    meetup_networking: "Hey! Das war ein toller Vortrag, oder? Ich bin übrigens Daniel. Was bringt dich hierher?",
    asking_for_help: "Hey, du siehst aus, als kämst du gerade nicht weiter. Was ist los?",
    weekend_plans: "Hey! Hast du am Wochenende schon was vor? Ich muss unbedingt mal wieder raus.",
    birthday_party: "Hi! Ich glaube, wir kennen uns noch nicht. Ich bin Jakob. Woher kennst du Sarah?",
    movies_series: "Okay, ich brauche eine neue Serie. Was schaust du gerade?",
    football_match: "Hast du das gesehen? Das war doch ganz klar ein Elfmeter! Für wen bist du heute Abend?",
    first_date: "Hi! Schön, dass wir uns endlich persönlich treffen. Hast du gut hergefunden?",
    travel_stories: "Also, was war die schönste Reise deines Lebens? Ich will alles hören!",
    hobbies_club: "Hallo! Und, was machst du gern in deiner Freizeit?",
    food_cooking: "Ich koche heute Abend und brauche noch Ideen. Was ist dein Lieblingsgericht?",
    debate:
      "Okay, kurze Frage: Findest du es besser, von zu Hause zu arbeiten als im Büro? Ich habe da eine ganz klare Meinung!",
  },
  nl: {
    job_interview: "Hallo, fijn dat u er vandaag bent! Kunt u zich om te beginnen even kort voorstellen?",
    daily_standup:
      "Goedemorgen allemaal! Laten we beginnen. Waar heb je gisteren aan gewerkt, en wat staat er vandaag op je planning?",
    code_review: "Hé, ik heb een paar opmerkingen bij je pull request gezet. Heb je even tijd om ze samen door te nemen?",
    one_on_one: "Fijn dat je even tijd hebt. En, hoe gaat het deze week met je?",
    small_talk: "Hé! Ga jij ook koffie halen? Hoe was je weekend?",
    apartment_rental: "Goedemiddag, met Sabine Keller. U belt over het appartement in de Lindestraat, klopt dat?",
    doctor: "Goedemorgen, gaat u zitten. Waarmee kan ik u helpen?",
    free_talk: "Hallo! Waar wil je het vandaag over hebben?",
    introduce_yourself: "Hoi! Ik ben Lucy. Leuk je te ontmoeten! Hoe heet jij?",
    coffee_shop: "Hallo, welkom! Wat mag het zijn vandaag?",
    restaurant: "Goedenavond en welkom! Een tafel voor één persoon, of verwacht u nog iemand?",
    supermarket: "Hallo! Kunt u alles vinden, of kan ik u helpen met zoeken?",
    clothes_shopping: "Hallo! Laat het gerust weten als u hulp nodig hebt. Zoekt u iets speciaals?",
    asking_directions: "O, hallo! U ziet eruit alsof u iets zoekt. Kan ik u helpen?",
    pharmacy: "Goedemiddag, waarmee kan ik u helpen?",
    hairdresser: "Hallo, kom binnen en ga lekker zitten! Zo, wat gaan we vandaag doen?",
    phone_appointment: "Goedemorgen, tandartspraktijk De Glimlach, u spreekt met Grace. Waarmee kan ik u helpen?",
    public_transport: "Goedemiddag, waar wilt u vandaag naartoe?",
    airport_checkin: "Goedemorgen! Mag ik uw paspoort, alstublieft? Waar vliegt u vandaag naartoe?",
    passport_control: "Goedemiddag. Uw paspoort, alstublieft. Wat is de reden van uw bezoek?",
    hotel_checkin: "Goedenavond, welkom in Hotel aan de Rivier! Heeft u bij ons gereserveerd?",
    hotel_complaint: "Goedemiddag, ik ben de dienstdoende manager. Ik hoor dat er een probleem is met uw kamer?",
    taxi: "Goedemiddag! Waar mag ik u naartoe brengen?",
    lost_luggage: "Goedemiddag, wat vervelend van uw koffer. Mag ik uw instapkaart en uw bagagelabel zien?",
    car_rental: "Hallo! Heeft u bij ons gereserveerd, of wilt u vandaag een auto huren?",
    tourist_info: "Hallo en welkom in onze stad! Hoe kan ik u helpen? Bent u hier voor het eerst?",
    bank_account: "Goedemorgen, gaat u zitten. U wilt bij ons een rekening openen, klopt dat?",
    city_registration: "Goedemorgen. Heeft u een afspraak? Wat kan ik vandaag voor u doen?",
    phone_contract: "Hallo! Zoekt u een nieuw abonnement of een nieuwe telefoon?",
    repair_request: "Hallo, met Kramer. Ah, goedemiddag! Is alles in orde met het appartement?",
    flatmate: "Hé! Heb je even? Ik dacht, misschien kunnen we bespreken hoe we de dingen in huis regelen.",
    gym_membership: "Hé, welkom! Wil je je inschrijven bij onze sportschool?",
    police_report: "Goedemiddag, waarmee kan ik u helpen? Gaat u zitten.",
    language_school: "Hallo, welkom op onze school! Heeft u interesse in een van onze cursussen?",
    tech_interview:
      "Hallo, ik ben Raj. Vandaag wil ik samen met u een klein systeem ontwerpen. Bent u er klaar voor? Laten we beginnen met een URL-shortener. Hoe zou u dat aanpakken?",
    hr_offer:
      "Hallo! Goed nieuws: het team was erg enthousiast over u, en we willen u graag een aanbod doen. Heeft u een paar minuten om de details door te nemen?",
    sprint_planning:
      "Oké, laten we de volgende sprint plannen. Als eerste komt de nieuwe loginpagina. Hoelang denk je dat we daarvoor nodig hebben?",
    client_demo:
      "Goedemiddag! We zijn heel benieuwd naar het nieuwe dashboard. Als u er klaar voor bent, laat ons dan maar zien wat u hebt voorbereid.",
    production_incident:
      "Hé, we hebben een storing. De checkout-API geeft steeds 500-fouten. Kun jij even in de logs kijken? Wat zie je?",
    onboarding_buddy:
      "Hoi, welkom in het team! Ik ben Jenny en ik help je deze week op weg. Hoe voel je je op je eerste dag?",
    performance_review: "Fijn dat je er bent. Laten we met jou beginnen: waar ben je dit jaar het meest trots op?",
    meetup_networking: "Hé! Dat was een goede presentatie, hè? Ik ben trouwens Daniel. Wat brengt jou hier?",
    asking_for_help: "Hé, het lijkt erop dat je vastzit. Wat is er aan de hand?",
    weekend_plans: "Hé! Heb je al plannen voor het weekend? Ik moet er echt even uit.",
    birthday_party: "Hoi! Volgens mij kennen we elkaar nog niet. Ik ben Jack. Waar ken jij Sarah van?",
    movies_series: "Oké, ik heb een nieuwe serie nodig. Wat kijk jij op dit moment?",
    football_match: "Zag je dat? Dat was toch duidelijk een strafschop! Voor wie ben jij vanavond?",
    first_date: "Hoi! Wat leuk om je eindelijk in het echt te zien. Kon je het makkelijk vinden?",
    travel_stories: "Vertel, wat is de mooiste reis die je ooit hebt gemaakt? Ik wil alles horen!",
    hobbies_club: "Hoi! En, wat doe je graag in je vrije tijd?",
    food_cooking: "Ik kook vanavond en ik heb nog geen idee wat. Wat is jouw lievelingsgerecht?",
    debate:
      "Oké, korte vraag: vind jij thuiswerken beter dan werken op kantoor? Ik heb daar een heel duidelijke mening over!",
  },
};

/** Senaryonun hedef dildeki ilk cümlesi; çevirisi yoksa İngilizcesi. */
export function scenarioOpener(scenario: Scenario, target: string): string {
  return OPENERS[target]?.[scenario.id] ?? scenario.opener;
}

/** Testler için: bir hedef dilde açılışı eksik senaryolar. */
export function missingOpeners(ids: string[], target: string): string[] {
  return target === "en" ? [] : ids.filter((id) => !OPENERS[target]?.[id]);
}
