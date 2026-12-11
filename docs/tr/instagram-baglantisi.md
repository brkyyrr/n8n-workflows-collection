# Instagram Bağlantısı (Reels paylaşmak için)

🇹🇷 Türkçe · [🇬🇧 English](../en/instagram-credentials.md)

n8n'in sizin adınıza Instagram'a Reel koyabilmesi için Meta'dan (Facebook'un şirketi) bir **erişim anahtarı (access token)** alacağız. Adım sayısı fazla görünebilir ama hiçbiri zor değil, merak etmeyin. Yaklaşık 30 dakika sürüyor. Bir kez yapıyorsunuz; doğru yaparsanız anahtarın süresi hiç dolmuyor.

---

## Ne yapacağız? (Büyük resim)

Instagram, otomatik paylaşıma yalnızca **profesyonel hesaplarda** ve bir **Facebook Sayfası'na bağlı** hesaplarda izin veriyor. Bu yüzden:

1. Instagram hesabınızı profesyonel hesaba çevireceğiz (ücretsiz, 1 dakika).
2. Bir Facebook Sayfası açıp Instagram'ı ona bağlayacağız.
3. Meta'nın geliştirici sitesinde küçük bir "uygulama" açacağız. Bunu n8n'in kimliği gibi düşünebilirsiniz.
4. O uygulama için paylaşım izni olan bir anahtar alıp süresini sonsuz yapacağız.
5. Instagram hesabınızın ID numarasını bulacağız.
6. Anahtarı n8n'e yapıştıracağız.

Uygulamanızı Meta'ya inceletmeniz gerekmiyor: Kendi hesabınızda, kendiniz için kullandığınız sürece "geliştirme modu" yeterli.

---

## 1. Instagram'ı profesyonel hesaba çevirin

1. Instagram uygulamasında profilinize gidin → sağ üstteki **☰** menü → **Ayarlar ve gizlilik**.
2. **Hesap türü ve araçlar** → **Profesyonel hesaba geç**.
3. **İçerik üreticisi** ya da **İşletme** seçin (ikisi de olur), bir kategori seçip bitirin.

> Profesyonel hesap ücretsiz. Takipçileriniz bir fark görmüyor; size istatistikler gibi ek araçlar açılıyor.

## 2. Bir Facebook Sayfası açıp Instagram'ı bağlayın

