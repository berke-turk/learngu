# 05 · Eğitim verisi ve kendi modelin

**Öncelik:** Orta (uzun vadeli) · **Süre:** sürekli; araçlar ~yarım gün · **Bağımlılık:** düzenli kullanım, 04-C (öğretmen etiketleri)

## Durum (9 Ara 2026)

- 84 yapay zekâ çağrısı kayıtlı. En çok: `selection.translate` 29, `lesson.check` 15, `lesson.fix` 14.
- Toplam 12 etiket: rule/bad 4, rule/good 3, user/good 3, verifier/bad 2.
- Dışa aktarma betiği var: `scripts/export-dataset.mts`. `corrected` alanını yalnızca tek bir "bad" etiket varsa kullanıyor.

## Sorun

- Bir görevde modeli kendi verinle eğitmek (LoRA fine-tune) için görev başına kabaca **300–1.000 iyi örnek** gerekir. Şu an her görevde 30'un altında örnek var.
- "İyi" etiketlerin çoğu zayıf sinyal. Örneğin `completed_no_flags` sadece "kullanıcı itiraz etmedi" demek.
- Kullanıcı etiketlemesi zahmetli olursa yapılmaz.

## Çözüm

### 1. Veriyi biriktir (kullanım)

- En büyük kaldıraç düzenli kullanım. Günde 1 ders + 1 okuma + 1 konuşma ≈ 40–60 çağrı demek; bir ayda görev başına yüzlerce örnek birikir.

### 2. Etiketlemeyi kolaylaştır

- Her yapay zekâ çıktısının yanında tek dokunuşla 👍/👎 (seçim çevirisinde zaten var; ders açıklaması, okuma sorusu, konuşma düzeltmesi için de).
- 👎 sonrası isteğe bağlı "doğrusu ne?" kutusu → `corrected`.
- **Haftalık "etiket turu" ekranı** (`/review-ai`):
  - Son haftanın şüpheli çıktılarını (denetçinin itiraz ettikleri, kuralın yakaladıkları) kart gibi gösterir.
  - 5 dakikada 20 örnek onaylanır ya da düzeltilir.

### 3. Öğretmen etiketleri

- 04-C'deki Claude betiğiyle eski ve yeni çağrılar toplu etiketlenir. En hızlı kalite artışı budur.

### 4. Veri sağlığı

- `export-dataset.mts` çıktısına görev bazlı özet ekle: örnek sayısı, iyi/kötü oranı, düzeltilmiş örnek sayısı.
- Test betiklerinin ürettiği kayıtlar her seferinde siliniyor; bu kural sürmeli (eğitim verisi kirlenmesin).
- Kişisel veri: sohbet içerikleri kişisel bilgi içerebilir. Ticari kullanım (hafızadaki hedef) öncesi anonimleştirme adımı gerekir: isim, e-posta, şirket adı maskeleme.

### 5. İlk fine-tune denemesi (eşik dolunca)

- Kriter: tek bir görevde (muhtemelen `selection.translate` ya da `lesson.check`) ≥300 temiz örnek.
- Yerel LoRA (ör. Unsloth ile Qwen3-8B) ya da bulut. Yeni araç/indirme gerektirir, önce onay alınmalı.
- Değerlendirme: 04'teki ölçüm setinde eski model ve yeni model karşılaştırılır. Yalnızca gerçekten daha iyiyse geçilir.

## Bitti sayılır (ilk aşama)

- Ders, okuma ve konuşma ekranlarında tek dokunuş etiketleme var.
- `export-dataset` görev bazlı özet basıyor.
- Bir ay sonra en az bir görevde 300+ örnek var ve fine-tune kararı verilebilecek durumda.
