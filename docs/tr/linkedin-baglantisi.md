# LinkedIn Bağlantısı (kendi adınla paylaşmak için)

🇹🇷 Türkçe · [🇬🇧 English](../en/linkedin-credentials.md)

n8n'in senin adına LinkedIn'de paylaşım yapabilmesi için LinkedIn'de küçük bir "geliştirici uygulaması" açıp n8n'e bağlayacağız. Süre: yaklaşık 20 dakika. Ücretsiz.

---

## Ne yapacağız? (Büyük resim)

1. LinkedIn'in geliştirici sitesinde bir uygulama açacağız. Bu, n8n'in LinkedIn'deki kimliği gibi.
2. Uygulamaya iki ürün ekleyeceğiz: biri giriş yapmak, biri paylaşım yapmak için.
3. Uygulamanın kullanıcı adını ve şifresini (Client ID ve Client Secret) alacağız.
4. Bunları n8n'e yapıştırıp **iki ayarı kapatacağız** ve bağlanacağız.

---

## 1. Uygulamayı oluştur

1. [linkedin.com/developers/apps](https://www.linkedin.com/developers/apps) adresine LinkedIn hesabınla gir ve **Create app** de.
2. Formu doldur:
   - **App name:** `n8n paylaşım` (ya da istediğin bir ad)
   - **LinkedIn Page:** LinkedIn her uygulamanın bir sayfaya bağlı olmasını istiyor. Kendi şirket ya da marka sayfan varsa onu seç. Yoksa kutunun altındaki **Create a new LinkedIn Page** linkiyle birkaç dakikada basit bir sayfa açabilirsin. Gönderilerin bu sayfadan değil, **senin kişisel profilinden** çıkacak.
   - **App logo:** herhangi bir kare görsel yükle.
3. Koşulları onayla ve **Create app** de.

> LinkedIn uygulamanın sayfa tarafından doğrulanmasını isterse (**Settings → Verify**), çıkan linki sayfanın yöneticisi olarak açıp onayla.

## 2. Ürünleri ekle

1. Uygulamanın **Products** sekmesine geç.
2. Şu iki ürünün yanındaki **Request access** düğmesine bas ve koşulları onayla:
   - **Share on LinkedIn**: paylaşım yapmak için
   - **Sign In with LinkedIn using OpenID Connect**: n8n'in senin kim olduğunu öğrenmesi için
3. İkisi de birkaç saniye içinde **Added** (eklendi) durumuna geçer.

## 3. Client ID ve Client Secret al

1. Önce n8n'e geç: LinkedIn düğümlerinden birine (`Post Text Only`) çift tıkla → **Credential to connect with** → **Create new credential** → **LinkedIn OAuth2 API**.
2. Pencerede **OAuth Redirect URL** diye bir adres göreceksin. Yanındaki düğmeyle kopyala.
3. LinkedIn'e dön, uygulamanın **Auth** sekmesine geç.
4. **Authorized redirect URLs for your app** bölümünde kalem simgesine bas, **Add redirect URL** de, kopyaladığın adresi yapıştır ve **Update** de.
5. Aynı sayfanın üstündeki **Client ID**'yi ve **Primary Client Secret**'ı kopyala (secret için göz simgesine bas).

> Client Secret bir şifredir. Kimseyle paylaşma, ekran görüntüsünde gösterme, GitHub'a koyma.

## 4. n8n'de bağlan

1. n8n'deki credential penceresine dön. **Client ID** ve **Client Secret** alanlarına yapıştır.
2. **Organization Support** ayarını **kapat**. Açık kalırsa LinkedIn şirket sayfası izni ister ve bağlantı hata verir.
3. **Legacy** ayarını **kapat**. Açık kalırsa LinkedIn'in artık kullanılmayan eski izinlerini ister ve bağlantı hata verir.
4. **Connect my account** de. Açılan LinkedIn penceresinde giriş yap ve **Allow** (izin ver) de.
5. Yeşil **Account connected** yazısını görünce **Save** de.
6. İki LinkedIn düğümünde de (`Post with Image`, `Post Text Only`) bu credential'ı seç, **Post As: Person** olduğundan emin ol ve **Person** listesinden kendi adını seç.

---

## 60 günde bir yenileme

LinkedIn, bu tür kişisel uygulamalara **60 gün geçerli** bir anahtar veriyor ve kendiliğinden yenilemiyor. 60 gün sonra paylaşımlar `401 Unauthorized` hatası verir.

Yenilemek bir dakika sürer:
1. n8n'de sol menüden **Overview → Credentials** sekmesine git ve LinkedIn credential'ını aç.
2. **Reconnect** (ya da **Connect my account**) de, LinkedIn'de **Allow** de, **Save** de.

> Takvimine bugünden 55 gün sonrası için "LinkedIn bağlantısını yenile" hatırlatması koy.

---

## Sorun giderme

| Hata | Çözüm |
|---|---|
| `unauthorized_scope_error` ve içinde `w_organization_social` | **Organization Support** açık kalmış. Kapat, tekrar bağlan. |
| `unauthorized_scope_error` ve içinde `r_liteprofile` ya da `r_emailaddress` | **Legacy** açık kalmış. Kapat, tekrar bağlan. |
| `The redirect_uri does not match` | 3. adımda LinkedIn'e eklediğin adres, n8n'deki **OAuth Redirect URL** ile birebir aynı olmalı. |
| **Person** listesi boş | Credential bağlı değil ya da **Sign In with LinkedIn using OpenID Connect** ürünü eklenmemiş (2. adım). |
| `401 Unauthorized` | Anahtarın süresi dolmuş. Yukarıdaki "60 günde bir yenileme" adımlarını yap. |

[← Başlangıç rehberine dön](baslangic.md)
