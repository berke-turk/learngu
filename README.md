<p align="center">
  <img src="public/icons/learngu-1024.png" width="96" alt="Learngu logosu" />
</p>

<h1 align="center">Learngu</h1>

<p align="center">
  <b>Kendi bilgisayarında çalışan</b> yapay zekâ destekli İngilizce öğretmeni. Açıklamalar senin ana dilinde.<br/>
  Ücretsiz · internetsiz çalışır · verilerin sende kalır
</p>

---

Learngu her gün sana kişisel bir çalışma programı hazırlar: kelime tekrarı, gramer dersi, dinleme + okuma ve konuşma pratiği. Kurallar ve hata açıklamaları **senin ana dilinde** (Türkçe, İspanyolca, Portekizce, Almanca, Rusça, Arapça, Hintçe, Çince, Japonca, Korece… toplam 17 dil), pratik tamamen **İngilizce**. Yaptığın her hata kaydedilir; ertesi günün dersi en zayıf olduğun konudan gelir.

Yapay zekâ (Qwen3) ve ses (Kokoro) bilgisayarında çalışır. Hiçbir hesap, abonelik ya da bulut sunucusu yoktur.

## Özellikler

- **Bugün ekranı:** Günlük program, seri, ilerleme ve sıradaki blok.
- **Kelime kartları:** FSRS aralıklı tekrar algoritması. Her kartta ana dilinde anlam, örnek cümle ve sesli okunuş var.
- **Ders:** Zayıf konuna göre ana dilinde anlatım, örnekler ve 10 alıştırma. Üretilen sorular otomatik kalite kontrolünden geçer (hatalı boşluk, belirsiz şık ve tekrar eden sorular yakalanıp yeniden yazılır). Yanlış cevaplarda geri bildirim senin cevabına göre verilir.
- **Dinleme + okuma:** Seviyene uygun metin üretilir. Önce metni görmeden dinlersin, sonra okursun; 7 anlama sorusu ve kartlara eklenebilen önemli kelimeler var.
- **Konuşma koçu:** İş mülakatı, standup, kod incelemesi, ev kiralama, doktor gibi 52 senaryo. Her cümlende düzeltme ve daha doğal söyleyiş gösterilir.
- **Her yerde seç → dinle / çevir / karta ekle:** Herhangi bir İngilizce kelimeyi ya da ifadeyi seç.
- **Seviye testi ve ilerleme ekranı:** CEFR seviyesi, çalışma süresi, en sık yapılan hatalar.

## Kurulum (Windows)

1. [Releases](../../releases) sayfasından `Learngu-Setup-x.y.z.exe` dosyasını indir ve çalıştır.
2. İlk açılışta kurulum ekranında **ana dilini** seç (açıklamalar ve çeviriler bu dilde gelir). Ekran kartın incelenir ve uygun yapay zekâ modeli önerilir:
   - **Qwen3 8B** (~5 GB): en iyi kalite, 8 GB+ ekran kartı belleği önerilir.
   - **Qwen3 4B** (~2,5 GB): daha hafif; zayıf ekran kartı ya da ekran kartsız bilgisayar için. Açıklamaları belirgin şekilde daha zayıf.
   - İstersen kendi `.gguf` modelini ya da ücretli **Claude API** anahtarını kullanabilirsin.
3. Model bir kez indirilir; sonra uygulama internetsiz çalışır.

> Windows, imzasız uygulamalar için "Windows bilgisayarınızı korudu" uyarısı gösterebilir: **Ek bilgi → Yine de çalıştır**.

### Sistem gereksinimleri

| | En az | Önerilen |
|---|---|---|
| İşletim sistemi | Windows 10/11 64 bit | |
| RAM | 8 GB | 16 GB |
| Ekran kartı | gerekmez (yavaş çalışır) | NVIDIA ya da Vulkan destekli, 8 GB bellek |
| Disk | 5 GB | 10 GB |

## Gizlilik

- Veritabanın, ayarların ve indirilen modeller yalnızca bilgisayarında durur: `%APPDATA%\Learngu`.
- Yerel modelle çalışırken metinlerin hiçbir sunucuya gönderilmez. İnternet yalnızca modelleri ilk kez indirmek için kullanılır (Hugging Face).
- Claude API'yi seçersen istekler Anthropic'e gider ve kendi API anahtarınla ücretlendirilir.
- Uygulama, yapay zekâ çıktılarının kalitesini ölçmek için çağrıları ve senin verdiğin 👍/👎 geri bildirimlerini **yerel** veritabanına kaydeder. Bu kayıtlar bilgisayarından çıkmaz.

## Bilinen sınırlar

