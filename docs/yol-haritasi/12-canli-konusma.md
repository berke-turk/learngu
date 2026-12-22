# 12 · Canlı konuşma

22 Ara 2026 · **Durum:** yapıldı (0.3.0) · Aşağıda önce sonuç, sonra başlangıçtaki plan var.

## Sonuç

- **`/live` ekranı:** konu seçimi → konuşma → özet. Menüde bilgisayarda ayrı satır, telefonda Konuşma ekranının üstünde.
- **Üç motor, tek ekran** (`lib/live-engines/`): yerel (Whisper + genel model + ses), OpenAI Realtime (WebRTC), Gemini Live (WebSocket). Telefonda yerel motorun yerini telefonun kendi tanıması alır (`phone.ts`). Planda "sonra" denen gerçek zamanlı API de bu sürüme girdi.
- **İki ayrı model ayarı:** genel model ve canlı konuşma modeli birbirinden bağımsız (`lib/ai-config.ts`, `lib/setup*.ts`). Servis başına ayrı anahtar ve model saklanır; yerel modele dönünce yeniden indirilmez.
- **Anahtar tarayıcıya gitmez:** OpenAI bağlantı teklifi sunucudan geçer, Gemini için kısa ömürlü belirteç alınır (`lib/live-connect.ts`).
- **Mikrofon artık her yerde:** Whisper inmişse konuşma koçu ve seviye testi de onu kullanır, masaüstü uygulaması dahil (`whisper-recognition.ts`).
- Planlanan "bir dahaki sefere" önerisi çıkarıldı: yerel model anlamsız öneriler yazdı. Yerine öğrencinin kendi cümlelerinin doğrusu, sesli tekrar için gösterilir.

### Ölçümler (Ryzen 7 7700X, RTX 5070)

| Ne | Sonuç |
|---|---|
| Whisper small, İngilizce (6 yapay ses) | kelime hatası %0, ~0,9 sn |
| Whisper base, İngilizce (6 yapay ses) | %1,9, ~0,4 sn |
| Whisper small, Almanca (13 gerçek kayıt, 124 sn) | %10,5, ~1,5 sn |
| Whisper base, Almanca (aynı kayıtlar) | %24,1 → bu yüzden small seçildi |
| 1,5 sn'lik sessizlik beklemesi dolunca sesli cevabın başlaması (İngilizce, 3 tur; hedef 3 sn) | 1,8–2,3 sn |

Almanca kayıtlar: Google FLEURS (CC BY 4.0), ansiklopedi cümleleri; öğrenci konuşması değil. Sayılar küçük örneklerden, genel başarı oranı sayılmaz.

### Denenmeyenler

- OpenAI ve Gemini canlı bağlantısı yalnızca **sahte sunucularla** denendi (anahtar yok). Gerçek anahtarla ilk bağlantı ayrıca denenmeli.
- Gerçek mikrofon, aksanlı konuşma, hoparlör yankısı, gerçek telefon. Tarayıcıda mikrofonun yerine ses dosyası verildi.
- Almanca, Fransızca ve Rusça seslendirme cihazın sesine bağlı; bu bilgisayarda Almanca ses olmadığı için uçtan uca İngilizce denendi.

---

# Başlangıçtaki plan

## Amaç

Menüde ayrı bir **Canlı konuşma** bölümü. Öğrenci bir konu seçer, "Başla" der ve ellerini kullanmadan sesli sohbet eder: konuşur, susunca koç sesli cevap verir, sonra mikrofon kendiliğinden yeniden açılır. Düzeltmeler konuşmayı bölmez; bitince özet olarak gelir ve "Hatalarını düzelt" listesine girer.

Mevcut konuşma koçu olduğu gibi kalır: o yazarak ve anında düzeltmeyle çalışmak için, bu akıcılık için.

## Bugünkü durum

