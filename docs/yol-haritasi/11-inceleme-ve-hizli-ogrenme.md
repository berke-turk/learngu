# 11 · Proje incelemesi ve hızlı öğrenme programı

22 Ara 2026 · Bütün kod baştan sona okundu. Bu dosya bulguları ve yapılanları tutar.

## Almanca eklenmiş miydi?

Hayır. Almanca yalnızca **ana dil** (açıklama dili) olarak vardı. Öğrenilecek dil olarak `available: false` ile "yakında" görünüyordu: prompt paketi, hata türleri ve senaryo açılışları yoktu.

## Bulunan hatalar

| # | Sorun | Yer | Etki |
|---|---|---|---|
| 1 | Dinleme metni her dilde İngilizce Kokoro sesiyle okunuyordu | `hooks/use-passage-player.ts` | Fransızca ve Rusça metinler İngilizce telaffuzla geliyordu |
| 2 | Seviye, seviye testinden sonra hiç değişmiyordu | `lib/lesson.ts`, `lib/reading.ts` | "A2 → B1 %0" aylarca aynı kalıyordu |
| 3 | Günün konusu hep en yüksek puanlı hata türüydü | `lib/lesson.ts` | Aynı konu her gün üst üste gelebiliyor, müfredat hiç ilerlemiyordu |
| 4 | Hatalar kaydediliyor ama öğrenciye bir daha sorulmuyordu | `Mistake` tablosu | En değerli tekrar malzemesi kullanılmıyordu |
| 5 | Başka bir web sitesi yerel sunucuya istek yollayabiliyordu; API adresi değişince kayıtlı anahtar korunuyordu | `proxy.ts`, `lib/setup.ts` | Kötü niyetli bir sayfa API anahtarını kendi adresine yönlendirebilirdi |
| 6 | Boşluk onarımı `\w` kullanıyordu (yalnızca ASCII) | `lib/lesson-quality.ts` | Rusça hiç onarılmıyor, "groß" gibi kelimeler yanlış kesiliyordu |
| 7 | Örnek cümlede kelime artikeliyle aranıyordu | `lib/typing.ts` | "le parapluie" kartı "un parapluie" cümlesinde bulunamıyor, cevap açıkta kalıyordu |
| 8 | "Bu cevap da doğru." sabit Türkçeydi; sohbet kutusunda "in English", rozette "→ EN" sabitti | `lib/lesson.ts`, `speak-client.tsx` | Yanlış dilde arayüz |
| 9 | OpenAI uyumlu API'lerde hız sınırı ve kredi hatası "JSON şemasına uymadı" diye görünüyordu; mesajlar hep "Claude" diyordu | `lib/ai-openai.ts`, `lib/api-error.ts` | Kullanıcı sorunu anlayamıyordu |
| 10 | Dolu bir profilde öğrenilen dil değiştirilebiliyordu | `app/api/profiles/[id]` | İki dilin kartları, hataları ve seviyesi karışıyordu |
| 11 | Koyu tema yazılmış ama hiç açılmıyordu | `app/layout.tsx` | Ölü kod |
| 12 | Soru çıkarılmış derste sonuç yorumu sabit eşiğe (9, 7) bakıyordu | `lesson-client.tsx` | 8/8 yapan "birkaç noktaya dikkat" görüyordu |
| 13 | Hiç mesaj yazılmamış sohbetler listeyi dolduruyordu | `api/speak/conversations` | 50 boş sohbetten sonra eskiler görünmüyordu |
| 14 | İngilizce ana dil listesinde yoktu; tarayıcı dili listede olmayan herkes Türkçe arayüzle açılıyordu | `lib/languages.ts`, `lib/i18n/server.ts` | Ana dili İngilizce olan biri Almanca, Fransızca ya da Rusça öğrenemiyordu |
| 15 | Yerel model sohbette doğru cümleleri "düzeltiyor", yanlışı kaçırıyordu | `lib/coach.ts` | "mit Milch" → "mit der Milch" gibi yanlış bilgi |
| 16 | Üretilen Almanca derste doğru cevap şıklarda olmayabiliyordu | `lib/lesson.ts` | Yanlış cevap anahtarı |
| 17 | 0.2.1 kurulumu v0.2.0 etiketiyle yayımlanmış; güncelleyici etikete bakıyordu | `electron/updater.mjs` | 0.2.0 kullananlar 0.2.1'i hiç görmedi |
| 18 | ä ö ü ß ve é ç çubuğu ders ve sohbette görünmüyordu | `components/target-keys.tsx` | Bu harfler yazılamıyordu |
| 19 | `npm install`, SQLite paketini derlemeye kalkıyordu | `package-lock.json` | Visual Studio'su olmayan Windows'ta kaynaktan kurulum patlıyordu |

