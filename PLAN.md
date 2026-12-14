# İngilizce Koçu – Uygulama Planı

8 Ara 2026

## Hedef ve kapsam

Uygulama, Türkçe konuşan bir yazılımcıyı A2/B1 seviyesinden yaklaşık 2,5–3 ayda B2 İngilizceye taşıyan kişisel bir yapay zekâ öğretmeni olacak. Günde 3 saat çalışmayla toplam yaklaşık 200–250 saat hedefleniyor. C1 bundan sonraki aşama.

- **Kullanıcı:** Tek kişi (uygulamayı kendi bilgisayarında çalıştıran kişi). Hesap sistemi, çoklu kullanıcı ve ödeme yok.
- **Odak:** Genel İngilizce değil, yurt dışında yazılımcı olarak çalışmak için gereken İngilizce: mülakat, standup, kod incelemesi, e-posta, günlük hayat.
- **Öğretim dili:** Kurallar ve hata açıklamaları Türkçe, pratik tamamen İngilizce.
- **Çalışma ortamı:** Lokalde çalışan web uygulaması. Telefondan da kullanılabilmesi için PWA olacak.

## Günlük program

Uygulama her gün 3 saatlik bir program sunar ve blokları sırayla açar. Kullanıcı bir bloğu bitirmeden sonrakine geçebilir ama ilerleme ekranında eksik blok görünür.

| Sıra | Blok | Süre (dk) | İçerik |
|---|---|---|---|
| 1 | Kelime tekrarı | 20 | Aralıklı tekrar kartları; dünkü hatalardan gelen kelimeler dahil |
| 2 | Ders | 30 | O gün en sık hata yapılan gramer konusu, Türkçe anlatım + 10 alıştırma |
| 3 | Dinleme + okuma | 40 | Seviyeye uygun metin ve sesli okuma, ardından anlama soruları; bilinmeyen kelime dokununca karta eklenir |
| 4 | Konuşma | 60 | Senaryolu sesli/yazılı sohbet, her cümlede anında düzeltme |
| 5 | Yazma | 30 | Kısa paragraf, e-posta veya ön yazı; düzeltme ve Türkçe açıklama |

Her pazar 6. blok olarak 30 dakikalık haftalık sınav eklenir.

## Özellikler

İlk sürüm (v1) 1–2 haftada bitecek ve hemen kullanılacak. v2 özellikleri v1 kullanılırken eklenecek.

### v1: ilk gün kullanılacak çekirdek

1. **Seviye testi:** İlk açılışta 20–25 dakikalık test: kelime, gramer, okuma ve 3 dakikalık konuşma. Sonuç: CEFR seviyesi (A2, B1 vb.) ve zayıf konuların listesi.
2. **Günlük ders:** Yapay zekâ, hata kayıtlarına bakarak o günün gramer konusunu seçer. Türkçe kısa anlatım, örnekler ve 10 alıştırma üretir.
3. **Konuşma koçu:** Senaryo seçilir (iş mülakatı, daily standup, kod incelemesi, ev kiralama, doktor vb.). Kullanıcı sesli veya yazılı cevap verir. Koç sohbeti sürdürür ve her cümle için düzeltilmiş hali, daha doğal söyleyişi ve hatanın türünü gösterir.
4. **Kelime kartları:** Aralıklı tekrar (FSRS veya SM-2). Kartlar koçla konuşma, ders ve okumadan otomatik eklenir. Her kartta İngilizce cümle içinde örnek, Türkçe anlam ve sesli okunuş vardır.
5. **İlerleme ekranı:** Günlük seri, toplam çalışma saati, öğrenilen kelime sayısı, en sık yapılan 5 hata türü.

### v2: sonra eklenecekler

- [x] Dinleme + okuma modülü (`/read`): seviyeye göre metin + 7 soru (3 dinleme, 4 okuma), denetçi ve soru bazında yeniden yazma, Kokoro ile paragraf paragraf sesli okuma (hız ayarı), önemli kelimeleri kartlara ekleme
- Yazma modülü (e-posta, ön yazı, LinkedIn mesajı)
- Haftalık sınav ve otomatik zorluk ayarı
- Teknik İngilizce: gerçek iş ilanı ve dokümantasyon okuma
- Telaffuz puanlama
- Hatırlatma bildirimleri (PWA push)

## Öğrenme motoru

Uygulamanın hızlı öğretmesini sağlayan şey bu döngü: her hata kaydedilir, ertesi günün içeriği bu hatalardan üretilir.

