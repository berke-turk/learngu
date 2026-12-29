# 10 · Yerel profiller, çoklu hedef dil ve alfabe farkı

15 Ara 2026 · Durum: **1. aşama yapıldı** (yerel profiller). **Fransızca (2. aşama) ve Rusça + Kiril alfabe kursu (3. aşama) beta olarak açıldı; Almanca 22 Ara 2026'da beta olarak eklendi (cihaz sesiyle).** Diğer diller plan.

### Beta durumu (15 Ara 2026)

| | Fransızca | Rusça |
|---|---|---|
| Dil paketi (`lib/prompts/target.ts`) | ✅ koç, ipucu, kart, çeviri, ders, okuma | ✅ aynısı |
| Hata türleri (`lib/mistake-types.ts`) | ✅ `fr_*` (13) | ✅ `ru_*` (11) |
| Senaryo açılışları (`lib/scenario-openers.ts`) | ✅ 52/52 | ✅ 52/52 |
| Seviye | kendin seç (`app/placement/self-level-client.tsx`) | kendin seç |
| Ses | cihaz sesi (speechSynthesis fr-FR) | cihaz sesi (ru-RU) |
| Yazma | aksan çubuğu, aksan unutmak yazım hatası | ЙЦУКЕН ekran klavyesi, Latin → Kiril (`lib/translit.ts`) |
| Alfabe | gerekmez | `/alphabet`: 33 harf, 6 adım, ilerleme tarayıcıda (profil başına) |
| Arayüz | "Beta" rozeti (profil, ana sayfa) ve "sorun bildir" notu | aynısı |

Beta'dan çıkmak için: dile özel seviye testi bankası, Kokoro Fransızca sesi (espeak-ng ile fonem; onay gerekiyor), Rusça için Piper sesi, gerçek kullanıcı geri bildirimiyle örnek/prompt düzeltmeleri. Küçük yerel model (Qwen3 8B) bu dillerde İngilizceden daha çok hata yapıyor (yanlış anlam, gereksiz düzeltme); Claude API ile kalite belirgin şekilde daha iyi.

## Hedef

Bir bilgisayarda bir aile ya da birkaç dil öğrenen tek kişi:

- "Berke · İngilizce", "Berke · Fransızca", "Bilal · Fransızca" gibi profiller açılabilsin.
- Profillerde parola olmasın.
- Her profilin kartları, hataları, dersleri, seviyesi ve serisi ayrı olsun.
- Yapay zekâ modeli ve ses dosyaları ortak kalsın; bir kere indirilsin.

Sonra öğrenilen dil de seçilebilsin (bugün hep İngilizce). Latin alfabesi dışındaki diller (Rusça Kiril, Japonca kana, Arapça) için yazma, okuma ve ses sorunları çözülsün.

İleride, şimdi değil:
- Profili dosyaya kaydedip başka bilgisayara taşımak.
- Bulutta eşitlemek.

1. aşamanın veri yapısı buna hazır: profil kendi başına bir birim ve bütün verisi `profileId` ile bağlı.

---

## 1. aşama · Yerel profiller (yapıldı)

**Veri modeli** (`prisma/schema.prisma`, geçiş `20261215021450_profiles`):
- **`Profile`:** artık tek satır değil (`id` otomatik artıyor). Yeni alanlar: `name`, `avatar` (tek emoji), `targetLanguage` (varsayılan `en`), `lastUsedAt`. Seviye, seri, günlük hedef ve seviye testi zaten profildeydi.
- **Profile bağlanan tablolar:** `Card`, `Mistake`, `StudySession`, `Conversation`, `Lesson` ve `Reading` tablolarına `profileId` eklendi (`onDelete: Cascade`, profil silinince verisi de silinir). Kart tekilliği `front` yerine `(profileId, front)` oldu: iki profil aynı kelimeyi ayrı ayrı çalışabilir. Gün ve blok tekilliği `(profileId, date, block)` oldu.
- **Cihaza ait kalanlar:** `AiCall` ve `AiLabel` (eğitim verisi) ile `settings.json` (model, ses, API anahtarı).
- **Geçiş:** mevcut bütün veri 1 numaralı profile taşınır. Şemada `profileId` için varsayılan değer yok; yeni bir kayıtta unutulursa tür denetimi yakalar, kayıt sessizce yanlış profile yazılmaz.

