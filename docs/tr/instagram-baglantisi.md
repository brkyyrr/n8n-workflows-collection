# Instagram Bağlantısı (Reels paylaşmak için)

🇹🇷 Türkçe · [🇬🇧 English](../en/instagram-credentials.md)

n8n'in senin adına Instagram'a Reel koyabilmesi için Meta'dan (Facebook'un şirketi) bir **erişim anahtarı (access token)** alacağız. Adım sayısı çok ama hiçbiri zor değil. Süre: yaklaşık 30 dakika. Bir kez yaparsın; doğru yaparsan anahtarın süresi hiç dolmaz.

---

## Ne yapacağız? (Büyük resim)

Instagram, otomatik paylaşıma yalnızca **profesyonel hesaplarda** ve bir **Facebook Sayfası'na bağlı** hesaplarda izin veriyor. Bu yüzden:

1. Instagram hesabını profesyonel hesaba çevireceğiz (ücretsiz, 1 dakika).
2. Bir Facebook Sayfası açıp Instagram'ı ona bağlayacağız.
3. Meta'nın geliştirici sitesinde kendimize küçük bir "uygulama" açacağız. Bu, n8n'in kimliği gibi.
4. O uygulama için paylaşım izni olan bir anahtar alacağız ve süresini sonsuz yapacağız.
5. Instagram hesabının ID numarasını bulacağız.
6. Anahtarı n8n'e yapıştıracağız.

Uygulamanı Meta'ya inceletmen gerekmez: kendi hesabında, kendin için kullandığın sürece "geliştirme modu" yeterli.

---

## 1. Instagram'ı profesyonel hesaba çevir

1. Instagram uygulamasında profiline git → sağ üstteki **☰** menü → **Ayarlar ve gizlilik**.
2. **Hesap türü ve araçlar** → **Profesyonel hesaba geç**.
3. **İçerik üreticisi** ya da **İşletme** seç (ikisi de olur), bir kategori seç ve bitir.

> Profesyonel hesap ücretsizdir. Takipçilerin bir fark görmez; sana istatistikler gibi ek araçlar açılır.

## 2. Bir Facebook Sayfası aç ve Instagram'ı bağla