- **Sesli konuşma (mikrofon) masaüstü uygulamasında henüz yok.** Tarayıcının konuşma tanıması Electron'da çalışmıyor; konuşma koçunda ve seviye testinde şimdilik yazarak cevap veriyorsun. Yerel Whisper ile çözüm planlandı: [docs/yol-haritasi/06-telaffuz.md](docs/yol-haritasi/06-telaffuz.md).
- Şimdilik yalnızca Windows kurulum dosyası var. macOS ve Linux kaynak koddan çalışır; paketleme katkılarına açığız.
- Arayüz Türkçe ve İngilizce (ana dili Türkçe olmayanlar İngilizce arayüz görür); açıklamalar 17 dilde. Yeni bir arayüz dili eklemek kolay: bkz. [CONTRIBUTING.md](CONTRIBUTING.md).
- Yerel modelin açıklama kalitesi dile göre değişir: Türkçe, İspanyolca, Almanca gibi yaygın dillerde iyi; daha az yaygın dillerde 8B model ya da Claude API önerilir.
- Yerel 8B model bazen zayıf çeviri ya da tuhaf soru üretebilir. Kalite kontrolü bunların çoğunu yakalar; yakalayamadıklarını "Bu soru hatalı" ile işaretleyebilirsin.

## Kaynak koddan çalıştırma

Gerekenler: [Node.js 24](https://nodejs.org), Git.

```powershell
git clone https://github.com/<kullanici>/learngu.git
cd learngu
npm install
copy .env.example .env.local
npx prisma migrate deploy
npm run app
```

Tarayıcıda `http://127.0.0.1:3000` adresini aç. `.env.local` içinde `LOCAL_MODEL_PATH` boşsa uygulama kurulum ekranını (`/setup`) açar ve modeli `.learngu/models` altına indirir.

| Komut | Ne yapar |
|---|---|
| `npm run dev` | Geliştirme sunucusu (anında yenileme) |
| `npm run app` | Üretim derlemesi + sunucu (`http://127.0.0.1:3000`) |
| `npm run desktop` | Derleyip Electron penceresinde açar |
| `npm run dist` | Windows kurulum dosyasını `dist/` altına üretir |
| `npm run dataset` | Yapay zekâ kayıtlarını eğitim verisi olarak dışa aktarır |

Telefondan kullanmak için: [TELEFON.md](TELEFON.md).

### Teknik yapı

- **Uygulama:** Next.js 16 (App Router), React 19, Tailwind CSS 4, shadcn/ui
- **Veritabanı:** SQLite + Prisma 7
- **Yapay zekâ:** [node-llama-cpp](https://github.com/withcatai/node-llama-cpp) ile yerel GGUF modeli. Çıktılar JSON şemasından üretilen bir dilbilgisiyle (GBNF) şemaya zorlanır. İsteğe bağlı Claude API.
- **Ses:** [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) (kokoro-js, işlemcide)
- **Masaüstü:** Electron. Next.js sunucusu paketle gelen Node.js ile ayrı bir süreçte çalışır (`electron/`).

Yapay zekâ promptları `lib/prompts/`, kalite kontrol hattı `lib/lesson-quality.ts` ve `lib/reading.ts` içinde.

## Katkı

Katkılarını bekliyoruz! Yapılacakların listesi ve her biri için ayrıntılı plan: [docs/yol-haritasi](docs/yol-haritasi/00-ozet.md).

En kolay katkı: arayüzü kendi diline çevirmek ([CONTRIBUTING.md](CONTRIBUTING.md)).

1. Bir issue açıp ne yapmak istediğini anlat (küçük düzeltmeler için gerek yok).
2. Depoyu fork'la, bir dal aç, değişikliğini yap.
3. `npx tsc --noEmit` ve `npm run lint` temiz geçsin.
4. Pull request aç.

## Lisans

Learngu [GNU AGPL-3.0](LICENSE) lisansıyla dağıtılır. Kodu kullanabilir, değiştirebilir ve paylaşabilirsin. Değiştirilmiş bir sürümü dağıtırsan ya da bir sunucuda başkalarının kullanımına açarsan, kaynak kodunu da aynı lisansla paylaşman gerekir. Böylece Learngu ve ondan türeyen her şey herkes için ücretsiz ve açık kalır.

Kullanılan modeller ve araçlar kendi lisanslarına tabidir: Qwen3 (Apache 2.0), Kokoro-82M (Apache 2.0), Node.js (MIT), Electron (MIT).

---

<details>
<summary><b>English</b></summary>

**Learngu** is a free, local-first AI English tutor. It runs a local LLM (Qwen3 via node-llama-cpp) and TTS (Kokoro) on your own computer, so there is no account, no subscription and no data leaving your machine. Explanations, translations and word meanings come in your native language (17 languages, chosen on the setup screen); practice is in English. The interface is available in English and Turkish, and adding a new UI language only takes one translation file (see [CONTRIBUTING.md](CONTRIBUTING.md)).

It includes spaced-repetition flashcards (FSRS), daily grammar lessons with automatic quality checks, listening + reading passages, a conversation coach with 52 scenarios, a placement test and progress tracking.

Download the Windows installer from Releases. On first launch, the app detects your GPU and downloads a suitable model (Qwen3 8B or 4B), or you can use your own GGUF file or a Claude API key. To run from source: `npm install`, `npx prisma migrate deploy`, `npm run app`.

Licensed under AGPL-3.0. Contributions are welcome, especially UI translations; see [CONTRIBUTING.md](CONTRIBUTING.md). The roadmap in `docs/yol-haritasi` is in Turkish.

</details>