**Aktif profil** (`lib/profile.ts`):
- Tarayıcı çerezinde durur (`lg_profile`, httpOnly, 1 yıl). Böylece telefondan bağlanan başka bir aile üyesi kendi profilini seçebilir.
- **`getProfile()` / `getProfileId()`:** bütün kütüphane kodu bunları kullanır. Çerez yoksa ya da silinmiş bir profili gösteriyorsa en son kullanılan profile döner.
- **Proxy** (`proxy.ts`): profil çerezi olmayan sayfa isteğini `/api/profiles/auto` adresine yollar. Hiç profil yoksa oluşturma ekranı açılır. Tek profil varsa o sessizce seçilir; tek kişilik kullanımda hiçbir şey değişmez. Birden çok profil varsa "Kim çalışıyor?" ekranı gelir.
- **Güvenlik:** her sorgu `profileId` ile süzülür. Başka profilin kartını ya da sohbetini açma ve silme 404 döner (Prisma P2025 → `notFound`).

**Ekranlar:**
- **`/profiles`:** profil kartları (avatar, ad, "Türkçe → İngilizce", seviye, kelime sayısı, seri), "Profil ekle", "Düzenle".
- **Form:** ad, avatar, ana dil, öğrenilecek dil. Henüz hazır olmayan diller "yakında" diye görünür ve seçilemez.
- **Silme:** kaç kart ve dersin silineceğini söyleyen bir onay ister.
- **Bugün ekranı:** logonun yanında profil düğmesi (avatar, ad, hedef dil rozeti) var; tıklayınca profil değiştirilir.
- **Bayrak yerine dil kodu rozeti** (`components/lang-badge.tsx`): Windows bayrak emojilerini harf olarak gösterir ("GB").

**İlk açılış sırası:** profil (ad + ana dil; arayüz dili buradan gelir) → kurulum (model) → seviye testi.

---

## 2. aşama · Latin alfabeli hedef diller (Fransızca, İspanyolca, İtalyanca, Portekizce)

Bu diller yalnızca "İngilizce" yazan yerleri dil paketine bağlayarak açılabilir. Paketler `lib/target-languages.ts` dosyasında.

**Yapılacaklar:**
1. **Prompt'lar** (`lib/prompts/*`): "English tutor", "in English" gibi 11 sabit ifade `target.name` ile değişir. Düzeltme türleri (`mistakeTypes`: present_perfect, articles…) dile özeldir: her dil için kendi konu listesi gerekir. Fransızcada "accord du participe", "subjonctif" gibi konular var, İngilizcedeki present perfect yok.
2. **İçerik bankaları:** 52 konuşma senaryosunun açılış cümlesi (`lib/scenarios.ts`), seviye testinin 30 sorusu (`lib/placement.ts`) ve okuma konuları İngilizce. Senaryoların konusu ortak kalır; açılış cümlesi model tarafından hedef dilde üretilir ya da önceden çevrilip saklanır. Seviye testi her dil için ayrı soru bankası ister. İlk sürümde test yerine "seviyeni kendin seç" gösterilebilir.
3. **Ses** (`lib/tts.ts`): Kokoro'nun Fransızca (`f`), İspanyolca (`e`), İtalyanca (`i`) ve Portekizce (`p`) sesleri var. Ses seçimi profilin hedef diline göre yapılır.
4. **Yazarak çalış** (`lib/typing.ts`): aksanlar için kural gerekir. "école" yerine "ecole" yazmak yanlış değil yazım hatası sayılmalı (`normalizeChar` dile göre). İspanyolcada ñ ve ¿¡, Fransızcada œ var; klavyede kolay yazılamayan harfler için kutuların altında küçük bir harf çubuğu (é è ê à ç ñ …) gösterilir.
5. **Konuşma tanıma:** tarayıcının ses tanıma dili (`recognition.lang`) hedef dile göre ayarlanır.
6. **Almanca:** Kokoro'da Almanca ses yok, ayrı bir ses motoru gerekir (aşağıdaki "Ses motoru" bölümü).

