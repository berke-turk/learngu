<p align="center">
  <img src="public/icons/learngu-1024.png" width="96" alt="Learngu logosu" />
</p>

<h1 align="center">Learngu</h1>

<p align="center"><a href="README.md">English</a> · <b>Türkçe</b></p>

<p align="center">
  <b>Kendi bilgisayarında çalışan</b> yapay zekâ destekli dil öğretmeni: İngilizce, Almanca, Felemenkçe, Fransızca, Rusça. Açıklamalar senin ana dilinde.<br/>
  Ücretsiz · internetsiz çalışır · açık kaynak · verilerin sende kalır
</p>

<p align="center">
  <a href="../../releases/latest"><b>⬇️ Windows için indir</b></a> ·
  <a href="#-macte-kullanım">🍎 Mac</a> ·
  <a href="#-android">📱 Android</a> ·
  <a href="#-özellik-turu">Özellik turu</a> ·
  <a href="#-nasıl-kullanılır">Nasıl kullanılır</a> ·
  <a href="docs/Learngu-Kullanim-Kilavuzu.pdf">Kullanım kılavuzu (PDF)</a>
</p>

<p align="center"><img src="docs/images/tr-today.png" alt="Learngu Bugün ekranı" width="720" /></p>

---

Learngu her gün sana kişisel bir çalışma programı hazırlar: kelime tekrarı, gramer dersi, dinleme + okuma, konuşma ve yazma. Kurallar ve hata açıklamaları **senin ana dilinde** (Türkçe, İspanyolca, Portekizce, Almanca, Rusça, Arapça, Hintçe, Çince, Japonca, Korece… toplam 19 dil), pratik tamamen **öğrendiğin dilde**. Yaptığın her hata kaydedilir, düzeltene kadar aralıklarla geri gelir.

Yapay zekâ (Qwen3) ve ses (Kokoro) bilgisayarında çalışır. Hiçbir hesap, abonelik ya da bulut sunucusu yoktur.

## ✨ 0.4 ile gelenler

