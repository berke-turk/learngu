# 09 · Kelime kartlarında "Yazarak çalış" modu

**Durum:** ✅ Yapıldı (14 Ara 2026) · **Öncelik:** Orta · **Süre:** ~1,5 gün · **Bağımlılık:** yok

## Sorun

- Kartlar şu an yalnızca **tanıma** çalıştırıyor: kelimeyi görürsün, anlamını hatırlamaya çalışırsın, "Anlamını göster"e basıp kendini puanlarsın.
- Puan kullanıcının dürüstlüğüne kalıyor ve **yazım** hiç çalışılmıyor. Kelimeyi tanıyıp yazamamak (*recieve*, *definately*) yazma ve iş yazışmalarında en sık sorunlardan biri.
- Hatırlayarak yazmak (aktif geri çağırma), tanımaktan daha kalıcı öğretir. Sosyal medyada popüler olan "resme bak, kelimeyi yaz, sonra cümleyi yaz" oyunları da bu yüzden işe yarıyor.

## Çözüm

Kartlar ekranına ikinci bir mod: **Kartla** (bugünkü) / **Yazarak**. Seçim `localStorage`'da saklanır. Aynı kuyruk, aynı FSRS ve aynı "kelime" bloğu süresi kullanılır; yalnızca kartın sorulma biçimi değişir.

### 1. Bir kartın akışı

1. **İpucu:** kelimenin ana dildeki anlamı (`back`) büyük yazıyla. Varsa üstünde emoji (🌸, 🔴, ❄️, 🚲). Altında harf sayısı kadar boş kutu (`_ _ _ _ _`); çok kelimeli ifadelerde boşluklar görünür.
2. **Kelimeyi yaz:** ilk deneme **renksiz**: kutular dolunca (ya da Enter) kontrol edilir. Böylece gerçek yazım hatası (*recieve*) yakalanır; harf harf renk verilseydi kullanıcı hatayı anında düzeltir, hiçbir şey öğrenilmezdi.
   - Doğruysa "Doğru!" ve kelime okunur.
   - Yanlışsa **düzeltme** adımı: doğru harfler kutularda soluk görünür, üzerine yazarsın; burada harf harf yeşil/kırmızı geri bildirim var.
   - **İpucu düğmeleri:**
     - 🔊 Kelimeyi dinle (ipucu sayılır).
     - 💡 Sıradaki harfi aç.
     - Bilmiyorum: kelimeyi gösterir ve bir kez yazdırır.
   - Kelime tamamlanınca kendiliğinden seslendirilir (sesli okuma açıksa).
3. **Cümleyi yaz:** kartın örnek cümlesi sesli okunur. Kelimenin geçtiği yer boş görünür: *Snow is ____.* Cümlenin **tamamını** dinleyerek yazarsın, aynı harf harf geri bildirimle.
   - 🔊 tekrar ve 🐢 yavaş (Kokoro `speed: 0.75`, `/api/tts` zaten destekliyor) düğmeleri var.
   - Bu adım dikte pratiği; FSRS puanını değiştirmez. Örnek cümle yoksa atlanır.
   - "Cümleyi atla" her zaman var; çok kartlık bir tekrarda her cümleyi yazmak yorabilir.
4. **Puan:** sistem bir puan önerir ve 1–4 düğmeleri sonraki tekrar süreleriyle (`intervals`) birlikte gösterilir. Önerilen puan vurgulu gelir; Enter onu seçer, kullanıcı başka bir düğmeye de basabilir.

| Durum | Önerilen puan |
|---|---|
| Hatasız, ipucusuz | 3 İyi (çok hızlıysa, ör. < 1,5 sn/harf, 4 Kolay) |
| 1–2 yanlış harf, ya da dinleme / 1 harf ipucu | 2 Zor |
| "Bilmiyorum" ya da harflerin yarısından fazlası ipucuyla açıldı | 1 Tekrar |

### 2. Eşanlamlı sorunu

- Ana dildeki anlamdan İngilizceye giderken birden çok doğru cevap olabilir (ör. *büyük* → *big* / *large*).
- Kutucuk sayısı ve ilk harf bunu büyük ölçüde çözer.
- Yine de kullanıcı farklı bir kelime yazıp yanlış alırsa (yazım hatası değilse) "**Benim cevabım da doğru**" düğmesi çıkar. Puan 3 İyi önerilir ve yazım hatası kaydedilmez. (Ayrıca kaydedilmiyor; gerekirse 05 kapsamında eklenir.)
- Yapay zekâya sorulmaz: bu mod hızlı ve internetsiz kalmalı.

### 3. Emoji (kartlarda yeni alan)

- `Card.emoji String?`
  - `null`: henüz sorulmadı.
  - `""`: bu kelime için uygun emoji yok.
  - `"🌸"`: emoji var.