1. **Hata kaydı:** Konuşma, ders ve yazmadaki her düzeltme bir hata kaydı olarak saklanır: yanlış cümle, doğru cümle, hata türü (ör. present_perfect, articles, prepositions, word_order, vocabulary), tarih.
2. **Zayıf konu puanı:** Her hata türü için son 14 günün hata sayısı tutulur; yeni hatalar daha ağır sayılır. En yüksek puanlı konu o günün dersi olur.
3. **Kişiye özel içerik:** Ders, konuşma senaryosu ve kartlar üretilirken yapay zekâya kullanıcının seviyesi, en zayıf 3 konusu ve son öğrenilen 30 kelime verilir. Böylece içerik ne çok kolay ne çok zor olur.
4. **Aralıklı tekrar:** Kartlar FSRS algoritmasıyla planlanır (ts-fsrs paketi). Kullanıcı her kartı Tekrar / Zor / İyi / Kolay diye puanlar, sonraki tekrar tarihi buna göre hesaplanır. Günde en fazla 30 yeni kart.
5. **Seviye ölçümü:** Seviye testi başlangıç seviyesini verir. Haftalık sınav (v2) ve konuşma değerlendirmeleri seviyeyi günceller. Ekranda "B1 → B2: %45" gibi gösterilir.

## Teknik yapı

Tek kullanıcılı, lokalde çalışan bir Next.js uygulaması. Sunucu tarafı yapay zekâ çağrılarını yapar, API anahtarı tarayıcıya hiç gitmez.

| Katman | Seçim | Not |
|---|---|---|
| Framework | Next.js (App Router) + TypeScript | Ön yüz ve API route'ları tek projede |
| Arayüz | Tailwind CSS + shadcn/ui | Hızlı, mobil uyumlu bileşenler |
| Veritabanı | SQLite + Prisma | Lokal, kurulum gerektirmez; tek dosya |
| Yapay zekâ | Anthropic Claude API (@anthropic-ai/sdk) | Öğretmen, düzeltme, ders ve test üretimi; anahtar .env.local içinde |
| Yerel yapay zekâ (varsayılan) | Qwen3-8B GGUF + node-llama-cpp (GPU) | Ücretsiz; `.env.local` içinde `AI_PROVIDER=local` / `anthropic` ile Claude ile değiştirilebilir |
| Konuşmayı yazıya çevirme | Tarayıcının Web Speech API'si (SpeechRecognition, en-US) | Ücretsiz; en iyi Chrome'da çalışır. Yedek: OpenAI Whisper API |
| Sesli okuma | Kokoro-82M (kokoro-js, yerel, Apache 2.0) | Ücretsiz ve doğal; her senaryo karakterinin kendi sesi var. Yedek: Web Speech API (speechSynthesis) |
| Aralıklı tekrar | ts-fsrs | FSRS algoritması |
| Mobil | PWA (manifest + service worker) | Telefonda ana ekrana eklenir |

Telefondan kullanmak için bilgisayar ve telefon aynı Wi-Fi ağında olmalı; uygulama `http://<bilgisayar-ip>:3000` adresinden açılır. Mikrofon tarayıcıda HTTPS istediği için lokal ağda mkcert ile sertifika ya da ngrok/Cloudflare Tunnel kullanılır.

## Veri modeli

Altı tablo yeterli. Tek kullanıcı olduğu için userId alanı yok.

| Tablo | Amaç | Temel alanlar |
|---|---|---|
| Profile | Seviye ve ayarlar (tek satır) | cefrLevel, levelProgress (0–100), dailyGoalMinutes, streakDays, lastStudyDate |
| StudySession | Günlük çalışma kaydı | date, block (vocab / lesson / listening / speaking / writing / test), minutes, completed |
| Mistake | Hata kaydı | original, corrected, type, explanationTr, source (speaking / lesson / writing), createdAt |
| Card | Kelime kartı | front (kelime/ifade), back (Türkçe anlam), example, source, FSRS alanları (due, stability, difficulty, reps, lapses, state, lastReview) |
| Conversation | Konuşma oturumu | scenario, messages (JSON), score, feedbackSummary, createdAt |
| Lesson | Üretilen ders | date, topic, content (JSON: anlatım + örnekler + alıştırmalar), score |

## Yapay zekâ promptları

Her yapay zekâ çağrısı sabit bir JSON şeması döndürür; uygulama bu JSON'u parse edip veritabanına yazar. Promptlar `lib/prompts/` klasöründe ayrı dosyalarda durur.

### 1. Konuşma koçu (her kullanıcı mesajında)

- Sistem promptu: "Sen sabırlı bir İngilizce öğretmenisin. Kullanıcının seviyesi {cefrLevel}. Senaryo: {scenario}. Rolündeki kişi gibi kısa ve doğal cevap ver, seviyesine uygun kelimeler kullan. Her cevaptan sonra kullanıcının son mesajını değerlendir."
- Bağlama eklenir: seviye, en zayıf 3 konu, senaryo.
- Dönen JSON:

