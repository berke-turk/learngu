# Yeni sürüm yayımlama

## Sürüm çıkarma

1. `package.json` içindeki `version` değerini artır ve main'e gönder.
2. Aynı numarayla etiket gönder: `git tag v0.3.0` ve `git push origin v0.3.0`.
3. GitHub Actions Windows kurulumunu (anahtar varsa APK'yı da) derler ve **taslak** bir release açar. Etiket ile sürüm farklıysa durur.
4. GitHub → Releases → taslağı kontrol et → **Publish release**.

## Windows uyarısını ücretsiz kaldırmak (kod imzası)

"Windows protected your PC" uyarısı, kurulum dosyası imzasız olduğu için çıkar. Bu, uygulamanın açık kaynak lisansından (AGPL-3.0) ayrı bir şeydir. İki ücretsiz yol var:

### Yol 1 · SignPath Foundation (önerilen)

Açık kaynak projelere ücretsiz imza verir. Windows'ta yayıncı adı "SignPath Foundation" görünür. Proje hazır: [imza politikası](CODE_SIGNING.md), [gizlilik politikası](PRIVACY.md), derleme otomasyonu ve `.signpath/` ayarı eklendi.

Senin yapacakların:
1. GitHub'da iki adımlı doğrulamayı aç (şart).
2. Bu değişiklikleri main'e al ve Actions ile bir sürüm yayımla: imzalanacak dosya GitHub'da derlenmiş olmalı.
3. <https://signpath.org/apply> adresinden başvur. Depo adresini ve `docs/CODE_SIGNING.md` bağlantısını ver.
4. Onay gelince SignPath'te proje adı `learngu`, imza politikası `release-signing`, yapıt ayarı `installer` olsun (`.signpath/artifact-configurations/installer.xml`).
5. GitHub → Settings → Secrets and variables → Actions: gizli değişken `SIGNPATH_API_TOKEN`, değişken `SIGNPATH_ORGANIZATION_ID`.
6. Sonraki sürüm kendiliğinden imzaya gider; SignPath'te **Approve** dersin.

Bilmen gerekenler:
- Kabul garantisi yok, karar onların. Pakette özel lisanslı bileşen istemiyorlar. Kurulumdaki `DirectML.dll` (onnxruntime ile gelir) Microsoft'un kendi lisansını taşır; sorarlarsa sistem kitaplığı olduğunu belirt ya da çıkarılmasını iste.
- İmzadan sonra da uyarı ilk günlerde çıkabilir; dosya indirildikçe itibar kazanır.

### Yol 2 · Microsoft Store

Bireysel geliştirici hesabı artık ücretsiz. Yalnızca **MSIX** paketi olarak gönderirsen Microsoft imzalar; `.exe` gönderirsen yine kendi sertifikan gerekir. Learngu bugün MSIX üretmiyor: kurulum klasörüne yazma ve arka plan sunucusu gibi konular ayrı bir çalışma ister.

## Android

APK'nın güncellenebilmesi için her sürüm **aynı** anahtarla imzalanmalı. Anahtarı bir kez oluştur ve yedekle; kaybolursa kullanıcılar uygulamayı silip yeniden kurmak zorunda kalır.

```powershell
keytool -genkeypair -v -keystore learngu.keystore -alias learngu -keyalg RSA -keysize 4096 -validity 10000
```

```powershell
[Convert]::ToBase64String([IO.File]::ReadAllBytes("learngu.keystore")) | Set-Clipboard
```

GitHub → Settings → Secrets → Actions altına şunları ekle: `ANDROID_KEYSTORE_BASE64` (panodaki metin), `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS` (`learngu`), `ANDROID_KEY_PASSWORD`. Anahtar yoksa APK sürüme eklenmez; denemek için her PR için Actions sayfasında bir "debug" APK bulunur.
