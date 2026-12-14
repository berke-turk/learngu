# 04 · Yapay zekâ çıktı kalitesi

**Öncelik:** Orta-yüksek · **Süre:** ~1 gün (parça parça yapılabilir) · **Bağımlılık:** yok

## Sorun

Yerel Qwen3-8B, etrafındaki kontrollerle kullanılabilir hale geldi ama tavanına dayanıyor. Görülen hatalar:

| Alan | Örnek | Etki |
|---|---|---|
| Seçim çevirisi | "would have", "deposit", "I'm afraid" zayıf/yanlış | Yanlış öğrenme |
| Önemli kelimeler (okuma) | "deploy = para harcamak", "arrived" (sözlük biçimi değil) | Karta yanlış anlam girer |
| Yeniden yazılan sorular | Bazen tuhaf ya da metinle zayıf bağlantılı | Güven kaybı |
| Ders (mevcut ders 7) | Belirsiz şıklar, Çince karakter, tekrar eden sorular | Eski kayıt; yeni hat bunları yakalıyor |

## Çözüm adımları (ucuzdan pahalıya)

### A. Kodla yakalanabilenler (ücretsiz)

1. **Kelime biçimi:** Okuma ve kart anahtar kelimelerinde `-ed`, `-s`, `-ing` ile biten fiilleri sözlük biçimine indir (basit kural + istisna listesi) ya da model çağrısıyla tek kelime düzelt.
2. **Anlam ↔ kelime tutarlılığı:** Anahtar kelimenin Türkçe anlamı, seçim çevirisinin (`/api/translate`) verdiği anlamla hiç örtüşmüyorsa işaretle ve çeviri sonucunu kullan.
3. **Karta eklemeden önce göster:** Okumadaki "+ Kartlara ekle" anlamı düzenlenebilir bir küçük kutuda göstersin; kullanıcı düzeltirse `user/bad` etiketi + `corrected`.

### B. Modeli daha iyi kullanmak (ücretsiz, biraz yavaş)

1. **Düşünme bütçesi:** `lib/ai-local.ts` Qwen3 "thinking" şu an kapalı. Sadece kritik ve kısa görevlerde (çeviri, kelime anlamı, denetçi) 300–600 token düşünme aç; süre ve doğruluk etkisini 20 örnekte ölç.
2. **Few-shot örnekler:** Çeviri promptuna (`lib/prompts/translate.ts`) gerçek hatalardan 3–4 doğru örnek ekle ("I'm afraid" = "korkarım ki / maalesef" gibi deyimler).
3. **Sözlük katmanı:** Sık kelime ve deyimler için küçük bir yerel sözlük (açık lisanslı bir İngilizce–Türkçe sözlük listesi). Önce sözlüğe bak, yoksa modele sor. İndirme gerektirir, önce onay alınmalı.

### C. Claude'u öğretmen olarak kullanmak (ücretli, en etkili)

1. Altyapı hazır: `AiLabel.source = "teacher"` ve `AI_PROVIDER=anthropic` seçeneği var.
2. **Toplu etiketleme betiği** `scripts/teacher-label.mts`:
   - Son N yerel çağrıyı (ör. `selection.translate`, `reading.generate`, `lesson.generate`) alır.
   - Claude'a "bu cevap doğru mu, değilse doğrusu ne" diye sorar.
   - Sonucu `teacher` etiketi + `corrected` olarak yazar.
   - Mesaj Batches API ile yarı fiyatına toplu çalışabilir.
3. **Maliyet:** Her çalıştırmadan önce tahmini maliyet hesaplanıp kullanıcıya sorulmalı (ücretli). API anahtarı ekrana asla yazdırılmamalı.
4. Faydası iki yönlü: hem bugünkü hatalar bulunur, hem de 05'teki eğitim verisi hızla kaliteli örnekle dolar.

## Bitti sayılır

- 20 örneklik küçük bir ölçüm seti (çeviri + kelime anlamı) var. A ve B adımlarından önce ve sonra doğruluk yüzdesi ölçülüp bu dosyaya yazıldı.
- Kart eklenmeden önce anlam görülüp düzeltilebiliyor.