- `CardSchema`'ya `emoji` alanı: "Kelime somutsa (renk, hayvan, yiyecek, nesne, hava durumu…) onu açıkça gösteren TEK bir emoji; soyutsa ya da emin değilsen boş dize."
- Sunucu doğrular: tek bir grafem olmalı ve `\p{Extended_Pictographic}` içermeli; değilse `""` kaydedilir. Yanlış emoji yanlış öğretir: *bank* için 🏦 doğru, *bark* için 🌳 tartışmalı. Prompt "emin değilsen boş bırak" diye açıkça söyler.
- **Eski kartlar:** Yazarak moda ilk geçişte, `emoji` alanı `null` olan kartlar arka planda 8'erli gruplar halinde doldurulur (`POST /api/cards/emoji`); ekranda "N kart için resim seçiliyor…" görünür.
  - Yeni görev `cards.emoji`; yerel modelde kelime başına ~1 sn.
  - Kullanıcı beklemez; emoji gelene kadar kart emojisiz gösterilir.

### 4. Hata kaydı

- Kullanıcının **ilk denemede** yazdığı yanlış biçim (*recieve*) bir `Mistake` olarak kaydedilir: `type: "spelling"`, `source: "cards"`, `original: "recieve"`, `corrected: "receive"`.
- Açıklama yapay zekâsız, arayüz dilinde bir şablondan gelir: "Doğru yazım: receive".
- Böylece "En sık 5 hata türü" listesine yazım hataları da girer ve ders motoru (son günlerin en zayıf konusu) yazımı da hesaba katar.
- Yalnızca 1–2 harf farkı olan yazımlar kaydedilir. Tamamen farklı bir kelime yazım hatası değildir, bilmemektir; o da puanda zaten "Tekrar" olarak yer alır.
- Cümle adımı hata kaydetmez: canlı geri bildirimli olduğu için "ilk denemede yazılan biçim" yoktur.

### 5. Karşılaştırma kuralları (tek yerde, saf fonksiyon)

`lib/typing.ts`, istemci ve sunucunun ortak kullanacağı saf fonksiyonlar:

- `normalize()`: büyük/küçük harf, tipografik kesme (`’` → `'`) ve tireler eşitlenir. Cümlede noktalama ve çoklu boşluk karşılaştırmaya katılmaz, ama ekranda doğru haliyle gösterilir.
- `compareTyped(expected, typed)`: her harf için `correct | wrong | pending`.
- `isSpellingSlip(expected, typed)`: Damerau-Levenshtein mesafesi ≤ 2 ve uzunluğun yarısından az mı?
- `suggestRating({ wrongLetters, hints, usedAudio, gaveUp, msPerLetter })`.
- `clozeSentence(example, front)`: örnek cümlede kelimenin geçtiği yeri bulup boşluk yapar.
  - Çekimli biçimleri de bulur: *deploy* → *deployed / deploys / deploying*; *have a look* → *had a look*. Basit kural: aynı kökle başlayan en uzun eşleşme.
  - Bulamazsa cümle adımında boşluk gösterilmez, cümle yine dikte edilir.

### 6. Mobil

- Giriş alanında `autoCapitalize="none"`, `autoCorrect="off"`, `spellCheck={false}`, `autoComplete="off"`. Telefon klavyesinin otomatik düzeltmesi oyunu bozar.
- Telefonda ekran klavyesi açıkken ipucu ve kutucuklar görünür kalmalı: kart üstte, kompakt düzen.

## Dokunulacak dosyalar

| Dosya | Değişiklik |
|---|---|
| `prisma/schema.prisma` + yeni geçiş `..._card_emoji` | `Card.emoji String?` |
| `lib/prompts/card.ts` | `CardSchema` → `emoji` alanı ve prompt kuralı |
| `lib/cards.ts` | `addCard` emojiyi doğrulayıp kaydeder; `toDTO` emojiyi döndürür; `reviewCard`'a isteğe bağlı `typing` bilgisi (hata kaydı için); `fillMissingEmoji(limit)` |
| `lib/card-types.ts` | `CardDTO.emoji` |
| `lib/typing.ts` (yeni) | Karşılaştırma, puan önerisi, cloze; saf fonksiyonlar |
| `app/api/cards/[id]/review/route.ts` | Gövde: `{ rating, typing?: { typed, hints, usedAudio, synonym } }` |
| `app/api/cards/emoji/route.ts` (yeni) | `POST` → `fillMissingEmoji(10)`, kalan sayıyı döndürür |
| `app/cards/cards-client.tsx` | Mod seçici; mevcut görünüm `FlipCard` bileşenine ayrılır |
| `app/cards/typing-card.tsx` (yeni) | Yazarak çalış bileşeni (adımlar, harf kutuları, ipuçları, puan önerisi) |
| `lib/ai-log.ts` | `AITask` → `"cards.emoji"` |
| `lib/i18n/messages/en.ts`, `tr.ts` | `cards.typing` bölümü |
| `docs/Learngu-*.pdf`, README | Kılavuzlara bir paragraf (sonra) |

