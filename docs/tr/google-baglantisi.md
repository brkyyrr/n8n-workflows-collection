# Google Bağlantısı (Gmail, Drive, Sheets, YouTube)

🇹🇷 Türkçe · [🇬🇧 English](../en/google-credentials.md)

n8n'in senin Gmail'ini okuyabilmesi, Drive'a dosya koyabilmesi ve Sheets'e yazabilmesi için Google'dan izin alman gerekir. Yeni başlayanların en çok takıldığı adım bu, o yüzden her tıklamayı yazdım. Süre: yaklaşık 15 dakika. Bunu bir kez yaparsın, bu repodaki bütün Google akışlarında aynı izinleri kullanırsın.

> **n8n Cloud kullanıyorsan** bu sayfanın çoğuna gerek yok. Credential penceresinde **Sign in with Google** düğmesine bas, hesabını seç, izin ver. Bitti. Aşağıdaki adımlar n8n'i kendi bilgisayarında ya da sunucunda çalıştıranlar için.

---

## Ne yapacağız? (Büyük resim)

Google'a "n8n adında bir uygulamam var, hesabıma erişmesine izin vermek istiyorum" diyeceğiz. Bunun için:

1. Google Cloud'da ücretsiz bir **proje** açacağız.
2. O projede Gmail, Drive, Sheets (gerekirse YouTube) servislerini **açacağız**.
3. Google'a uygulamamızı **tanıtacağız** (ad, e-posta).
4. Bir **Client ID** ve **Client Secret** alacağız. Bunlar uygulamanın kullanıcı adı ve şifresi gibidir.
5. Bunları n8n'e yapıştırıp **Sign in with Google** diyeceğiz.

Kredi kartı gerekmez. Bu kullanım için ücret çıkmaz.

---

## 1. Proje oluştur