```json
{
  "reply": "Koçun İngilizce cevabı",
  "corrections": [
    {"original": "I am working here since 2024", "corrected": "I have been working here since 2024", "type": "present_perfect", "explanationTr": "'since' ile geçmişten bugüne süren durumlarda present perfect continuous kullanılır."}
  ],
  "betterVersion": "Daha doğal bir söyleyiş",
  "newWords": [{"word": "onboarding", "meaningTr": "işe alıştırma süreci", "example": "..."}]
}
```

### 2. Günlük ders üretici (günde bir kez)

- Girdi: seviye, o günün konusu (en yüksek zayıf konu puanı), son 30 kelime.
- Çıktı JSON: topic, explanationTr (en fazla 200 kelime), examples (5 cümle), exercises (10 adet; çoktan seçmeli, boşluk doldurma ve cümle çevirme karışık; her birinde answer ve explanationTr).

### 3. Seviye testi üretici ve değerlendirici

- Üretici: A1'den C1'e kadar karışık 30 soru (kelime, gramer, okuma) + 3 konuşma sorusu.
- Değerlendirici: cevapları ve konuşma metnini alır; cefrLevel, levelProgress, weakTopics döndürür.

### 4. Kart üretici

- Bir kelime ya da ifade alır; back (Türkçe anlam), seviyeye uygun bir example cümlesi döndürür.

## Ekranlar

Altı ekran var; telefonda alt menüden, bilgisayarda yan menüden geçilir.

| Ekran | Yol | Ne gösterir |
|---|---|---|
| Bugün | `/` | Günün 5 bloğu, her birinin durumu, seri ve kalan süre; "Başla" butonu sıradaki bloğu açar |
| Kelimeler | `/cards` | Sırası gelen kartın ön yüzü, çevirince arka yüz ve sesli okuma; 4 puanlama butonu |
| Ders | `/lesson` | Günün konusu, Türkçe anlatım, örnekler, alıştırmalar ve sonuç |
| Konuşma | `/speak` | Senaryo seçimi, sohbet balonları, mikrofon butonu; her mesajın altında açılır düzeltme kutusu |
| İlerleme | `/progress` | Seviye ve hedefe kalan yüzde, haftalık çalışma saatleri, en sık 5 hata türü, öğrenilen kelime sayısı |
| Seviye testi | `/placement` | İlk açılışta otomatik açılır; sonra istenince tekrar yapılabilir |

## Geliştirme adımları

Her adım ayrı bir görev; bir adım çalışır ve test edilir hale gelmeden sonrakine geçme.

- [x] 1. **Kurulum (~yarım gün):** Next.js + TypeScript + Tailwind + shadcn/ui projesi; Prisma + SQLite; "Veri modeli" bölümündeki 6 tablo; .env.local içinde ANTHROPIC_API_KEY; `lib/ai.ts` içinde JSON döndüren tek bir `callClaude(prompt, schema)` yardımcı fonksiyonu.
- [x] 2. **Konuşma koçu, yazılı (~1 gün):** /speak ekranı, senaryo listesi, sohbet, düzeltme kutusu; düzeltmeleri Mistake, yeni kelimeleri Card tablosuna yazma. En değerli özellik bu; ilk çalışan parça olsun.
- [x] 3. **Konuşma koçu, sesli (~yarım gün):** Mikrofon butonu (SpeechRecognition), koç cevabını sesli okuma (speechSynthesis).
- [x] 4. **Kelime kartları (~1 gün):** /cards ekranı, ts-fsrs ile planlama, günlük yeni kart sınırı.
- [x] 5. **Günlük ders (~1 gün):** Zayıf konu puanı hesabı, ders üretici prompt, /lesson ekranı, alıştırma hatalarını Mistake'e yazma.
- [x] 6. **Seviye testi (~1 gün):** /placement, test üretme ve değerlendirme, Profile'ı güncelleme.
- [x] 7. **Bugün ve İlerleme ekranları (~1 gün):** Günlük program, StudySession kayıtları, seri, grafikler.
- [ ] 8. **PWA ve telefon erişimi (~yarım gün):** Manifest, service worker, HTTPS tüneli; telefonda mikrofon testi.
  - Bilgisayar tarafı hazır: manifest, ikonlar, service worker, parola koruması, `TELEFON.md`.
  - Bekleyen: tünel kurulumu (Tailscale/Cloudflare), telefonda giriş, ana ekrana ekleme, mikrofon testi.

Toplam yaklaşık 6–7 iş günü. 2. adım biter bitmez uygulamayı kullanmaya başla; geri kalanını kullanırken ekle.