**Bitti sayılır:** "Berke · Fransızca" profili açılıyor; ders, kart, okuma ve sohbet Fransızca geliyor; açıklamalar Türkçe; sesler Fransızca; yazarak çalışırken aksan unutmak yazım hatası olarak kaydediliyor.

---

## 3. aşama · Farklı alfabeler (Kiril, kana, hangıl, Arap)

Sorun yalnızca "ekranda başka harf" değil. Dört ayrı parça etkileniyor; her birinin çözümü ayrı.

### a) Okumak: önce alfabe, sonra kelime
Rusçaya yeni başlayan biri "привет" kelimesini okuyamaz. Bu yüzden A1'den önce bir **alfabe adımı** gerekiyor (`alphabetCourse: true`):
- **Harf kartları:** her harf bir kart: büyük harf, küçük harf, sesi (TTS) ve tanıdık bir örnek ("Д — д, d gibi: да"). Mevcut FSRS motoru aynen kullanılır, yalnızca kart türü `letter` olur.
- **Grup grup öğretim:** önce Latin harflerine benzeyen ve aynı okunan harfler (А, К, М, О, Т), sonra "sahte arkadaşlar" (В = v, Н = n, Р = r, С = s), en sonra yeni şekiller (Ж, Ш, Щ, Ы).
- **Bitiş:** harflerin çoğu "öğrenildi" durumuna gelince kelime kartları açılır.
- **Japonca:** önce hiragana (46), sonra katakana. Kanji alfabe adımına girmez, kelimeyle birlikte öğrenilir.

**Okunuş (romanization) yardımı:** yeni başlayana kelimenin üstünde ya da altında Latin harfli okunuşu gösterilir (`привет` → *privet*, `ありがとう` → *arigatō*). Seviye ilerledikçe azaltılır: A1'de hep, A2'de üzerine gelince, B1'den sonra hiç. Okunuşu model üretmez, kural tabanlı bir dönüştürücü üretir: Kiril için tablo, Japonca için kana tablosu, Çince için pinyin sözlüğü. Böylece yapay zekâ hatası olmaz.

### b) Yazmak: klavye sorunu
Kullanıcının bilgisayarında Rusça klavye düzeni olmayabilir. "Yazarak çalış" için üç yol var; ayar profil başına:
1. **Çeviriyle yazma (varsayılan):** kullanıcı Latin harflerle yazar ("privet"), kutular anında Kiril'e çevirir ("привет"). Kullanılacak tablo: GOST 7.79 ya da yaygın "translit". Belirsiz durumlar için ("sh" → ш, "shch" → щ) en uzun eşleşme önce denenir.
2. **Ekran klavyesi:** kutuların altında hedef alfabenin harfleri çıkar; dokunarak ya da tıklayarak yazılır. Telefonda en kolay yol bu.
3. **Sistem klavyesi:** kullanıcı Rusça düzeni kendi açmışsa doğrudan yazar; hiçbir dönüşüm yapılmaz.

Japonca ve Çincede bunun karşılığı giriş yöntemi (IME): romaji → kana (`wanakana` gibi küçük bir kitaplık) ve pinyin → karakter. İlk sürümde Japonca kartlar kana ile çalışılır, kanji yalnızca gösterilir.

**Karşılaştırma kuralları dile özel** (`normalizeChar`): Rusçada ё ile е eşit sayılır (günlük yazıda ё çoğu zaman yazılmaz). Japoncada tam genişlik ile yarım genişlik karakterler eşitlenir. Arapçada hareke (ünlü işaretleri) yok sayılır.