1. [console.cloud.google.com](https://console.cloud.google.com) adresine Gmail hesabınla gir.
2. Sol üstteki proje seçiciye tıkla (ilk kez giriyorsan "Select a project" yazar), sonra **New Project** de.
3. Ad olarak `n8n` yaz, **Create** de. Birkaç saniye sonra projenin seçili olduğundan emin ol.

## 2. API'leri aç

1. Üstteki arama kutusuna **Gmail API** yaz, sonuca tıkla, **Enable** de.
2. Aynısını **Google Drive API** ve **Google Sheets API** için de yap.

> Bir akış başka bir Google servisi kullanıyorsa (Calendar, Docs) onun API'sini de buradan açarsın.

## 3. Uygulamanı Google'a tanıt (OAuth onay ekranı)

1. Arama kutusuna **Google Auth Platform** yaz ve aç. Eski arayüzde bu bölümün adı **OAuth consent screen**'dir.
2. **Get started** de ve şunları doldur:
   - **App name:** `n8n`
   - **User support email:** kendi e-postan
   - **Audience:** **External**
   - **Contact information:** yine kendi e-postan
3. Koşulları onayla, **Create** de.
4. Soldan **Audience** bölümüne git. **Test users** altında **Add users** de ve **kendi Gmail adresini** ekle.

> Bu adımı atlarsan giriş yaparken "Access blocked" hatası alırsın.

## 4. Client ID ve Client Secret al

1. Önce n8n'e geç: Gmail kullanan bir düğüme çift tıkla → **Create new credential** → **Gmail OAuth2 API**.
2. Açılan pencerede **OAuth Redirect URL** diye bir adres göreceksin. Yanındaki düğmeyle kopyala. Kendi bilgisayarında genelde şöyledir:
   `http://localhost:5678/rest/oauth2-credential/callback`
3. Google Cloud'a dön. Soldan **Clients** bölümüne git (eski arayüzde **Credentials → Create credentials → OAuth client ID**), **Create client** de.
4. **Application type:** **Web application**
5. **Authorized redirect URIs** altında **Add URI** de ve n8n'den kopyaladığın adresi yapıştır.
6. **Create** de. Ekrana gelen **Client ID** ve **Client secret** değerlerini kopyala.

> Client secret bir şifredir. Kimseyle paylaşma, ekran görüntüsünde görünmesin, GitHub'a koyma.

## 5. n8n'de bağlan

1. n8n'deki credential penceresine dön. **Client ID** ve **Client Secret** alanlarına yapıştır.
2. **Sign in with Google** de ve hesabını seç.
3. "Google bu uygulamayı doğrulamadı" uyarısı çıkacak. Bu normal, çünkü uygulama senin ve henüz Google incelemesinden geçmedi. **Advanced** (Gelişmiş) → **Go to n8n (unsafe)** de.
4. İstenen izinleri işaretle ve **Continue** de.
5. n8n'de yeşil **Account connected** yazısını görünce **Save** de.

## 6. Drive ve Sheets için tekrarla

Google Drive ve Google Sheets düğümlerinde de **Create new credential** de, sırasıyla **Google Drive OAuth2 API** ve **Google Sheets OAuth2 API** seç. **Aynı Client ID ve Client Secret'ı** yapıştır, tekrar **Sign in with Google** de. Google Cloud'da yeni bir şey oluşturman gerekmez.

---

## YouTube için ek adımlar

Videoları YouTube'a yükleyen akışlar (örneğin [02 · Otomatik Kısa Video Fabrikası](../../02-otomatik-video-fabrikasi/README.md)) için:

1. Google Cloud'da aynı projede, 2. adımdaki gibi **YouTube Data API v3**'ü bul ve **Enable** de.
2. n8n'de YouTube düğümünde **Create new credential** → **YouTube OAuth2 API** seç.
3. **Aynı Client ID ve Client Secret'ı** yapıştır, **Sign in with Google** de.
4. Hesap seçerken videoların yükleneceği **YouTube kanalını** seç. Birden fazla kanalın varsa (örneğin bir marka hesabı) doğru olanı seçtiğinden emin ol.

> **Videolar "private" yükleniyorsa:** Google, incelemeden (audit) geçmemiş API projelerinden yüklenen videoları otomatik olarak gizli yapar. Videoyu YouTube Studio'dan herkese açık yapabilirsin. Kalıcı çözüm için Google'ın [YouTube API denetim formunu](https://support.google.com/youtube/contact/yt_api_form) doldurabilirsin; ücretsizdir ama sonuçlanması zaman alabilir.

---

## "7 gün sorunu"

Uygulaman Google'da **Testing** durumundayken verdiğin izin **7 gün sonra kendiliğinden düşer**. Akış bir hafta çalışır, sonra Google düğümleri hata vermeye başlar.

İki çözüm var:
- **Hızlı:** n8n'de credential'ı aç, tekrar **Sign in with Google** de. Bir hafta daha çalışır.
- **Kalıcı:** Google Cloud → **Google Auth Platform → Audience** → **Publish app** de. Uygulama "In production" olur ve izin süresi dolmaz. Google'ın uygulamayı doğrulamasına gerek yok; giriş sırasında yine "doğrulanmadı" uyarısını görürsün ama bu yalnızca senin kullandığın bir uygulama için sorun değil.

---

## Sorun giderme

| Hata | Çözüm |
|---|---|
| `redirect_uri_mismatch` | 4. adımda Google'a yapıştırdığın adres, n8n'deki **OAuth Redirect URL** ile birebir aynı olmalı: `http`/`https`, port ve sondaki yol dahil. |
| `Access blocked: n8n has not completed the Google verification process` | 3. adımın sonunda kendi e-postanı **Test users** listesine eklemedin. |
| `... API has not been used in project ... or it is disabled` | 2. adımda o servisin API'sini açmadın. Hata mesajındaki linke tıklayıp **Enable** de. |
| Bir hafta sonra `invalid_grant` | Yukarıdaki "7 gün sorunu". |

[← Başlangıç rehberine dön](baslangic.md)
