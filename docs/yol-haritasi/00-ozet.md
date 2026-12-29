# Learngu · Eksikler ve yol haritası

9 Ara 2026 · Genel analizden çıkan eksiklerin uygulama raporları. Her dosya tek başına okunup uygulanabilir: sorun, çözüm adımları, dokunulacak dosyalar ve "bitti sayılır" ölçütü içerir.

## Durum özeti

- **Çalışıyor:**
  - Bugün ekranı, kelime kartları (FSRS), ders (kalite hattıyla), dinleme + okuma
  - 52 senaryolu konuşma koçu, seviye testi, ilerleme ekranı
  - PWA, yerel yapay zekâ (Qwen3-8B) ve ses (Kokoro), cam alt menü
- **Eksik:** telaffuz, hatırlatma. (Yazma, haftalık sınav, seviye güncelleme ve testler 22 Ara 2026'da yapıldı: [11](11-inceleme-ve-hizli-ogrenme.md).)
- **Veri:** 84 yapay zekâ çağrısı, 12 etiket, 13 kart, 77 dk çalışma.

## Önerilen sıra

| # | Rapor | Öncelik | Süre | Neden bu sırada |
|---|---|---|---|---|
| 1 | [Yedek ve git](01-yedek-ve-git.md) | En yüksek | 30 dk | Her şey tek kopyada; kaybedilirse geri dönüşü yok |
| ✅ | [Yazma bloğu](02-yazma-blogu.md) | Yüksek | 1–1,5 gün | Günlük programın son eksik bloğu; hata verisini zenginleştirir |
| ✅ | [Haftalık sınav ve seviye](03-haftalik-sinav-ve-seviye.md) | Yüksek | ~1 gün | İlerleme görünür olmadan motivasyon düşer |
| ✅ / 📋 | [Günlük hedef (yapıldı) ve hatırlatma](07-gunluk-hedef-ve-hatirlatma.md) | Orta | yarım gün | 150 dk sabit hedef gerçekçi değil; seri korunmalı |
| ✅ | [Test altyapısı](08-test-altyapisi.md) | Orta | yarım gün | Bundan sonraki her değişikliği hızlandırır ve güvenli kılar |
| 6 | [Yapay zekâ kalitesi](04-model-kalitesi.md) | Orta-yüksek | ~1 gün | Yanlış çeviri ve anlam yanlış öğrenmeye yol açar |
| 7 | [Telaffuz](06-telaffuz.md) | Orta | 1–2 gün | Konuşma hedefi için önemli; yeni model indirmesi gerekir |
| 8 | [Eğitim verisi ve kendi model](05-egitim-verisi.md) | Uzun vade | sürekli | Ticari model hedefinin temeli; kullanım biriktikçe |
| ✅ | [Kelime kartlarında "Yazarak çalış"](09-yazarak-kelime.md) | Orta | 1,5 gün | Yapıldı: anlamdan yaz, cümleyi dikte et, yazım hataları kaydedilir |
| ✅ / 🧪 | [Yerel profiller, çoklu hedef dil ve alfabe](10-profiller-ve-hedef-dil.md) | Yüksek | Profiller yapıldı; Almanca, Felemenkçe, Fransızca ve Rusça beta | Aile profilleri hazır; Almanca, Fransızca ve Rusça (Kiril alfabe kursuyla) beta; diğer diller planlandı |
| ✅ | [İnceleme ve hızlı öğrenme programı](11-inceleme-ve-hizli-ogrenme.md) | Yüksek | | Hata tekrarı, yazma, haftalık sınav, temel kelimeler, yeni arayüz, Android |
| ✅ | [Canlı konuşma](12-canli-konusma.md) | Yüksek | | Eller serbest sesli sohbet (yerel, OpenAI ya da Gemini), ayrı canlı model ayarı, masaüstünde mikrofon. Gerçek anahtarla ve telefonda denenmedi |

Not: 1. maddeden sonra en değerli şey 1–2 hafta gerçekten kullanmak. Hangi eksiğin gerçekten can sıktığını kullanım gösterir; sıra buna göre değişebilir.

## Onay gerektiren adımlar

Aşağıdakiler raporlarda geçiyor ve yapılmadan önce açık onay gerekiyor:

- GitHub'a gönderme (01)
- Claude API ile ücretli toplu etiketleme (04, 05)
- Yeni paket ya da model indirme: (Whisper indirildi, 12), web-push (07), Vitest (08), sözlük (04), fine-tune araçları (05)

## Sabit kurallar (bütün raporlar için)

- API anahtarı ve uygulama şifresi hiçbir çıktıda gösterilmez.
- Testler kullanıcının `prisma/dev.db` verisini korur: önce yedek alınır, test kayıtları ve test AiCall satırları sonra silinir. Test altyapısı (08) gelince ayrı test veritabanı kullanılır.
- Her yapay zekâ görevi `AITask` listesine eklenir ve kaydedilir. Hatalar tek bir birleşik etiketle işaretlenir.
- İstenmedikçe commit yapılmaz.