| Parça | Durum |
|---|---|
| Konuşmayı yazıya çevirme | Yalnızca tarayıcının `SpeechRecognition` özelliği. Chrome'da ses dış sunucuya gidebilir, masaüstünde (Electron) hiç çalışmaz. |
| Seslendirme | İngilizce: Kokoro (yerel). Diğer diller: cihazın sesi. |
| Koç cevabı | Tek çağrıda düzeltme + kelime + cevap üretir, cevap **en sonda**. Yerel modelde üstüne cümle denetimi eklenir. Sesli sohbet için yavaş. |
| Mikrofon izni | Electron'da ve `next.config.ts`'te uygulamanın kendisine zaten açık. |
| Senaryolar | 52 tane, "Serbest sohbet" (`free_talk`) dahil. Hepsi burada da kullanılabilir. |

## Kararlar

1. **Whisper, bilgisayarda.** Kokoro için zaten kurulu olan `@huggingface/transformers` Whisper'ı da çalıştırır: **yeni npm paketi gerekmez**. Web ve masaüstü aynı yolu kullanır, ses bilgisayardan çıkmaz. Ses hiçbir yere kaydedilmez, yalnızca metin saklanır.
2. **Model: `whisper-small` (q8, ~250 MB).** Çok dillidir. İşlemcide çalışır, ekran kartı belleği dil modeline kalır. `whisper-base` (~77 MB) ile karşılaştırılır; Almancada yakın çıkarsa küçük olan seçilir.
3. **Sırayla konuşma.** Koç konuşurken mikrofon kapalıdır, böylece kendi sesini duymaz. "Sözünü kes" düğmesi koçu susturup mikrofonu açar.
4. **Cevap için ayrı, kısa çağrı.** Konuşma sürerken model yalnızca cevabı üretir. Düzeltme sohbet bitince yapılır; tek ekran kartı kuyruğu olduğu için arada denetim yapmak sıradaki cevabı bekletir.
5. **Sabırlı bekleme.** Dil öğrenen cümle ortasında düşünür. Sessizlik süresi varsayılan 1,5 sn; ayarda 1 / 1,5 / 2,5 sn ve "Bas-konuş".
6. **Android'de telefonun kendi tanıması** (`mobile/src/native-speech.ts`). Whisper telefona konmaz.
7. **Gerçek zamanlı API bu işin parçası değil** (aşağıda "Sonra").

## Akış

```
hazır → dinliyor → çözüyor → düşünüyor → konuşuyor → dinliyor ...
                                   └── "Bitir" → özet
```

Hedef: öğrenci sustuktan sonra (bekleme süresi hariç) ilk ses **3 saniye içinde** başlasın. Bu bir hedef, ölçüm değil; 1. adımda ölçülür.

## Adımlar

### 1. Önce ölç (yaklaşımı doğrula)
- `tests/eval-stt.mts`: `base` ve `small` için süre ve kelime hatası. İngilizce örnekler Kokoro ile üretilir.
- Bu bilgisayarda Almanca ses yok (yalnızca Zira ve Tolga). Almanca için serbest lisanslı küçük bir kayıt kümesi gerekir; bulunamazsa Almanca "ölçülmedi" diye yazılır.
- Cevap çağrısının yerel Qwen3 8B ile süresi.
- **Karar noktası:** toplam 3 saniyeyi aşarsa önce `base`, sonra cevabı cümle cümle seslendirme denenir.

### 2. Konuşma tanıma (sunucu)
- `lib/stt.ts`: `lib/tts.ts` ile aynı düzen (ilk kullanımda yükle, tek kuyruk, `HF_CACHE_DIR`). Dil, profildeki hedef dilden verilir; otomatik algılama kapalı.
- `lib/stt-filter.ts`: Whisper sessizlikte metin uydurabilir. Çok kısa ya da sessiz kayıt modele gitmez; bilinen uydurma kalıplar ve tekrar döngüleri atılır.
- `app/api/stt/route.ts`: 16 kHz mono WAV alır, `{ text }` döner. En fazla 60 sn; boyut ve biçim denetlenir. `mobile/src/engine/api.ts` içinde `tts` gibi dışarıda bırakılır.
- İndirme durumu: `/api/stt/status` ve ilk girişte "Ses tanıma modelini indir (~250 MB)" ekranı. Kullanıcı basmadan indirme başlamaz.

