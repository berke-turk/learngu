# 07 · Günlük hedef, seri ve hatırlatma

**Öncelik:** Orta · **Süre:** ~yarım gün · **Bağımlılık:** yok

## Sorun

- Günlük hedef sabit 150 dk (yazma gelince 180 dk). Şu ana kadar kayıtlı toplam süre 77 dk.
- Hedef sürekli tutturulamazsa ana ekran her gün "%10" gibi düşük bir oran gösterir. Bu motivasyonu düşürür ve serinin kırılmasına yol açar.
- Hatırlatma yok; uygulama açılmazsa hiçbir şey olmuyor (planda "PWA push" v2'de).

## Çözüm

### 1. Esnek günlük hedef

- Ayarlara günlük hedef seçimi: **Hafif 45 dk / Orta 90 dk / Tam 180 dk**.
- Blok süreleri seçime göre orantılı küçülür (Hafif: kelime 10, ders 15, dinleme 10, konuşma 10 …).
- **Seri** için eşik ayrı tutulur: günde en az 15 dk ya da kelime tekrarı bitti → seri devam eder. Kötü günde bile seri kırılmaz.
- Ana ekranda yüzde yerine "bugünkü hedef tamam ✓ · ekstra +20 dk" dili.
- Haftalık özet: "Bu hafta 6/7 gün, 7 saat 20 dk" (İlerleme ekranı).
- Plan hedefi (2,5–3 ayda ~200–250 saat) için gerçekçi bir tahmin göster: "Bu tempoyla B2'ye tahmini varış: Mart sonu".

### 2. Hatırlatma bildirimleri (PWA)

- Service worker zaten var (`public/sw.js`). Web Push için VAPID anahtarları üret, `web-push` paketi ekle. Yeni paket eklemek için önce onay alınmalı.
- Kullanıcının seçtiği saatte günlük hatırlatma: "Bugün 12 kart seni bekliyor".
- Seri tehlikedeyse akşam 21:00'de tek hatırlatma.
- Kısıt: Telefonda bildirim için uygulamanın HTTPS üzerinden erişilebilir olması ve iPhone'da ana ekrana eklenmiş olması gerekir (`TELEFON.md`'deki erişim yöntemine bağlı).
- Sunucu sadece bilgisayar açıkken çalışıyor. Bilgisayar kapalıyken bildirim gitmez. Bu kabul edilebilir; ya da ileride küçük bir bulut zamanlayıcı düşünülür.

## Bitti sayılır

- Ayarlardan hedef değişiyor; ana ekran ve blok süreleri buna uyuyor; seri eşiği ayrı çalışıyor.
- Bilgisayardaki tarayıcıda test bildirimi geliyor; telefonda erişim yöntemi uygunsa telefonda da.
