# Google Bağlantısı (Gmail, Drive, Sheets, YouTube)

🇹🇷 Türkçe · [🇬🇧 English](../en/google-credentials.md)

n8n'in Gmail'inizi okuyabilmesi, Drive'a dosya koyabilmesi ve Sheets'e yazabilmesi için Google'dan izin almanız gerekiyor. Yeni başlayanların en çok takıldığı adım bu, o yüzden her tıklamayı tek tek yazdım. Yaklaşık 15 dakika sürüyor. Bunu bir kez yapıyorsunuz, sonra bu repodaki bütün Google akışlarında aynı izinleri kullanıyorsunuz.

> **n8n Cloud kullanıyorsanız** bu sayfanın çoğuna ihtiyacınız yok. Credential penceresinde **Sign in with Google** düğmesine basın, hesabınızı seçin, izin verin; o kadar. Aşağıdaki adımlar n8n'i kendi bilgisayarında ya da sunucusunda çalıştıranlar için.

---

## Ne yapacağız? (Büyük resim)

Google'a "n8n adında bir uygulamam var, hesabıma erişmesine izin vermek istiyorum" diyeceğiz. Bunun için:

1. Google Cloud'da ücretsiz bir **proje** açacağız.
2. O projede Gmail, Drive, Sheets (gerekirse YouTube) servislerini **açacağız**.
3. Google'a uygulamamızı **tanıtacağız** (ad, e-posta).
4. Bir **Client ID** ve **Client Secret** alacağız. Bunları uygulamanın kullanıcı adı ve şifresi gibi düşünebilirsiniz.
5. Bunları n8n'e yapıştırıp **Sign in with Google** diyeceğiz.

Kredi kartı gerekmiyor, bu kullanım için bir ücret de çıkmıyor.

---

## 1. Proje oluşturun