### 3. Mikrofon ve sıra yönetimi (istemci)
- `public/mic-worklet.js` + `hooks/use-mic-turns.ts`: AudioWorklet ile kayıt, ortam gürültüsüne göre uyarlanan eşik, sessizlikte turu bitirme, canlı ses düzeyi.
- `lib/live-machine.ts`: durum makinesi, saf fonksiyon (test edilir).
- `hooks/use-live-conversation.ts`: kayıt → `/api/stt` → cevap → seslendirme → yeniden dinleme. Android'de ilk iki adımın yerine `useSpeechRecognition`.
- `hooks/use-speech-synthesis.ts`: `speak()` sesin **bittiğini** bildirsin (mikrofon o zaman açılır).
- Her turda `study:active` olayı gönderilir; yoksa ekrana dokunulmadığı için süre 3 dakika sonra sayılmaz.

### 4. Sohbet (sunucu)
- `Conversation.kind` (`"chat"` varsayılan, `"live"`): yalnızca ekleme yapan bir migration. `mobile/src/engine/store.ts` varsayılanlarına da eklenir. Özet, bugün kullanılmayan `feedbackSummary` alanına JSON olarak yazılır.
- `lib/prompts/live.ts`: rol, seviye, zayıf konular, öğrenilen kelimeler; çıktı yalnızca `{ reply }`, 1–2 kısa cümle.
- `lib/live.ts` + `app/api/live/**`: başlat, mesaj, bitir. Her tur hemen kaydedilir; uygulama kapanırsa sohbet kaybolmaz, özet sonradan alınabilir.
- `AITask` listesine `live.reply` ve `live.review`; çağrılar `callAITracked` ile kaydedilir. 👍/👎 ve "Bu düzeltme yanlış" etiketleri mevcut düzenle çalışır.

### 5. Bitince özet
- Her öğrenci cümlesi `checkSentence` ile denetlenir, sonuçlar geldikçe ekrana düşer. En fazla 30 cümle.
- Ekran: konuşma süresi, konuştuğun kelime sayısı, düzeltmeler (neden, doğrusu, dinle), 0–5 yeni kelime, tam döküm.
- Düzeltmeler `Mistake` (`source: "speaking"`), kelimeler `Card` olur.
- **"Böyle demedim":** yanlış duyulan cümle düzeltilir ya da atılır. Tanıma hatası, öğrencinin hatası sayılmamalı.

### 6. Ekran
- `app/live/page.tsx` + `live-client.tsx`: konu seçimi (üstte "Serbest sohbet") → konuşma → özet.
- Konuşma ekranı sade: ses düzeyine tepki veren tek daire, durum yazısı, son iki cümle (gizlenebilir), "Sözünü kes", "Takıldım" (mevcut ipucu), "Bitir". Durum yalnızca renkle değil, yazıyla da belli olur; `prefers-reduced-motion` desteklenir.
- Menü: bilgisayarda ayrı "Canlı" satırı. Telefonda altı sekme dolu; Konuşma ekranının en üstünde büyük bir kart.
- Bugün: Konuşma durağından canlıya da geçilebilir; süre `speaking` bloğuna yazılır.
- Metinler `lib/i18n/messages/{tr,en}.ts`.

### 7. Aynı motorla konuşma koçu ve seviye testi
- `useSpeechRecognition`, Whisper inmişse onu kullanır. Böylece masaüstünde mikrofon düğmesi oralarda da çalışır ve README'deki "masaüstünde henüz yok" notu kalkar.