1. [facebook.com/pages/create](https://www.facebook.com/pages/create) adresinden bir Sayfa oluştur (adı Instagram hesabınla aynı olabilir). Zaten bir Sayfan varsa onu kullan.
2. Sayfanın **Ayarlar** bölümünde **Bağlı hesaplar** → **Instagram** → **Hesabı bağla** de ve Instagram'a giriş yap.

> Alternatif yol: Instagram uygulamasında **Profili düzenle** → **Sayfa** → **Bağla**.

## 3. Meta geliştirici uygulamasını aç

1. [developers.facebook.com](https://developers.facebook.com) adresine Facebook hesabınla gir. İlk kez giriyorsan **Get Started** deyip geliştirici hesabını onayla.
2. Sağ üstten **My Apps** → **Create App**.
3. Uygulamaya bir ad ver (örneğin `n8n paylaşım`) ve e-postanı yaz.
4. Kullanım durumu (use case) sorulduğunda **Other** (Diğer) seç, uygulama türü olarak **Business** (İşletme) seç ve **Create app** de.

## 4. Paylaşım izni olan anahtarı al

### 4a. Kısa süreli anahtar

1. [Graph API Explorer](https://developers.facebook.com/tools/explorer/) sayfasını aç.
2. Sağdaki **Meta App** kutusunda az önce açtığın uygulamayı seç.
3. **User or Page** kutusunda **Get User Access Token** seç.
4. **Permissions** (izinler) bölümüne şu izinleri tek tek ekle:
   - `pages_show_list`
   - `pages_read_engagement`
   - `instagram_basic`
   - `instagram_content_publish`
   - `business_management`
5. **Generate Access Token** de. Açılan pencerede Sayfanı ve Instagram hesabını seç, izinleri onayla.
6. Üstteki **Access Token** kutusunda uzun bir kod belirir. Bu kısa süreli bir anahtar: birkaç saat sonra geçersiz olur. Şimdilik kopyala.

### 4b. 60 günlük anahtara çevir

1. [Access Token Debugger](https://developers.facebook.com/tools/debug/accesstoken/) sayfasını aç, kopyaladığın anahtarı yapıştır ve **Debug** de.
2. Sayfanın altındaki **Extend Access Token** düğmesine bas ve Facebook şifreni onayla.
3. Yeni, uzun bir anahtar görünür. Bu senin **60 günlük kullanıcı anahtarın**. Kopyala.

### 4c. Süresiz Sayfa anahtarını al

1. Graph API Explorer'a dön. **Access Token** kutusuna 60 günlük anahtarı yapıştır.
2. Ortadaki adres kutusuna `me/accounts` yaz ve **Submit** de.
3. Gelen listede Sayfanı bul. Altındaki `"access_token": "..."` değeri **Sayfa anahtarındır**. Tırnakların içini kopyala.
4. Kontrol: bu anahtarı Access Token Debugger'a yapıştır. **Expires** satırında **Never** (hiçbir zaman) yazmalı.

> Bu anahtar bir şifre gibidir. Kimseyle paylaşma, ekran görüntüsünde gösterme, GitHub'a koyma.

## 5. Instagram hesap ID'ni bul

1. Graph API Explorer'da `me/accounts` sonucunda Sayfanın `"id"` değerini de kopyala (sadece rakamlar).
2. Adres kutusuna şunu yaz (rakamları kendi Sayfa ID'nle değiştir) ve **Submit** de:
   `123456789012345?fields=instagram_business_account`
3. Sonuçtaki `"instagram_business_account": { "id": "1784..." }` içindeki sayı senin **Instagram hesap ID'n**.
4. Bu sayıyı akıştaki `YOUR_IG_USER_ID` yerine yapıştır.

> Sonuçta `instagram_business_account` görünmüyorsa Instagram hesabın Sayfaya bağlı değil ya da hâlâ kişisel hesap. 1. ve 2. adımlara dön.

## 6. n8n'e bağla

1. n8n'de Instagram düğümlerinden birini aç (örneğin `Create Instagram Reel`).
2. **Credential to connect with** → **Create new credential** → **Facebook Graph API**.
3. **Access Token** alanına 4c'de aldığın **Sayfa anahtarını** yapıştır, **Save** de.
4. Diğer üç Instagram düğümünde (`Check Reel Status`, `Publish Reel`, `Get Reel Link`) listeden aynı credential'ı seç.

---

## Sorun giderme

| Hata | Çözüm |
|---|---|
| `(#10) Application does not have permission` | Anahtarda `instagram_content_publish` izni yok. 4a'daki izinleri ekleyip anahtarı yeniden üret, 4b ve 4c'yi tekrarla. |
| `Error validating access token` / `Session has expired` (kod 190) | Anahtarın süresi dolmuş. Muhtemelen 4c'yi atlayıp kısa süreli ya da 60 günlük anahtar kullandın. 4c'deki Sayfa anahtarını al. |
| `(#100) ... does not exist` | `YOUR_IG_USER_ID` yerine Sayfa ID'sini yazmışsın. 5. adımdaki Instagram ID'sini kullan. |
| Reel durumu `ERROR` | Instagram videoyu işleyemedi; genelde video biçimi ya da süresiyle ilgilidir. Reels için video 3 saniyeden uzun, MP4, dikey olmalı. Bu akışın ürettiği videolar bu şartları karşılar; Creatomate ayarlarını değiştirdiysen geri al. |
| Reel durumu `EXPIRED` | Hazırlanan Reel 24 saat içinde yayınlanmadı. Akışı yeniden çalıştır. |

[← Başlangıç rehberine dön](baslangic.md)
