# Telefondan kullanma

Uygulama bilgisayarda çalışır (yerel model, ses, veritabanı orada). Telefon ona **HTTPS** üzerinden bağlanır.
HTTPS şart, çünkü tarayıcılar mikrofonu (konuşma ve seviye testi) yalnızca güvenli bağlantıda açar.

## 1. Bilgisayarda sunucuyu başlat

```powershell
npm run phone
```

Bu komut uygulamanın üretim sürümünü derleyip `http://localhost:3000` adresinde başlatır.
Sunucu yalnızca bu bilgisayara açıktır. Dışarıdan erişim aşağıdaki tünellerden biriyle olur.
Telefon kullanıldığı sürece bilgisayar açık kalmalı ve uyku moduna geçmemeli.

## 2. Parola

Dışarıdan (tünel üzerinden) gelen her cihaz bir kez parola girer, sonra 1 yıl hatırlanır.
Parola `.env.local` dosyasındaki `APP_PASSWORD=` satırındadır. Değiştirirsen sunucuyu yeniden başlat; eski girişler de geçersiz olur.
Bilgisayarın kendisinden (localhost) açarken parola sorulmaz.

## 3. Tünel seç

### A) Tailscale (önerilen)

Özel bir ağ kurar: adres yalnızca senin cihazlarından açılır, sabittir ve mobil veriyle de çalışır.

1. Bilgisayara Tailscale'i kur (tailscale.com/download) ve giriş yap.
2. Telefona Tailscale uygulamasını kur ve **aynı hesapla** giriş yap.
3. Tailscale yönetim panelinde (login.tailscale.com/admin/dns) **MagicDNS** ve **HTTPS Certificates** açık olsun.
4. Bilgisayarda:

   ```powershell
   tailscale serve --bg 3000
   ```

   Çıktıdaki `https://<bilgisayar-adı>.<ağ-adı>.ts.net` adresini telefonda aç.
   Kapatmak için: `tailscale serve reset`

### B) Cloudflare hızlı tünel

Hesap gerekmez. Ancak adres herkese açıktır (yalnızca parola korur) ve her başlatmada değişir.
Bu yüzden ana ekrana eklenen uygulamanın da her seferinde yeniden eklenmesi gerekir.

```powershell
winget install --id Cloudflare.cloudflared
```

```powershell
cloudflared tunnel --url http://localhost:3000
```

Çıktıdaki `https://….trycloudflare.com` adresini telefonda aç. Kapatmak için pencerede Ctrl+C.

### C) Ev ağında sertifikalı bağlantı (önerilmez)

`mkcert` ile kendi sertifikanı üretip sunucuyu ağa açabilirsin. Bunun için sertifika otoritesini telefona yüklemek gerekir.
Ayrıca sadece aynı Wi-Fi'de çalışır. Zahmetli olduğu için A veya B daha iyi.

## 4. Telefonda

1. Adresi aç → parolayı gir.
2. **Ana ekrana ekle**:
   - Android Chrome: ⋮ → *Uygulamayı yükle* / *Ana ekrana ekle*.
   - iPhone Safari: Paylaş → *Ana Ekrana Ekle*.

   Uygulama tam ekran, kendi ikonuyla açılır.
3. Mikrofon testi: **Konuşma** → bir senaryo seç → 🎤 → izin ver → İngilizce bir cümle söyle; yazıya dökülmeli.
4. Bilgisayar kapalıyken açarsan "Bilgisayara ulaşılamıyor" sayfası çıkar; bilgisayarı açıp sunucuyu başlatınca yenile.

## Sorun çıkarsa

- **Mikrofon düğmesi yok / çalışmıyor:** adres `https://` ile mi başlıyor? Tarayıcı ayarlarında site için mikrofon izni açık mı?
- **"Uzaktan erişim kapalı":** `.env.local` içinde `APP_PASSWORD` yok; ekle ve sunucuyu yeniden başlat.
- **Çok fazla hatalı deneme:** 10 dakika bekle.
- **Kod değişikliğinden sonra telefonda eski sürüm:** `npm run phone` ile yeniden derle; uygulamayı kapatıp aç.