- 🇳🇱 **Felemenkçe (beta):** hazır 12 temel ders, 122 temel kelime, 52 senaryo. Açıklamalar da Felemenkçe olabilir.
- 🧠 **Sekiz yerel model:** Gemma 4 ve Qwen3.5 eklendi (yeni; Learngu'da henüz denenmediler). Kurulum ekranı dil puanlarını, gereken belleği ve modelin ekran kartına sığıp sığmadığını gösterir.
- ⚡ **Çok daha hızlı kurulum:** denediğimiz bilgisayarda 4 dakikaya yakın süre 30 saniyenin altına indi, ilerleme çubuğu artık takılmıyor.
- 🔧 **Düzeltmeler:** inen modeller "İndirilmiş" görünür ve yeniden inmez; ekran kartı belleği doğru gösterilir.

<details>
<summary><b>0.3 ile gelenler</b></summary>

- 🎙️ **Canlı konuşma:** eller serbest sesli sohbet; düzeltmeler sen bitirince gelir.
- 🔀 **İki ayrı model:** genel model ve canlı konuşma modeli ayrı seçilir, tek tıkla değişir.
- 🇩🇪 **Almanca (beta):** elle yazılmış 8 temel ders, 114 temel kelime, 52 senaryo.
- 🔁 **Hata tekrarı, yazma ve haftalık sınav:** kendi hataların geri gelir, her cümlen düzeltilir, seviyeni sınav yükseltir.
- 🗓️ **Yeni tasarım:** günlük rota, 20 dakikadan başlayan hedefler, karanlık tema.
- 🎤 **Masaüstünde mikrofon:** konuşma tanıma bilgisayarında çalışır.

📄 Ayrıntılar ve düzeltilen hatalar: [0.3.0 güncelleme notları (PDF)](docs/Learngu-0.3.0-Guncelleme-Notlari.pdf)

</details>

## 👀 Özellik turu

### 🗓️ Bugünün rotası

Program bir hat, bloklar duraklar. Günlük hedefini seçersin (**20, 45, 90 ya da 180 dakika**), rota buna göre kurulur: kelime tekrarı her gün vardır, ders, dinleme, konuşma ve yazma günlere dağılır. **Başla**'ya bas, sıradaki durağa git.

<p align="center"><img src="docs/images/tr-today-dark.png" alt="Bugün ekranı, karanlık tema" width="720" /></p>

### ⚡ Neden hızlı öğretir

- **Kendi hataların geri gelir.** Konuşmada, derste ve yazmada yaptığın hatayı ertesi gün ezberden düzeltirsin; oturana kadar 1, 3, 7, 16 ve 35 gün sonra yeniden sorulur.
- **Boş desteyle başlamazsın.** Her dilin en sık kelimeleri hazırdır; onar onar eklersin.
- **Önce tanır, sonra üretirsin.** Akıllı kart modunda yeni kelime kartla, öğrendiğin kelime yazarak gelir.
- **Kelimeler bağlam içinde tekrar eder.** Okuma metinleri ve konuşma koçu, o sıralar öğrendiğin kelimeleri kullanır.
- **Seviyeni sınav yükseltir.** Haftalık sınav kendi kelimelerinden, hatalarından ve derslerinden gelir; günler sonra hâlâ ne hatırladığını ölçer.

<p align="center"><img src="docs/images/tr-mistakes.png" alt="Hatalarını düzelt ekranı" width="49%" /> <img src="docs/images/tr-write.png" alt="Cümle cümle düzeltilen bir yazı" width="49%" /></p>

### 🗣️ Konuşma koçu

<p align="center"><img src="docs/images/tr-speak.png" alt="Konuşma senaryoları" width="49%" /> <img src="docs/images/tr-chat.png" alt="Düzeltmeli sohbet" width="49%" /></p>

Beş grupta **52 gerçek hayat senaryosu**: günlük hayat, seyahat, yurt dışında yaşam, iş ve sosyal. Koç role girer ve **gönderdiğin her mesajı düzeltir**: ne yanlıştı, doğrusu ne, neden. Takılırsan **"Ne diyeceğimi bilmiyorum"** soruyu kendi dilinde gösterir ve üç örnek cevap verir.

### 🎙️ Canlı konuşma

<p align="center"><img src="docs/images/tr-live.png" alt="Canlı konuşma ekranı" width="49%" /> <img src="docs/images/tr-live-review.png" alt="Konuşma sonrası düzeltmeler" width="49%" /></p>

Bas ve konuş: ellerin serbest, telefonla konuşur gibi. Learngu susmanı bekler, sesli cevap verir, sonra yine seni dinler. Düzeltmeler konuşmayı bölmez, **bitince** gelir: ne dedin, doğrusu ne, neden. Yanlış duyulan cümleyi **"Böyle demedim"** ile düzeltirsin.

- **Varsayılan: bilgisayarında, ücretsiz.** Konuşmanı Whisper (bir kez ~250 MB iner) yazıya çevirir, cevabı genel model verir. Sesin bilgisayarından çıkmaz ve kaydedilmez.
- **İstersen ChatGPT Realtime ya da Gemini Live.** Kendi anahtarınla, sözünü keserek konuşursun. Sesin o servise gider; OpenAI ücretlidir, Google bir ücretsiz katman sunar.

### 🔀 İki ayrı model

Ayarlar'da **genel model** (dersler, düzeltmeler, kartlar) ile **canlı konuşma modeli** ayrı seçilir: örneğin dersler yerel Qwen'de, canlı konuşma ChatGPT'de. Tek tıkla değişir; inen model yeniden inmez, kayıtlı anahtarlar silinmez.

<p align="center"><img src="docs/images/tr-setup.png" alt="Genel model ve canlı konuşma modeli ayarları" width="560" /></p>

### ✍️ Yazma

Komşuya mesaj, toplantı ertelemek, şikâyet, iş başvurusu: 12 görev. Her cümlen ayrı ayrı kontrol edilir, sonra metni hatasız yeniden yazarsın.

### 📖 Günlük ders

<p align="center"><img src="docs/images/tr-lesson.png" alt="Günlük ders" width="720" /></p>

Zayıf olduğun konular ile müfredattaki yeni konular dönüşümlü gelir: kısa anlatım, 5 örnek, 10 alıştırma. Almancada 8, Felemenkçede 12 temel konunun ilk dersi hazırdır ve beklemeden açılır; diğerlerini yapay zekâ üretir ve sorular otomatik denetlenir. Bitirdiğin dersleri istediğin zaman yeniden açabilirsin.

### 🎧 Dinleme + okuma

<p align="center"><img src="docs/images/tr-read.png" alt="Dinleme ve okuma" width="720" /></p>

Seviyene uygun kısa bir metin. Önce **görmeden dinler**, soruları cevaplarsın; sonra metin açılır. Metindeki önemli kelimeler tek dokunuşla kartlarına eklenir.

### 🃏 Kelimeler

<p align="center"><img src="docs/images/tr-typing.png" alt="Yazarak çalışma" width="49%" /> <img src="docs/images/tr-words.png" alt="Kelimelerim listesi" width="49%" /></p>

Kelimeler, tam unutmak üzereyken geri gelir (**FSRS** aralıklı tekrar). Kartla ya da yazarak çalışırsın; klavyende olmayan harfler (ä ö ü ß, é ë ç, Kiril) ekrandadır. Uygulamanın her yerinde bir kelimeyi seçip dinleyebilir, çevirebilir, karta ekleyebilirsin.

### 📈 İlerleme

<p align="center"><img src="docs/images/tr-progress.png" alt="İlerleme ekranı" width="720" /></p>

Seviye çizgin, çalışma süren, haftalık sınavların, en sık hataların ve çalışma tempona göre **B2'ye tahmini varış**.

<p align="center"><img src="docs/images/tr-test.png" alt="Haftalık sınav" width="560" /></p>

### 🌍 Diller ve profiller

<p align="center"><img src="docs/images/tr-profiles.png" alt="Profil ve dil seçimi" width="720" /></p>

Aynı bilgisayarı birkaç kişi kullanabilir; her **profilin** kelimeleri, dersleri ve seviyesi ayrıdır (parola yok).

| Öğrenilen dil | Durum | Sesli okuma |
|---|---|---|
| İngilizce | hazır, seviye testi var | yapay zekâ sesi (Kokoro) |
| Almanca | **beta** | cihazın Almanca sesi |
| Felemenkçe | **beta** | cihazın Felemenkçe sesi |
| Fransızca | **beta** | cihazın Fransızca sesi |
| Rusça | **beta**, 33 harflik Kiril alfabe kursuyla | cihazın Rusça sesi |
| İspanyolca, İtalyanca, Portekizce, Japonca, Çince, Korece, Arapça | sırada | |

Beta: yeni eklendi, İngilizce kadar denenmedi. Seviyeni kendin seçersin ve küçük yerel model bu dillerde daha çok hata yapar; Claude, ChatGPT ya da Gemini bağlarsan sonuç belirgin şekilde iyileşir. Hata görürsen [bildir](../../issues).

## 🧭 Nasıl kullanılır

1. **Kur.** [Releases](../../releases/latest) sayfasından `Learngu-Setup-x.y.z.exe`'yi indir ve çalıştır. Uygulama henüz imzalı olmadığı için Windows "Windows bilgisayarınızı korudu" diyebilir: **Ek bilgi → Yine de çalıştır**.
2. **İlk açılış.** Ana dilini seç (sonra Ayarlar'dan değiştirebilirsin) ve önerilen modelin inmesine izin ver:
   - **Qwen3 8B** (~5 GB): en çok denenen model, 8 GB+ ekran kartı belleği önerilir.
   - **Qwen3 4B** (~2,5 GB): daha hafif; zayıf ekran kartı ya da ekran kartsız bilgisayar için. Açıklamaları belirgin şekilde daha zayıf.
   - **Gemma 4** (E2B, E4B, 12B, 26B) ve **Qwen3.5** (4B, 9B) de listede; Learngu'da henüz denenmediler. Kurulum ekranı her modelin dil puanını, istediği belleği ve ekran kartına sığıp sığmadığını gösterir.
   - Bilgisayarın yetmiyorsa model indirmek yerine ChatGPT, Gemini ya da Claude anahtarını girebilirsin.
3. **Seviyeni bul.** Seviye testini yap (ya da atlayıp A2'den başla). Bilmediğin soruda tahmin etme, **"Bilmiyorum"**a bas: sonuç daha doğru çıkar.
4. **Her gün çalış.** Bugün ekranında **Başla**'ya bas: önce hataların, sonra kelimeler ve günün durakları. Süre, ekranda aktif olduğun sürece kendiliğinden sayılır.
5. **Kelime kartları.** **Akıllı** modu seçili bırak. **Boşluk** anlamı gösterir, **1–4** puanlar, **Enter** önerilen puanı seçer. **Kelimelerim**'den kelimelerini arayabilir, istediğini tekrar çalışabilirsin.
6. **Konuşma.** Bir senaryo seç (yeni başlıyorsan A1+ ile başla), öğrendiğin dilde cevap ver, düzeltmeleri oku ve doğal halini sesli tekrar et.
7. **Uygulamanın her yerinde** bilmediğin bir kelimeyi seç: dinle, çevir, karta ekle.

**İpuçları:** her gün biraz, haftada bir çok çalışmaktan iyidir (7 × 30 dakika > bir günde 3 saat). Düzeltmeleri sesli tekrar et. Hata yapmaktan korkma: her hata yarının dersinin parçası olur.

📘 Kılavuz (0.2 sürümünü anlatır, ekranlar o günden beri değişti): [Türkçe (PDF)](docs/Learngu-Kullanim-Kilavuzu.pdf) · [English (PDF)](docs/Learngu-User-Guide.pdf)

## 🍎 Mac'te kullanım

Mac için henüz kurulum dosyası yok, ama Learngu Mac'te kaynak koddan çalışıyor ve kurulumu yaklaşık 15 dakika sürüyor. Apple işlemcili (M1, M2, M3, M4…) bir Mac'te yerel model Mac'in ekran kartını (Metal) kullanır ve iyi çalışır. Learngu henüz bir Mac'te denenmedi: bir sorun çıkarsa lütfen [GitHub'da bildir](../../issues).

**Gerekenler:**
- Apple işlemcili bir Mac. 16 GB bellek önerilir; 8 GB'ta daha hafif olan 4B modelini seç.
- yaklaşık 10 GB boş disk.
- ilk kurulum için internet. Sonrasında internetsiz çalışır.

Intel işlemcili Mac'lerde de çalışır ama yerel model yavaş kalır; orada Bugün ekranının altındaki **Yapay zekâ** bağlantısından ChatGPT ya da Gemini API'si bağla.

**1. Node.js'i kur.** [nodejs.org](https://nodejs.org) adresinden **Node.js 24**'ün macOS kurulum dosyasını (`.pkg`) indir ve kur.

**2. Terminal'i aç.** `Cmd + Boşluk`'a bas, `Terminal` yaz ve Enter'a bas.

**3. Learngu'yu indir ve kur.** Bu satırları Terminal'e tek tek yapıştır, her birinden sonra Enter'a bas:

```bash
git clone https://github.com/berke-turk/learngu.git
cd learngu
npm install
cp .env.example .env.local
npx prisma migrate deploy
npm run app
```

- İlk satırda Mac **komut satırı geliştirici araçlarını** kurmak isterse **Yükle**'ye bas, bitmesini bekle ve satırı tekrar çalıştır.
- `npm install` ve `npm run app` ilk seferde birkaç dakika sürer. Terminal'de **Ready** yazınca hazır.

**4. Aç.** Chrome ya da Safari'de **http://127.0.0.1:3000** adresine git. Ana dilini seç ve modelin inmesine izin ver; gerisi [Nasıl kullanılır](#-nasıl-kullanılır) bölümündeki gibi.

Çalışırken Terminal penceresini açık bırak. Learngu'yu kapatmak için Terminal'de `Ctrl + C`'ye bas.

**Sonraki açılışlarda** Terminal'i aç ve şunu çalıştır:

```bash
cd learngu
npm start
```

**Yeni sürüme güncelleme:**

```bash
cd learngu
git pull
npm install
npx prisma migrate deploy
npm run app
```

Kelimelerin, ilerlemen, ayarların ve modellerin korunur. Hepsi `learngu` klasörünün içinde (`prisma/dev.db` ve `.learngu/`) durduğu için bu klasörü silme.

**Bilmen gerekenler:**
- **Mikrofon.** Ayarlar'dan konuşma tanıma modelini indirirsen (~250 MB) sesin Mac'inde yazıya çevrilir. İndirmezsen konuşma koçunda tarayıcının konuşma servisi kullanılır: Chrome'da Google, Safari'de Apple.
- **Almanca, Felemenkçe, Fransızca ve Rusça sesli okuma** Mac'in kendi seslerini kullanır, bunlar iyidir. Ses eksikse **Sistem Ayarları → Erişilebilirlik → Seslendirilen İçerik → Sistem sesi → Sesleri Yönet** bölümünden ekle.
- `npm run desktop` Learngu'yu tarayıcı yerine kendi penceresinde açar. Orada mikrofon için konuşma tanıma modelinin inmiş olması gerekir.
- `npm install` bir derleme hatasıyla durursa Terminal'de `xcode-select --install` çalıştır ve tekrar dene.
- Telefondan da kullanmak için: [TELEFON.md](TELEFON.md).

## 📱 Android

Learngu'nun Android uygulaması `mobile/` klasöründe. Web sürümünün **aynı** ekranlarını ve öğrenme motorunu telefonun içinde çalıştırır; bilgisayar gerekmez, verilerin telefonda kalır. Yerel model telefona sığmadığı için kendi Claude, ChatGPT ya da Gemini anahtarını eklersin.

<p align="center"><img src="docs/images/tr-today-phone.png" alt="Telefon boyutunda Bugün ekranı" width="260" /></p>

Durum: yeni, henüz hazır bir APK yayımlanmadı. Kendin derlemek için (Android SDK ve Java 21 gerekir):

```bash
npm install && npx prisma generate
cd mobile && npm install && npm run apk
```

### Topluluk sürümü

Telefonda cihaz içi çalışma fikri [@korayaclan](https://github.com/korayaclan)'ın bağımsız sürümünden geliyor. O sürüm kendi yolunda gelişmeye devam ediyor ve hazır APK sunuyor: [korayaclan/learngu](https://github.com/korayaclan/learngu) · [sürümler](https://github.com/korayaclan/learngu/releases). Hatalarını lütfen o depoya bildir.

## Sistem gereksinimleri

| | En az | Önerilen |
|---|---|---|
| İşletim sistemi | Windows 10/11 64 bit ya da macOS ([kaynak koddan](#-macte-kullanım)) | Apple işlemcili Mac |
| RAM | 8 GB | 16 GB |
| Ekran kartı | gerekmez (yavaş çalışır) | Vulkan destekli (NVIDIA, AMD, Intel), 8 GB bellek |
| Disk | 5 GB | 10 GB |

## Gizlilik

- Veritabanın, ayarların ve indirilen modeller yalnızca bilgisayarında durur: `%APPDATA%\Learngu`.
- Konuşma tanıma modeli indiyse sesin de bilgisayarında yazıya çevrilir ve kaydedilmez.
- Yerel modelle çalışırken metinlerin hiçbir sunucuya gönderilmez. İnternet yalnızca modelleri ilk kez indirmek için kullanılır (Hugging Face).
- Claude, ChatGPT, Gemini ya da başka bir API seçersen metinlerin o servise gider ve kendi anahtarınla ücretlendirilir.
- Uygulama, yapay zekâ çıktılarının kalitesini ölçmek için çağrıları ve senin verdiğin 👍/👎 geri bildirimlerini **yerel** veritabanına kaydeder. Bu kayıtlar bilgisayarından çıkmaz.
- Ayrıntılar: [gizlilik politikası](docs/PRIVACY.md) (İngilizce).

## Bilinen sınırlar

- **Konuşma tanıma seni yanlış duyabilir** ya da bir hatanı fark ettirmeden düzeltebilir. Yabancı dilde, gürültüde ve kısa cevaplarda daha sık olur; canlı konuşmadan sonra yanlış cümleyi düzeltebilirsin. Masaüstü uygulamasında mikrofon için konuşma tanıma modeli bir kez indirilir (~250 MB).
- Hazır kurulum dosyası yalnızca Windows için. macOS ([kılavuz](#-macte-kullanım)) ve Linux kaynak koddan çalışır; paketleme katkılarına açığız.
- Arayüz Türkçe ve İngilizce (ana dili Türkçe olmayanlar İngilizce arayüz görür); açıklamalar 19 dilde. Yeni bir arayüz dili eklemek kolay: bkz. [CONTRIBUTING.md](CONTRIBUTING.md).
- Yerel modelin açıklama kalitesi dile göre değişir: Türkçe, İspanyolca, Almanca gibi yaygın dillerde iyi; daha az yaygın dillerde 8B model ya da Claude API önerilir.
- Almanca, Felemenkçe, Fransızca ve Rusça **beta**: yerel model bu dillerde İngilizceden daha çok hata yapar, seviye testi yok ve sesli okuma için cihazda o dilin sesi gerekir (Windows: Ayarlar → Saat ve dil → Konuşma → Ses ekle).
- Yerel 8B model bazen zayıf çeviri ya da tuhaf soru üretebilir. Kalite kontrolü bunların çoğunu yakalar; yakalayamadıklarını "Bu soru hatalı" ile işaretleyebilirsin.

## Kaynak koddan çalıştırma

Gerekenler: [Node.js 24](https://nodejs.org), Git.

```powershell
git clone https://github.com/berke-turk/learngu.git
cd learngu
npm install
copy .env.example .env.local   # Linux/macOS: cp .env.example .env.local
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
| `npm test` | Birim testleri (birkaç saniye) |
| `npm run dataset` | Yapay zekâ kayıtlarını eğitim verisi olarak dışa aktarır |

Telefondan kullanmak için: [TELEFON.md](TELEFON.md).

## Teknik yapı

- **Uygulama:** Next.js 16 (App Router), React 19, Tailwind CSS 4, shadcn/ui
- **Veritabanı:** SQLite + Prisma 7
- **Yapay zekâ:** [node-llama-cpp](https://github.com/withcatai/node-llama-cpp) ile yerel GGUF modeli. Çıktılar JSON şemasından üretilen bir dilbilgisiyle (GBNF) şemaya zorlanır. İsteğe bağlı Claude ya da OpenAI uyumlu API.
- **Ses:** [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) (kokoro-js, işlemcide)
- **Masaüstü:** Electron. Next.js sunucusu paketle gelen Node.js ile ayrı bir süreçte çalışır (`electron/`).
- **Android:** Capacitor. Sayfalar ve API rotaları değişmeden telefonda çalışır (`mobile/`).

Yapay zekâ promptları `lib/prompts/`, kalite kontrol hattı `lib/lesson-quality.ts` ve `lib/reading.ts` içinde.

## Katkı

Katkılarını bekliyoruz! Yapılacakların listesi ve her biri için ayrıntılı plan: [docs/yol-haritasi](docs/yol-haritasi/00-ozet.md).

En kolay katkı: arayüzü kendi diline çevirmek ([CONTRIBUTING.md](CONTRIBUTING.md)).

1. Bir issue açıp ne yapmak istediğini anlat (küçük düzeltmeler için gerek yok).
2. Depoyu fork'la, bir dal aç, değişikliğini yap.
3. `npm run typecheck`, `npm run lint` ve `npm test` temiz geçsin.
4. Pull request aç.

## Claude ile geliştirildi

Learngu, Anthropic'in yapay zekâ asistanı [Claude](https://claude.ai) ile birlikte, [Claude Code](https://claude.com/claude-code) kullanılarak geliştirildi: mimariden yapay zekâ promptlarına, masaüstü kurulum dosyasından çevirilere kadar. Learngu bağımsız bir açık kaynak projesidir; Anthropic ile bağlantılı değildir ve Anthropic tarafından desteklenmez.

## Lisans

Learngu [GNU AGPL-3.0](LICENSE) lisansıyla dağıtılır. Kodu kullanabilir, değiştirebilir ve paylaşabilirsin. Değiştirilmiş bir sürümü dağıtırsan ya da bir sunucuda başkalarının kullanımına açarsan, kaynak kodunu da aynı lisansla paylaşman gerekir. Böylece Learngu ve ondan türeyen her şey herkes için ücretsiz ve açık kalır.

Windows kurulumunun imzalanması: [kod imzalama politikası](docs/CODE_SIGNING.md) (İngilizce).

Kullanılan modeller ve araçlar kendi lisanslarına tabidir: Qwen3 ve Qwen3.5 (Apache 2.0), Gemma 4 (Apache 2.0), Kokoro-82M (Apache 2.0), Node.js (MIT), Electron (MIT).
