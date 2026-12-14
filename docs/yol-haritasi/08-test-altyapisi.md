# 08 · Otomatik test altyapısı

**Öncelik:** Orta · **Süre:** ~yarım gün (ilk set) · **Bağımlılık:** 01 (önce commit)

## Sorun

- Hiç otomatik test yok. Her değişiklik elle, çoğu zaman gerçek modelle (dakikalar süren) deneniyor.
- Model gerektirmeyen ama kritik birçok saf fonksiyon var. Bunlar sessizce bozulabilir:
  - `repairBlank`, `sanitize`, `wordDiff`, `tidyQuotes`: `lib/lesson.ts` ve `lib/lesson-quality.ts`
  - `sanitizeQuestion`, `lengthIssue`: `lib/reading.ts`
  - `locateSelection`: `lib/prompts/translate.ts`
  - FSRS kart planlama sarmalayıcısı: `lib/cards.ts`
  - Zayıf konu puanı, seri hesabı, günlük blok durumu: `lib/learning.ts`, `lib/study.ts`, `lib/dashboard.ts`
- Bugün dinleme modülünde bulduğumuz hatalar (boş şık, 4 şık, True/False sorusu) birim testle dakikalar içinde yakalanabilirdi.

## Çözüm

### 1. Birim testleri (hızlı, modelsiz)

- **Araç:** Vitest (Vite tabanlı, TypeScript'i doğrudan çalıştırır). Yeni paket kurmak için önce onay alınmalı.
- `server-only` içe aktarmaları için test ortamında boş bir taklit (alias).
- **İlk set:** yukarıdaki saf fonksiyonların her biri için bugüne kadar karşılaşılan gerçek hata örnekleri test olarak:
  - "I ___ to school" boşluğu, cevabı içeren boşluk
  - 4 şıklı soru → 3 şık
  - "Is the feature ready?" → Yes/No
  - "I have been" seçimi → yalnızca o parçanın bağlamı
- `package.json` → `"test": "vitest run"`.

### 2. Veritabanı testleri

- Prisma için test başına geçici bir SQLite dosyası (`file:./test-<id>.db`) ve `migrate deploy`. Kullanıcının `dev.db`'sine asla dokunulmaz. Bu, şimdiye kadarki "yedekle → test → temizle" zahmetini ortadan kaldırır.
- Örnek: cevaplanınca blok tamamlanıyor mu, etiketler doğru yazılıyor mu (`answerReading`, `flagReadingQuestion`).

### 3. Model taklidi

- `callAITracked` için sahte bir sağlayıcı (`AI_PROVIDER=mock`): kayıtlı gerçek çıktıları (AiCall tablosundan dışa aktarılmış) geri döndürür.
- Böylece kalite hattı (`ensureLessonQuality`, `ensureReadingQuality`) model olmadan, saniyeler içinde test edilir.

### 4. Gerçek model "duman testi" (elle, nadiren)

- `scripts/smoke.mts`: her üreticiden 1 örnek üretir, kalite raporunu basar, test verisini siler. Büyük prompt değişikliklerinden sonra çalıştırılır.

## Bitti sayılır

- `npm test` 10 saniyenin altında bitiyor ve en az 25 test içeriyor.
- Kalite hattı sahte modelle test ediliyor.
- `npm run app` öncesi `npm test` çalıştırmak alışkanlık haline geliyor (istenirse `app` betiğine eklenir).
