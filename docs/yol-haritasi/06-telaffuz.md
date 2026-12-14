# 06 · Telaffuz ve konuşma tanıma

**Öncelik:** Orta · **Süre:** 1–2 gün · **Bağımlılık:** yok (yeni model indirme gerektirebilir, önce onay alınmalı)

## Sorun

- Konuşma koçu, tarayıcının `SpeechRecognition` özelliğine bağlı:
  - Chrome/Edge'de çalışıyor ama sesi Google/Microsoft sunucularına gönderiyor; çevrimdışı çalışmıyor.
  - iPhone Safari'de sınırlı.
  - Aksanlı konuşmayı "düzeltip" yanlışı gizleyebiliyor.
- Telaffuz hiç puanlanmıyor. Kullanıcı yanlış söylediği kelimeyi bilmiyor.
- Planın v2 listesinde "Telaffuz puanlama" var.

## Çözüm

### 1. Yerel konuşma tanıma (Whisper)

- `whisper.cpp` ya da `transformers.js` (Whisper base/small, İngilizce) ile ses sunucuda, yerelde metne çevrilir.
- Kokoro gibi ilk çağrıda yüklenir, sonra hızlı. Ekran kartı Vulkan ile çalışıyor; `base.en` modeli birkaç yüz MB.
- `SpeechRecognition` yedek olarak kalır (ayarlardan seçilebilir).
- `/api/stt` uç noktası: ses (webm/opus) → metin + kelime zaman damgaları.

### 2. "Tekrar et" (shadowing) alıştırması

Telaffuzu ölçmenin en sağlam ve basit yolu:

1. Uygulama bir cümleyi Kokoro ile söyler. Cümle; dersten, okuma metninden ya da kartların örnek cümlesinden gelir.
2. Kullanıcı tekrar eder, kaydedilir.
3. Whisper'ın duyduğu metin hedef cümleyle kelime kelime karşılaştırılır (`wordDiff` yeniden kullanılır).
4. Duyulmayan ya da farklı duyulan kelimeler kırmızı gösterilir; tıklanınca o kelime yavaş okunur.
5. Puan: doğru duyulan kelime yüzdesi. Tekrar dene ve en iyi puan tutulur.

- Yeri: Konuşma bloğunun başında 5 dakikalık ısınma ya da okuma metninin altında "Bu paragrafı sen oku" butonu.
- Sık yanlış söylenen kelimeler `Mistake` tablosuna (`type: pronunciation`) ve kartlara eklenir.

### 3. İleri seviye (sonra)

- Fonem düzeyinde puanlama (wav2vec2 fonem modelleri, "goodness of pronunciation"). Çok daha ağır; ancak shadowing işe yararsa düşünülmeli.
- Türkçe konuşanlara özgü tipik hatalar için kural listesi: th → t/d, w ↔ v, kelime sonu sessiz harf düşmesi, "ı" sesi ekleme. Hangi kelimede hangi hatanın olası olduğunu Türkçe ipucu olarak göster.

## Bitti sayılır

- Konuşma koçu Whisper ile çevrimdışı çalışıyor; Chrome dışı tarayıcıda da mikrofon kullanılabiliyor.
- Okuma metninde "Sen oku" ile paragraf okunuyor, kaçırılan kelimeler işaretleniyor, puan kaydediliyor.