### 8. Kontrol ve belgeler
- Testler: durum makinesi, uydurma filtresi, WAV okuma, özet kaydı, telefon veritabanında `kind`.
- Uçtan uca: Chrome'un sahte mikrofonuna ses dosyası verilerek gerçek akış.
- `npm test`, tip denetimi, lint, web ve mobil derleme; eski veritabanından güncelleme.
- README (tr/en), `docs/PRIVACY.md`, ekran görüntüleri, bu dosya ve `00-ozet.md`.

**Sıra önemli:** 1 → 2 → 3 → 4 çalışan en küçük sürümdür. Zaman yetmezse 7 sonraya kalır, 5 kalmaz: düzeltmesiz sohbet öğretmez.

## Bitti sayılır

- Masaüstü ve web'de, dokunmadan en az 10 tur konuşulabiliyor.
- Koç kendi sesini duyup cevap vermiyor; sessizlikte uydurma mesaj gitmiyor.
- Bitince düzeltmeler geliyor ve "Hatalarını düzelt"te görünüyor.
- İnternet kapalıyken (model indikten sonra) İngilizce tam çalışıyor.
- Ölçülen gecikme bu dosyaya yazıldı.

## Riskler

| Risk | Önlem |
|---|---|
| Whisper öğrencinin hatasını "düzeltip" gizleyebilir | Döküm gösterilir, "Böyle demedim" vardır. Tam çözümü yok; ekranda belirtilir. |
| Yavaş bilgisayarda bekleme uzar | `base` model, kısa cevap, cümle cümle seslendirme |
| Gürültülü ortamda tur bitmez | Uyarlanan eşik, 60 sn sınırı, "Bas-konuş" |
| Almanca, Fransızca, Rusça sesi cihaza bağlı | Ses yoksa cevap yazıyla gösterilir ve uyarı çıkar. Yerel ses (Piper) ayrı iş. |
| Yerel modelin düzeltmesi yanlış olabilir | Mevcut cümle denetçisi ve "Bu düzeltme yanlış" |

## Yalnızca gerçek kişiyle denenebilecekler

Gerçek mikrofon ve aksanlı konuşma, hoparlörden yankı, Android telefon. Bunlar Berke'nin denemesine kalır.

## Sonra: gerçek zamanlı API (isteğe bağlı)

Söz kesilebilen, telefon görüşmesi gibi sohbet. Kullanıcının kendi OpenAI ya da Gemini anahtarıyla çalışır ve ücretlidir. OpenAI'nin `gpt-realtime` sayfasındaki fiyat (1M ses token'ı: giriş 32 $, çıkış 64 $) ile konuşulan dakika kabaca 0,02 $ (öğrenci) ve 0,08 $ (koç) eder; her turda yeniden okunan geçmiş buna eklenir. Fiyat ve model adları uygulanacağı gün yeniden kontrol edilmeli.

Aynı ekran ve özet kullanılır; yalnızca `use-live-conversation.ts` yerine başka bir bağlantı gelir.

## Onay

Model indirme için açık onay gerekir (`00-ozet.md`):

- `onnx-community/whisper-small` (~250 MB) ve karşılaştırma için `onnx-community/whisper-base` (~77 MB), Hugging Face'ten, proje klasöründeki `.cache/hf` altına. Asıl modellerin (`openai/whisper-*`) lisansı Apache-2.0.
- Almanca ölçüm için küçük bir serbest lisanslı ses kümesi (en fazla ~50 MB). Kaynağı ve lisansı indirmeden önce buraya yazılır.

Kaynaklar: [whisper-small ONNX](https://huggingface.co/onnx-community/whisper-small), [whisper-base ONNX](https://huggingface.co/onnx-community/whisper-base), [Whisper'ın sessizlikte metin uydurması](https://arxiv.org/pdf/2501.11378), [gpt-realtime fiyatı](https://developers.openai.com/api/docs/models/gpt-realtime), [Realtime ses token hesabı](https://developers.openai.com/api/docs/guides/realtime-costs).
