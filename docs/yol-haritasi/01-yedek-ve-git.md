# 01 · Yedek ve git

**Öncelik:** En yüksek · **Süre:** ~30 dk · **Bağımlılık:** yok

## Sorun

- Git geçmişinde sadece "Initial commit from Create Next App" var. Bugüne kadarki bütün iş (≈9.200 satır) hiç commit edilmedi.
- Bütün öğrenme verisi tek bir SQLite dosyasında: `prisma/dev.db`. Kartlar, hatalar, dersler, sohbetler ve yapay zekâ kayıtları burada; düzenli bir yedeği yok.
- Disk arızası, yanlış bir `git checkout` ya da `prisma migrate reset` hem kodu hem ilerlemeyi siler.

## Çözüm

### 1. Kodu commit et

1. `.gitignore` şunları dışarıda bırakmalı (kontrol et):
   - `.env.local` (ANTHROPIC_API_KEY, APP_PASSWORD burada)
   - `prisma/dev.db*`
   - `models/` (GGUF dosyaları GB'larca)
   - `lib/generated/`
2. Ayrı bir dalda (ör. `feature/v1`) mantıklı parçalar halinde commit et: altyapı (Prisma, yapay zekâ katmanı), kartlar, ders, konuşma, dinleme + okuma, PWA, tasarım.
3. İstenirse özel (private) bir GitHub deposuna gönder. Bu adım dışarıya veri gönderir; önce onay alınmalı.

### 2. Veritabanı yedeği

1. `scripts/backup-db.mts` adında bir betik yaz:
   - SQLite'ın `VACUUM INTO 'backups/learngu-YYYY-MM-DD.db'` komutuyla, uygulama çalışırken bile tutarlı bir kopya alır.
   - Son 14 yedeği tutar, eskileri siler.
2. `package.json` → `"backup": "tsx scripts/backup-db.mts"`.
3. Otomatikleştirme seçenekleri (biri yeter):
   - `npm run app` başlarken yedek alması (en basiti).
   - Windows Görev Zamanlayıcı ile her gece.
4. `backups/` klasörü `.gitignore`'da olmalı. İsteğe bağlı: OneDrive/Google Drive klasörüne de kopyalama.
5. Geri yükleme adımlarını bu dosyaya ekle (sunucuyu durdur → dosyayı `prisma/dev.db` üzerine kopyala → başlat).

## Bitti sayılır

- `git log` anlamlı commit'leri gösteriyor ve `git status` temiz.
- `npm run backup` çalışıyor; `backups/` altında tarihli bir dosya var ve bu dosyadan geri yükleme bir kez denendi.