## Kendini eğiten yapı (veri çarkı)

Uzun vadeli hedef bu uygulamayı daha geniş kitleye yönelik ticari bir mobil uygulamaya, API'ye ve sunucuya dönüştürmek. O üründe dil öğretimi için eğitilmiş kendi modelimiz olacak.
O modelin hammaddesi bugünden toplanır: kullanım sırasında etiketli veri birikir, yerel model belli aralıklarla bu veriyle eğitilir ve eskisinden iyiyse onun yerine geçer.
Model kendi cevaplarıyla etiketsiz eğitilmez; yoksa kendi hatalarını pekiştirir.

Döngü:

1. **Kayıt:** Her yapay zekâ çağrısı `AiCall` tablosuna yazılır: görev, sistem promptu, geçmiş, girdi, çıktı, model, süre.
2. **Etiket:** `AiLabel`, bir çağrının iyi mi kötü mü olduğunu ve varsa doğru cevabı tutar. Kaynaklar:
   - **user:** 👍/👎, "Bu düzeltme yanlış", "Bu soru hatalı" işaretleri.
   - **rule:** kodun kesin tespitleri (aynı cevabı tekrarlama, değişiklik içermeyen düzeltme, cevabı şıklarda olmayan soru, sorunsuz biten ders).
   - **verifier:** doğrulayıcı modelin reddettiği düzeltmeler.
3. **Dışa aktarma:** `npm run dataset` komutu `data/dataset/` klasörüne üç dosya üretir: `sft.jsonl` (iyi örnekler), `dpo.jsonl` (doğru/yanlış cevap çiftleri) ve `eval.jsonl` (eğitime girmeyen sabit test kümesi).
4. **Eğitim:** Qwen3-8B üzerine QLoRA (Unsloth) ile ince ayar yapılır, sonra GGUF'a çevrilir. RTX 5070'in 12 GB belleği bunun için yeterli; eğitim uygulama kapalıyken çalışır.
5. **Değerlendirme:** Eski ve yeni model `eval.jsonl` üzerinde karşılaştırılır. Yeni model daha iyiyse `LOCAL_MODEL_PATH` yeni modele çevrilir.

Fazlar:

- [x] A. **Kayıt, etiket ve dışa aktarma:** `AiCall` ve `AiLabel` tabloları, otomatik kurallar, arayüzdeki geri bildirim düğmeleri, `npm run dataset`.
- [ ] B. **Öğretmen modeliyle etiketleme (isteğe bağlı, ücretli):** Claude etiketsiz çağrıları puanlar ve düzeltir.
  Claude çıktılarıyla model eğitmenin Anthropic kullanım koşullarına uygunluğu ticarileşmeden önce kontrol edilmeli; bu etiketler `source = "teacher"` ile ayrı tutulur ve varsayılan olarak dışa aktarılmaz.
- [ ] C. **Eğitim ve değerlendirme betikleri:** Python ortamı ve Unsloth kurulumu gerekir. Birkaç yüz etiketli örnek biriktikten sonra anlamlı olur.
- [ ] D. **Ticari sürüme taşıma:**
  - kullanıcı izni ve aydınlatma metni (KVKK/GDPR),
  - kişisel verilerin anonimleştirilmesi,
  - çok kullanıcılı şema (`userId`).

  Qwen3'ün lisansı Apache 2.0 olduğu için ticari kullanım serbest.

## Maliyet ve riskler

Tek gerçek maliyet Claude API kullanımı; diğer her şey ücretsiz. Günde 3 saat yoğun kullanımda en çok konuşma koçu harcar.

- **API maliyeti:** Kart ve basit işler için en ucuz model (Haiku), konuşma koçu ve ders için orta model (Sonnet) kullan. Anthropic Console'da aylık harcama limiti koy. Güncel fiyatları başlamadan önce konsoldan kontrol et.
- **Ses tanıma doğruluğu:** Web Speech API aksanlı konuşmada hata yapabilir; yanlış duyulan cümleyi göndermeden düzeltebilmek için metin kutusu her zaman düzenlenebilir olsun.
- **Yapay zekâ hataları:** Model nadiren yanlış düzeltme yapabilir. Düzeltme kutusuna "Bu düzeltme yanlış" butonu koy; işaretlenen hatalar zayıf konu puanına sayılmasın.
- **Motivasyon:** Asıl risk uygulama değil, her gün kullanmak. Seri göstergesi ve "Bugün" ekranı bunun için var. Haftada en az 6 gün hedefle.
- **Gerçek insanla pratik:** Uygulama tek başına yeterli değil. Haftada 1–2 kez gerçek biriyle (dil değişimi uygulamaları ya da online öğretmen) konuşmak B2'ye geçişi hızlandırır.