1. [facebook.com/pages/create](https://www.facebook.com/pages/create) adresinden bir Sayfa oluşturun (adı Instagram hesabınızla aynı olabilir). Zaten bir Sayfanız varsa onu kullanın.
2. Sayfanın **Ayarlar** bölümünde **Bağlı hesaplar** → **Instagram** → **Hesabı bağla** deyin ve Instagram'a giriş yapın.

> Başka bir yol: Instagram uygulamasında **Profili düzenle** → **Sayfa** → **Bağla**.

## 3. Meta geliştirici uygulamasını açın

1. [developers.facebook.com](https://developers.facebook.com) adresine Facebook hesabınızla girin. İlk kez giriyorsanız **Get Started** deyip geliştirici hesabınızı onaylayın.
2. Sağ üstten **My Apps** → **Create App**.
3. Uygulamaya bir ad verin (örneğin `n8n paylaşım`) ve e-postanızı yazın.
4. Kullanım durumu (use case) sorulduğunda **Other** (Diğer), uygulama türü olarak **Business** (İşletme) seçin ve **Create app** deyin.

## 4. Paylaşım izni olan anahtarı alın

### 4a. Kısa süreli anahtar

1. [Graph API Explorer](https://developers.facebook.com/tools/explorer/) sayfasını açın.
2. Sağdaki **Meta App** kutusunda az önce açtığınız uygulamayı seçin.
3. **User or Page** kutusunda **Get User Access Token** seçin.
4. **Permissions** (izinler) bölümüne şu izinleri tek tek ekleyin:
   - `pages_show_list`
   - `pages_read_engagement`
   - `instagram_basic`
   - `instagram_content_publish`
   - `business_management`
5. **Generate Access Token** deyin. Açılan pencerede Sayfanızı ve Instagram hesabınızı seçip izinleri onaylayın.
6. Üstteki **Access Token** kutusunda uzun bir kod belirecek. Bu kısa süreli bir anahtar ve birkaç saat sonra geçersiz oluyor. Şimdilik kopyalayın.

### 4b. 60 günlük anahtara çevirin

1. [Access Token Debugger](https://developers.facebook.com/tools/debug/accesstoken/) sayfasını açın, kopyaladığınız anahtarı yapıştırıp **Debug** deyin.
2. Sayfanın altındaki **Extend Access Token** düğmesine basın ve Facebook şifrenizi onaylayın.
3. Yeni, uzun bir anahtar görünecek. Bu sizin **60 günlük kullanıcı anahtarınız**. Kopyalayın.

### 4c. Süresiz Sayfa anahtarını alın

Bu adımı atlamamanızı özellikle rica ediyorum; atlarsanız bağlantı birkaç hafta sonra kopuyor.

1. Graph API Explorer'a dönün. **Access Token** kutusuna 60 günlük anahtarı yapıştırın.
2. Ortadaki adres kutusuna `me/accounts` yazıp **Submit** deyin.
3. Gelen listede Sayfanızı bulun. Altındaki `"access_token": "..."` değeri **Sayfa anahtarınız**. Tırnakların içini kopyalayın.
4. Kontrol etmek için bu anahtarı Access Token Debugger'a yapıştırın. **Expires** satırında **Never** (hiçbir zaman) yazmalı.

> Bu anahtar bir şifre gibi. Kimseyle paylaşmayın, ekran görüntülerinde göstermeyin, GitHub'a koymayın.

## 5. Instagram hesap ID'nizi bulun

1. Graph API Explorer'daki `me/accounts` sonucundan Sayfanızın `"id"` değerini de kopyalayın (sadece rakamlar).
2. Adres kutusuna şunu yazın (rakamları kendi Sayfa ID'nizle değiştirerek) ve **Submit** deyin:
   `123456789012345?fields=instagram_business_account`
3. Sonuçtaki `"instagram_business_account": { "id": "1784..." }` içindeki sayı sizin **Instagram hesap ID'niz**.
4. Bu sayıyı akıştaki `YOUR_IG_USER_ID` yerine yapıştırın.

> Sonuçta `instagram_business_account` görünmüyorsa Instagram hesabınız Sayfaya bağlı değil ya da hâlâ kişisel hesap. 1. ve 2. adımlara dönün.

## 6. n8n'e bağlayın

1. n8n'de Instagram düğümlerinden birini açın (örneğin `Create Instagram Reel`).
2. **Credential to connect with** → **Create new credential** → **Facebook Graph API**.
3. **Access Token** alanına 4c'de aldığınız **Sayfa anahtarını** yapıştırıp **Save** deyin.
4. Diğer üç Instagram düğümünde (`Check Reel Status`, `Publish Reel`, `Get Reel Link`) listeden aynı credential'ı seçin.

---

## Sorun giderme

| Hata | Çözüm |
|---|---|
| `(#10) Application does not have permission` | Anahtarda `instagram_content_publish` izni yok. 4a'daki izinleri ekleyip anahtarı yeniden üretin, 4b ve 4c'yi tekrarlayın. |
| `Error validating access token` / `Session has expired` (kod 190) | Anahtarın süresi dolmuş. Büyük ihtimalle 4c'yi atlayıp kısa süreli ya da 60 günlük anahtar kullandınız. 4c'deki Sayfa anahtarını alın. |
| `(#100) ... does not exist` | `YOUR_IG_USER_ID` yerine Sayfa ID'sini yazmışsınız. 5. adımdaki Instagram ID'sini kullanın. |
| Reel durumu `ERROR` | Instagram videoyu işleyemedi; genelde video biçimi ya da süresiyle ilgili. Reels için video 3 saniyeden uzun, MP4 ve dikey olmalı. Bu akışın ürettiği videolar bu şartları karşılıyor; Creatomate ayarlarını değiştirdiyseniz geri alın. |
| Reel durumu `EXPIRED` | Hazırlanan Reel 24 saat içinde yayınlanmamış. Akışı yeniden çalıştırın. |

[← Başlangıç rehberine dönün](baslangic.md)