## Hızlı öğrenme programı

Dayandığı ilkeler: hatırlayarak tekrar (retrieval), aralıklı tekrar, konuları karıştırma (interleaving), aynı kelimeyi farklı bağlamda görme, üretim (yazma, konuşma) ve hızlı düzeltme.

1. **Gerçekçi günlük plan:** profil başına 20 / 45 / 90 / 180 dk. Kısa hedefte bloklar küçülmez, günlere dağıtılır; kelime tekrarı her gün vardır. Yeni kart sayısı da hedefe uyar (8 / 12 / 20 / 30).
2. **Temel kelimeler:** yeni başlayan boş kart destesiyle karşılaşmaz; en sık kelimeler onar onar eklenir.
3. **Hatalarını düzelt:** kendi hataların 1, 3, 7, 16, 35 gün arayla geri gelir; düzelttikçe o konunun zayıflık puanı düşer.
4. **Önerilen kart modu:** yeni kelimeyi önce tanırsın (kart), öğrenince üretirsin (yazarak).
5. **Yazma bloğu:** görev, cümle cümle düzeltme, yeniden yazma.
6. **Haftalık sınav:** kendi kelimelerin, hataların ve derslerinden; seviye yalnızca bu sınavla yükselir.
7. **Kelimeler bağlamda geri gelir:** okuma metni ve konuşma koçu, o hafta öğrendiğin kelimeleri kullanır.
8. **Tahmini varış:** son 14 günün temposuyla B2 tahmini.

## Topluluktan alınanlar (korayaclan)

PR'lardan: konuşma testini atlama (#2), boş kart yönlendirmesi (#3), "Bilmiyorum" düğmesi (#4), emoji kuralı ve harf rozeti (#5), API'de yeniden deneme (#6), ders ve okuma geçmişi (#7, #9), dokunmatik kaydırma (#8).

Alınmayanlar ve nedenleri:
- 3D kart çevirme (#8): karta dokunmak çevirdiği için metin seçilemiyor; "seç, dinle, çevir" bozuluyor.
- Gemini yoğunken başka modele geçme (#6): kullanıcının seçtiği model sessizce değişmemeli.
- Aynı senaryoda hep eski sohbete dönme (#9): yeni sohbet açılamıyor.

Android: cihaz içi veritabanı yaklaşımı onun sürümünden. Fark: `mobile/` ayrı ekran ve API kodu içermez, `app/` içindekileri çalıştırır.

## Yerel modelin Almancası

12 cümlelik küçük ölçümde (`tests/eval-correction.mts`) cümle denetçisi doğru cümlelerin 6/6'sını korudu, yanlışların 4/6'sını düzeltti; kaçan iki "haben/sein" hatası için kodla kesin kural eklendi (`lib/grammar-rules.ts`). Kural bu sete bakılarak yazıldığı için sonraki 12/12 sonucu genel başarı sayılmamalı.

Sonraki ölçüm (22 Aralık 2026, 17 cümle, ana dil Türkçe ve İngilizce): doğru cümlelerin 9/9'u korundu, yanlışların 8/8'i düzeldi.
Uygulama içinde aynı mektup ardı ardına denetletilince doğru "Passt dir vielleicht der Donnerstag?" cümlesi 6 denemenin 4'ünde
bozuluyordu; kural notu ve açıklamasız değişiklikte ikinci soru eklendikten sonra 10 denemede hiç bozulmadı. Yarıda kalan yerel
cevap da artık bir kez yeniden denenir. Sayılar küçük; açıklamalar hâlâ yanlış olabiliyor.

## Kalanlar

- Almanca, Fransızca ve Rusça için seviye testi bankası; Almanca içeriğin ana dili Almanca biri tarafından okunması.
- Telefonda gerçek cihaz denemesi, veri yedeği alma / geri yükleme.
- PDF kılavuzların yeni ekranlarla yenilenmesi.

- İspanyolca, İtalyanca, Portekizce, Japonca, Çince, Korece ve Arapça paketleri.
- Cihaz sesi yerine yerel ses (Piper): yeni model indirmesi gerekir (10). Masaüstünde sesli giriş (Whisper) yapıldı: [12](12-canli-konusma.md).
- Hatırlatma bildirimi (07): yeni paket gerekir.
