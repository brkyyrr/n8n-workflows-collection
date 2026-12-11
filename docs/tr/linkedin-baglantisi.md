# LinkedIn Bağlantısı (kendi adınızla paylaşmak için)

🇹🇷 Türkçe · [🇬🇧 English](../en/linkedin-credentials.md)

n8n'in sizin adınıza LinkedIn'de paylaşım yapabilmesi için LinkedIn'de küçük bir "geliştirici uygulaması" açıp n8n'e bağlayacağız. Yaklaşık 20 dakika sürüyor ve ücretsiz.

---

## Ne yapacağız? (Büyük resim)

1. LinkedIn'in geliştirici sitesinde bir uygulama açacağız. Bunu n8n'in LinkedIn'deki kimliği gibi düşünebilirsiniz.
2. Uygulamaya iki ürün ekleyeceğiz: biri giriş yapmak, diğeri paylaşım yapmak için.
3. Uygulamanın kullanıcı adını ve şifresini (Client ID ve Client Secret) alacağız.
4. Bunları n8n'e yapıştırıp **iki ayarı kapatacağız** ve bağlanacağız.

---

## 1. Uygulamayı oluşturun

1. [linkedin.com/developers/apps](https://www.linkedin.com/developers/apps) adresine LinkedIn hesabınızla girin ve **Create app** deyin.
2. Formu doldurun:
   - **App name:** `n8n paylaşım` (ya da istediğiniz bir ad)
   - **LinkedIn Page:** LinkedIn her uygulamanın bir sayfaya bağlı olmasını istiyor. Kendi şirket ya da marka sayfanız varsa onu seçin. Yoksa kutunun altındaki **Create a new LinkedIn Page** linkiyle birkaç dakikada basit bir sayfa açabilirsiniz. Gönderileriniz bu sayfadan değil, **kişisel profilinizden** çıkacak.
   - **App logo:** herhangi bir kare görsel yükleyin.
3. Koşulları onaylayıp **Create app** deyin.

> LinkedIn uygulamanın sayfa tarafından doğrulanmasını isterse (**Settings → Verify**), çıkan linki sayfanın yöneticisi olarak açıp onaylayın.

## 2. Ürünleri ekleyin

1. Uygulamanın **Products** sekmesine geçin.
2. Şu iki ürünün yanındaki **Request access** düğmesine basıp koşulları onaylayın:
   - **Share on LinkedIn**: paylaşım yapmak için
   - **Sign In with LinkedIn using OpenID Connect**: n8n'in sizin kim olduğunuzu öğrenmesi için
3. İkisi de birkaç saniye içinde **Added** (eklendi) durumuna geçecek.

## 3. Client ID ve Client Secret alın

1. Önce n8n'e geçin: LinkedIn düğümlerinden birine (`Post Text Only`) çift tıklayın → **Credential to connect with** → **Create new credential** → **LinkedIn OAuth2 API**.
2. Pencerede **OAuth Redirect URL** diye bir adres göreceksiniz. Yanındaki düğmeyle kopyalayın.
3. LinkedIn'e dönüp uygulamanın **Auth** sekmesine geçin.
4. **Authorized redirect URLs for your app** bölümünde kalem simgesine basın, **Add redirect URL** deyin, kopyaladığınız adresi yapıştırıp **Update** deyin.
5. Aynı sayfanın üstündeki **Client ID**'yi ve **Primary Client Secret**'ı kopyalayın (secret'ı görmek için göz simgesine basın).

> Client Secret bir şifre. Kimseyle paylaşmayın, ekran görüntülerinde göstermeyin, GitHub'a koymayın.

## 4. n8n'de bağlanın

Bu adımdaki iki ayara özellikle dikkat edin. İkisi de varsayılan olarak açık geliyor ve kişisel hesaplarda bağlantıyı bozuyor.

1. n8n'deki credential penceresine dönün. **Client ID** ve **Client Secret** alanlarına yapıştırın.
2. **Organization Support** ayarını **kapatın**. Açık kalırsa LinkedIn şirket sayfası izni istiyor ve bağlantı hata veriyor.
3. **Legacy** ayarını **kapatın**. Açık kalırsa LinkedIn'in artık kullanılmayan eski izinleri isteniyor ve bağlantı yine hata veriyor.
4. **Connect my account** deyin. Açılan LinkedIn penceresinde giriş yapıp **Allow** (izin ver) deyin.
5. Yeşil **Account connected** yazısını görünce **Save** deyin.
6. İki LinkedIn düğümünde de (`Post with Image`, `Post Text Only`) bu credential'ı seçin, **Post As: Person** olduğundan emin olun ve **Person** listesinden kendi adınızı seçin.

---

## 60 günde bir yenileme

LinkedIn, bu tür kişisel uygulamalara **60 gün geçerli** bir anahtar veriyor ve bunu kendiliğinden yenilemiyor. 60 gün sonra paylaşımlar `401 Unauthorized` hatası vermeye başlıyor.

Yenilemek bir dakikanızı alır:
1. n8n'de sol menüden **Overview → Credentials** sekmesine gidip LinkedIn credential'ını açın.
2. **Reconnect** (ya da **Connect my account**) deyin, LinkedIn'de **Allow** deyin, sonra **Save**.

> Bağlantıyı kurduğunuz gün, takviminize 55 gün sonrası için "LinkedIn bağlantısını yenile" diye bir hatırlatma koymanızı öneririm.

---

## Sorun giderme

| Hata | Çözüm |
|---|---|
| `unauthorized_scope_error` ve içinde `w_organization_social` | **Organization Support** açık kalmış. Kapatıp tekrar bağlanın. |
| `unauthorized_scope_error` ve içinde `r_liteprofile` ya da `r_emailaddress` | **Legacy** açık kalmış. Kapatıp tekrar bağlanın. |
| `The redirect_uri does not match` | 3. adımda LinkedIn'e eklediğiniz adres, n8n'deki **OAuth Redirect URL** ile birebir aynı olmalı. |
| **Person** listesi boş | Credential bağlı değil ya da **Sign In with LinkedIn using OpenID Connect** ürünü eklenmemiş (2. adım). |
| `401 Unauthorized` | Anahtarın süresi dolmuş. Yukarıdaki "60 günde bir yenileme" adımlarını yapın. |

[← Başlangıç rehberine dönün](baslangic.md)