## Uygulama sırası

1. `lib/typing.ts` ve birim testleri (08 yoksa geçici bir `tsx` betiğiyle): `normalize`, `compareTyped`, `isSpellingSlip`, `clozeSentence` (çekimli biçimler, çok kelimeli ifadeler), `suggestRating`.
2. Geçiş + `CardSchema.emoji` + `addCard` doğrulaması. Yerel modelle 20 kelimelik bir deneme (somut/soyut karışık): yanlış emoji oranı kabul edilebilir mi?
3. `TypingCard` bileşeni; önce yalnızca kelime adımı, sonra cümle adımı.
4. Puan önerisi + review gövdesindeki `typing` bilgisi + `spelling` hata kaydı.
5. Eski kartlar için emoji doldurma.
6. i18n (en/tr), mobil kontrol, kılavuz ve README güncellemesi.

## Bitti sayılır

- Kartlar ekranında Kartla/Yazarak seçimi var ve seçim hatırlanıyor.
- Yazarak modda kelime ve cümle adımları harf harf geri bildirimle çalışıyor; ipuçları, dinleme ve yavaş dinleme çalışıyor.
- Önerilen puan tablodaki kurallara uyuyor; kullanıcı değiştirebiliyor ve FSRS buna göre planlıyor.
- *recieve* gibi bir yazım `spelling` hatası olarak kaydediliyor; İlerleme ekranındaki hata listesinde görünüyor.
- Yeni kartlar uygun olduğunda emojiyle geliyor, soyut kelimelerde emoji yok. Eski kartlar arka planda dolduruluyor.
- Telefonda otomatik düzeltme araya girmiyor.
- Türkçe ve İngilizce arayüzde bütün metinler çevrili; `tsc` ve lint temiz.
- Test kullanıcı verisini korur: önce `prisma/dev.db` yedeklenir; test sırasında eklenen kartlar, hatalar ve AiCall satırları sonra silinir.

## Uygulama notları

- `lib/typing.ts` için 8 grup birim testi şimdilik geçici bir `tsx` betiğiyle çalıştırıldı. Test altyapısı (08) gelince oraya taşınmalı.
- Düzensiz fiillerde ("take ownership" → "took ownership") cümlede boşluk açılamaz; cümle tamamen görünür ve yine dikte edilir.
- Yazarak modda kart açılınca kelime **okunmaz** (cevabı söylemiş olur). 🔊 "Dinle" ipucu sayılır.
- Puan adımında Enter önerilen puanı, 1–4 diğerlerini seçer. Kartla moddaki kısayollar yazarak modda kapalı.
- **Örnek cümlenin çevirisi** (`Card.exampleTr`, ana dilde; "Tr" eki tarihsel): dikte sırasında cümlenin altında, puan ekranında ve Kartla modda anlam açılınca görünür. Yeni kartlarda kart üretici (`cards.draft`) yazar; eski kartları emojiyle birlikte `enrichCards` tamamlar (`POST /api/cards/enrich`, görev `cards.enrich`, kartlar ekranı açılınca iki modda da arka planda). Ana dil Türkçe değilken Türkçe sızan çeviri kaydedilmez.

- **Kelimelerim listesi** (`/cards/words`, kartlar ekranındaki "📚 Kelimelerim (N)" bağlantısı): bütün kartlar; arama, durum süzgeci (yeni / öğreniliyor / öğrenildi / sık unutulan: 2+ kez), sıralama. Seçilen kartlar "Şimdi tekrar et" ile `due = şimdi` yapılıp tekrar sırasına alınır (`POST /api/cards/requeue`; FSRS erken tekrarı destekler, yeni kartlara dokunulmaz). Satırdan anlam / örnek / çeviri düzeltilir (`PATCH /api/cards/[id]`); örnek değişip çeviri verilmezse çeviri yeniden üretilir.

## Bilerek dışarıda bırakılanlar

- **Gerçek resimler:** telif ve boyut sorunu, internet gerektirir. Emoji yeterli ve internetsiz.
- **Süreli yarış / WPM skoru:** oyunlaştırma güzel ama öğrenme hedefinden uzaklaştırır. İleride ayrı bir "pratik" ekranı olabilir.
- **Eşanlamlıyı yapay zekâyla kontrol etme:** her tuşta değil, yalnızca "Benim cevabım da doğru"ya basılınca kaydedilir. Veri birikince (05) değerlendirilir.