1. [console.cloud.google.com](https://console.cloud.google.com) adresine Gmail hesabınızla girin.
2. Sol üstteki proje seçiciye tıklayın (ilk kez giriyorsanız "Select a project" yazar), sonra **New Project** deyin.
3. Ad olarak `n8n` yazıp **Create** deyin. Birkaç saniye sonra projenin seçili olduğundan emin olun.

## 2. API'leri açın

1. Üstteki arama kutusuna **Gmail API** yazın, sonuca tıklayın ve **Enable** deyin.
2. Aynısını **Google Drive API** ve **Google Sheets API** için de yapın.

> Bir akış başka bir Google servisi kullanıyorsa (Calendar, Docs gibi) onun API'sini de buradan açıyorsunuz.

## 3. Uygulamanızı Google'a tanıtın (OAuth onay ekranı)

1. Arama kutusuna **Google Auth Platform** yazıp açın. Eski arayüzde bu bölümün adı **OAuth consent screen**.
2. **Get started** deyin ve şunları doldurun:
   - **App name:** `n8n`
   - **User support email:** kendi e-postanız
   - **Audience:** **External**
   - **Contact information:** yine kendi e-postanız
3. Koşulları onaylayıp **Create** deyin.
4. Soldan **Audience** bölümüne gidin. **Test users** altında **Add users** deyin ve **kendi Gmail adresinizi** ekleyin.

> Bu adımı atlarsanız giriş yaparken "Access blocked" hatası alırsınız.

## 4. Client ID ve Client Secret alın

1. Önce n8n'e geçin: Gmail kullanan bir düğüme çift tıklayın → **Create new credential** → **Gmail OAuth2 API**.
2. Açılan pencerede **OAuth Redirect URL** diye bir adres göreceksiniz. Yanındaki düğmeyle kopyalayın. Kendi bilgisayarınızda genelde şöyle görünür:
   `http://localhost:5678/rest/oauth2-credential/callback`
3. Google Cloud'a dönün. Soldan **Clients** bölümüne gidin (eski arayüzde **Credentials → Create credentials → OAuth client ID**) ve **Create client** deyin.
4. **Application type:** **Web application**
5. **Authorized redirect URIs** altında **Add URI** deyip n8n'den kopyaladığınız adresi yapıştırın.
6. **Create** deyin. Ekrana gelen **Client ID** ve **Client secret** değerlerini kopyalayın.

> Client secret bir şifre. Kimseyle paylaşmayın, ekran görüntülerinde görünmesin, GitHub'a koymayın.

## 5. n8n'de bağlanın

1. n8n'deki credential penceresine dönün. **Client ID** ve **Client Secret** alanlarına yapıştırın.
2. **Sign in with Google** deyip hesabınızı seçin.
3. "Google bu uygulamayı doğrulamadı" uyarısı çıkacak. Bu normal; uygulama sizin ve henüz Google incelemesinden geçmedi. **Advanced** (Gelişmiş) → **Go to n8n (unsafe)** deyin.
4. İstenen izinleri işaretleyip **Continue** deyin.
5. n8n'de yeşil **Account connected** yazısını görünce **Save** deyin.

## 6. Drive ve Sheets için tekrarlayın

Google Drive ve Google Sheets düğümlerinde de **Create new credential** deyip sırasıyla **Google Drive OAuth2 API** ve **Google Sheets OAuth2 API** seçin. **Aynı Client ID ve Client Secret'ı** yapıştırıp tekrar **Sign in with Google** deyin. Google Cloud'da yeni bir şey oluşturmanıza gerek yok.

---

## YouTube için ek adımlar

Videoları YouTube'a yükleyen akışlar için (örneğin [02 · Otomatik Kısa Video Fabrikası](../../02-otomatik-video-fabrikasi/README.md)):

1. Google Cloud'da aynı projede, 2. adımdaki gibi **YouTube Data API v3**'ü bulup **Enable** deyin.
2. n8n'de YouTube düğümünde **Create new credential** → **YouTube OAuth2 API** seçin.
3. **Aynı Client ID ve Client Secret'ı** yapıştırıp **Sign in with Google** deyin.
4. Hesap seçerken videoların yükleneceği **YouTube kanalını** seçin. Birden fazla kanalınız varsa (örneğin bir marka hesabı) doğru olanı seçtiğinizden emin olun.

> **Videolar "private" yükleniyorsa:** Google, incelemeden (audit) geçmemiş API projelerinden yüklenen videoları otomatik olarak gizli yapıyor. Videoyu YouTube Studio'dan herkese açık yapabilirsiniz. Kalıcı çözüm için Google'ın [YouTube API denetim formunu](https://support.google.com/youtube/contact/yt_api_form) doldurabilirsiniz; ücretsiz ama sonuçlanması zaman alabiliyor.

---

## "7 gün sorunu"

Uygulamanız Google'da **Testing** durumundayken verdiğiniz izin **7 gün sonra kendiliğinden düşüyor**. Akış bir hafta çalışıyor, sonra Google düğümleri hata vermeye başlıyor.

İki çözüm var:
- **Hızlı:** n8n'de credential'ı açıp tekrar **Sign in with Google** deyin. Bir hafta daha çalışır.
- **Kalıcı (benim önerim):** Google Cloud → **Google Auth Platform → Audience** → **Publish app** deyin. Uygulama "In production" durumuna geçer ve izin süresi dolmaz. Google'ın uygulamayı doğrulamasına gerek yok; girişte yine "doğrulanmadı" uyarısını görürsünüz ama yalnızca sizin kullandığınız bir uygulama için bu bir sorun değil.

---

## Sorun giderme

| Hata | Çözüm |
|---|---|
| `redirect_uri_mismatch` | 4. adımda Google'a yapıştırdığınız adres, n8n'deki **OAuth Redirect URL** ile birebir aynı olmalı: `http`/`https`, port ve sondaki yol dahil. |
| `Access blocked: n8n has not completed the Google verification process` | 3. adımın sonunda kendi e-postanızı **Test users** listesine eklememişsiniz. |
| `... API has not been used in project ... or it is disabled` | 2. adımda o servisin API'sini açmamışsınız. Hata mesajındaki linke tıklayıp **Enable** deyin. |
| Bir hafta sonra `invalid_grant` | Yukarıdaki "7 gün sorunu". |

[← Başlangıç rehberine dönün](baslangic.md)