### c) Ekranda göstermek
- **Yazı tipi:** Plus Jakarta Sans'ta Kiril ve Japonca harf yok. Hedef dil metinleri için yedek yazı tipi gerekir: Noto Sans (Kiril, Yunan), Noto Sans JP, Noto Sans Arabic. Yalnızca o profil seçildiğinde yüklenir.
- **Sağdan sola:** Arapça ve İbranice için hedef dildeki metin `dir="rtl"` ile gösterilir. Arayüz soldan sağa kalır, yalnızca hedef dilin metni döner. Karışık satırlar için `dir="auto"` kullanılır.
- **Kelime bölme:** Japonca ve Çincede boşluk yok. Seç-çevir balonu, boşluk doldurma (`clozeSentence`) ve kelime vurgulama `\p{L}+` ile değil `Intl.Segmenter(lang, { granularity: "word" })` ile bölmeli.

### d) Ses ve konuşma tanıma
- **Kokoro'da olan:** Japonca (`j`), Çince (`z`), Hintçe (`h`).
- **Kokoro'da olmayan:** Rusça, Korece, Arapça, Almanca. Bunlar için ikinci bir yerel ses motoru gerekir. **Piper** küçük modellerle (~60 MB) bu dillerin hepsini destekliyor ve çevrimdışı çalışıyor. Yeni paket ve model indirmesi gerektiği için onay ister.
- **Konuşma tanıma:** planlanan Whisper (rapor 06) çok dilli; hedef dil koduyla çağrılır.

### Yapay zekâ modeli
Qwen3-8B; Rusça, Japonca, Çince, Fransızca, İspanyolca ve Almancada iyi. Korece ve Arapçada daha zayıf. Kalite kontrolündeki yazı sistemi denetimi (`lib/prompts/lang.ts`) hedef dile göre genişletilir: Rusça ders isterken Latin harfli cevap gelirse hata sayılır.

---

## Hangi dil ne zaman açılır

| Dil | Yazı | Ses (Kokoro) | Klavye | Alfabe adımı | Aşama |
|---|---|---|---|---|---|
| İngilizce | Latin | var | doğrudan | yok | ✅ açık |
| Fransızca | Latin + aksan | var (espeak-ng gerekli; şimdilik cihaz sesi) | doğrudan + harf çubuğu | yok | 🧪 beta |
| İspanyolca, İtalyanca, Portekizce | Latin + aksan | var | doğrudan + harf çubuğu | yok | 2 |
| Almanca | Latin + ä ö ü ß | **yok** (şimdilik cihaz sesi; Piper) | doğrudan + harf çubuğu | yok | 🧪 beta |
| Felemenkçe | Latin + é ë ï | **yok** (şimdilik cihaz sesi; Piper) | doğrudan + harf çubuğu | yok | 🧪 beta (30 Ara 2026) |
| Japonca | kana + kanji | var | romaji → kana | hiragana, katakana | 3 |
| Çince | Han | var | pinyin | yok (pinyin tonları) | 3 |
| Rusça | Kiril | **yok** (şimdilik cihaz sesi; Piper) | translit / ekran klavyesi | Kiril | 🧪 beta |
| Korece | Hangıl | **yok** (Piper) | romanizasyon / ekran klavyesi | Hangıl | 3 |
| Arapça | Arap, sağdan sola | **yok** (Piper) | ekran klavyesi | Arap harfleri | 3 |

Bir dil yalnızca paketinin bütün alanları doldurulup test edildiğinde `available: true` yapılır. O zamana kadar profil formunda "yakında" olarak görünür. Yeni açılan diller `beta: true` ile gelir: arayüzde "Beta" rozeti ve uyarı notu görünür.

## Onay gerektiren adımlar
- Piper ses motoru ve ses modelleri (Almanca, Rusça, Korece, Arapça).
- `wanakana` (Japonca kana dönüştürme) ve Noto yazı tipleri.
