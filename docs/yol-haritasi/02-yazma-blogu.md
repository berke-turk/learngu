# 02 · Yazma bloğu

**Öncelik:** Yüksek · **Süre:** 1–1,5 gün · **Bağımlılık:** yok

## Sorun

Günlük programın 5. bloğu (30 dk) hâlâ "Yakında" durumunda. Hedef "yurt dışında yazılımcı olarak çalışmak"; e-posta, Slack mesajı, PR açıklaması ve ön yazı yazmak bu hedefin önemli bir parçası. Ayrıca yazma, hataların en net görüldüğü beceri; öğrenme döngüsü için çok değerli veri üretir.

## Akış (`/write`)

1. **Görev seç:** Yapay zekâ seviyeye ve zayıf konulara uygun bir görev önerir; kullanıcı türü değiştirebilir:
   - İş e-postası (izin isteme, toplantı erteleme, teşekkür)
   - Slack / standup mesajı
   - PR açıklaması ya da kod incelemesi yorumu
   - Ön yazı / LinkedIn mesajı
   - Günlük hayat (ev sahibine mesaj, şikâyet e-postası)
   
   Görev kartı: Türkçe durum anlatımı, hedef uzunluk (A1: 40–60 kelime … B2: 150–200), kullanılması önerilen 3 ifade.
2. **Yaz:** Metin kutusu, canlı kelime sayacı. Taslak otomatik kaydedilir (kapanırsa kaybolmasın).
3. **Düzeltme:** Gönderince cümle cümle sonuç:
   - Orijinal cümle → düzeltilmiş cümle (kelime farkı renkli: `wordDiff` zaten `lib/lesson.ts`'te var).
   - Hata türü (mevcut hata türleri: present_perfect, articles, prepositions …) ve kısa Türkçe açıklama.
   - "Daha doğal söyleyiş" (isteğe bağlı, sadece fark varsa).
4. **Genel değerlendirme:** Görevi yerine getirdi mi, ton uygun mu (resmî/samimi), 3 güçlü yan + 2 gelişim önerisi. CEFR tahmini.
5. **Yeniden yaz:** Kullanıcı düzeltmelere bakarak metni tekrar yazabilir; ikinci sürüm de değerlendirilir ve iki puan yan yana gösterilir.
6. **Kartlara ekle:** Önerilen ifadeler ve yanlış kullanılan kelimeler tek tıkla karta.

## Teknik

- **Prisma:** `Writing { id, date, level, kind, taskJson, text, revisedText?, resultJson?, score?, aiCallId?, createdAt }`.
- **Dosyalar:**
  - `lib/prompts/writing.ts`: görev üretici, düzeltici, genel değerlendirme.
  - `lib/writing.ts`, `lib/writing-types.ts`.
  - `app/api/write/...` ve `app/write/page.tsx` + `write-client.tsx`.
- **Düzeltmeyi cümle cümle yap** (8B modelde dersteki tecrübe: tüm metni bir seferde düzeltmeye çalışınca girdiyi aynen kopyalıyor):
  1. Metni kodla cümlelere böl.
  2. Her cümle için tek çağrı: `{ corrected, errors: [{type, explanationTr}], natural? }`.
  3. Kodla kontrol: `corrected` orijinalle aynıysa ve hata yoksa "doğru" say; hata var deyip cümleyi değiştirmediyse etiketle (`no_change_but_errors`).
- **Hata kaydı:** Her hata `Mistake` tablosuna gitsin (kaynak `writing`); böylece zayıf konu puanı ve ertesi günün dersi yazmadaki hatalardan da beslenir.
- **Bağlantılar:**
  - `lib/blocks.ts` → writing için `href: "/write"` ve yeni renk `--block-writing` (palet doğrulayıcı ile kontrol).
  - `lib/dashboard.ts` → detay metni.
  - `components/app-nav.tsx` → menü 7 sekme olur. Telefonda dar gelebilir: ya "İlerleme"yi Bugün ekranına bağlantı olarak taşı ya da sekme etiketlerini kısalt.
- **Süre:** `useStudyTimer("writing")`; blok tamamlanması `markBlockCompleted("writing")` ile, ilk metin değerlendirilince.
- **Eğitim verisi:** Görevler `writing.task`, `writing.correct`, `writing.review`. Kullanıcı "Bu düzeltme yanlış" diyebilsin (user/bad etiketi).

## Bitti sayılır

- Bugün ekranında Yazma bloğu açık. Bir görev yazılıp cümle cümle düzeltiliyor; hatalar ilerleme ekranındaki "en sık hatalar"a yansıyor.
- Gerçek modelle 5 farklı metinde denendi: doğru cümleye "hatalı" demiyor, bariz hatayı kaçırmıyor (elle kontrol).
