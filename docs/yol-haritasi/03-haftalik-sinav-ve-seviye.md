# 03 · Haftalık sınav ve seviye ölçümü

**Öncelik:** Yüksek · **Süre:** ~1 gün · **Bağımlılık:** Yazma bloğu (02) olursa sınava yazma da eklenir; zorunlu değil

## Sorun

- Ana ekrandaki "A1 → A2 %0" göstergesi yalnızca seviye testinden besleniyor; sonra hiç değişmiyor. İlerleme hissi olmadan motivasyon düşer.
- Planda "her pazar 30 dakikalık haftalık sınav" var ama yapılmadı (`TEST_BLOCK` tanımlı, sayfası yok).
- Profildeki seviye A1 görünüyor, planda başlangıç A2/B1 yazıyor. Seviye ya düşük ölçüldü ya da test hiç yeniden yapılmadı. Haftalık ölçüm bunu da düzeltir.

## Akış (`/test` veya mevcut `/placement` ekranının "haftalık" modu)

1. **Pazar günü** Bugün ekranında 6. blok olarak çıkar (diğer günler istenirse elle açılabilir, ama puan sadece haftada bir sayılır).
2. **20 soru, ~25 dk:**
   - 8 soru: o haftanın en zayıf 3 konusundan (Mistake tablosu).
   - 6 soru: bir üst seviyeden (A1 ise A2), ilerlemeyi ölçmek için.
   - 4 soru: o hafta eklenen kartlardan kelime.
   - 2 soru: kısa dinleme (Kokoro ile okunan 2–3 cümle).
3. **Kısa konuşma/yazma görevi (5 dk):** Bir soruya 3–4 cümle cevap; yapay zekâ CEFR tahmini verir.
4. **Sonuç ekranı:**
   - Toplam puan ve bölüm bazında puanlar.
   - Geçen haftayla karşılaştırma.
   - Seviye ilerlemesi güncellenir: "A2 → B1 %35".
   - "Bu hafta en çok gelişen / hâlâ zayıf" konular.

## Seviye ilerlemesi formülü (öneri)

- Her seviye için 0–100 arası bir puan tut (`Profile.levelProgress`).
- Haftalık sınavda üst seviye sorularının başarı oranı ve CEFR tahmini bu puanı hareketli ortalamayla günceller (ani sıçrama olmasın): `yeni = eski * 0.6 + bu_hafta * 0.4`.
- Puan iki hafta üst üste 80'i geçerse seviye yükselir (A2 → B1), ekranda kutlama. 30'un altına iki hafta düşerse içerik zorluğu otomatik azalır (seviye düşürülmez, sadece "kolaylaştırılmış mod").

## Teknik

- **Prisma:** `WeeklyTest { id, weekKey, questionsJson, answersJson, sectionScores, cefrEstimate, levelBefore, levelAfter, createdAt }`.
- **Soru kaynağı:** `lib/placement-bank.ts` mevcut soru bankası yeniden kullanılabilir; zayıf konu soruları ders alıştırma üreticisinden (`lib/lesson.ts`) tek konu için üretilebilir. Üretilen sorular dersteki kalite hattından geçmeli (`lib/lesson-quality.ts`).
- **Bağlantılar:** `lib/dashboard.ts` pazar günü `TEST_BLOCK`'u etkinleştirir; ilerleme ekranına "haftalık sınav geçmişi" çizgisi (dataviz kurallarıyla).

## Bitti sayılır

- Pazar günü Bugün ekranında sınav çıkıyor, bitince ana ekrandaki seviye çubuğu değişiyor.
- İki farklı "hafta" için deneme verisiyle seviye geçişi ve kolaylaştırılmış mod test edildi (sonra test verisi silindi).
