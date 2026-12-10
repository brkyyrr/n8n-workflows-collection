# 02 · Otomatik Kısa Video Fabrikası

🇹🇷 Türkçe · [🇬🇧 English](README.en.md)

Bir Google Sheets tablosuna video fikirlerini yazarsın. Her sabah akış sıradaki fikri alır: yapay zekâ 15 saniyelik bir senaryo yazar, konuya uygun bir arka plan videosu bulunur, dikey (9:16) bir video üretilir ve Telegram'dan **sana sorulur**. "Paylaş" dersen video **YouTube Shorts** ve **Instagram Reels**'e yüklenir, linkler tabloya yazılır.

![Akış önizlemesi](preview.png)

## Ne işe yarar?

| Önce | Sonra |
|---|---|
| Her video için senaryo düşünmek, montaj yapmak, başlık ve hashtag yazmak | Tabloya tek satır konu yazmak |
| Videoyu YouTube ve Instagram'a ayrı ayrı yüklemek | Telegram'da tek tuşa basmak |
| Hangi video nerede yayınlandı, takip etmek | Tablo otomatik güncellenir: durum, linkler, tarih |

> **Neden onay adımı var?** Yapay zekâ bazen tuhaf bir cümle kurar ya da konuyla alakasız bir arka plan seçer. Senin hesabında, senin adınla yayın yapacağı için son sözü sana bırakıyoruz. İstersen bu adımı sonra kaldırabilirsin (bkz. Özelleştirme).

## Başlamadan önce

> **n8n'e yeni misin?** Önce [Sıfırdan Başlangıç rehberini](../docs/tr/baslangic.md) oku. 20 dakika sürer, sonra buraya dön.

Bu akış 01'den daha fazla servise bağlanıyor. Kurulum ilk seferde **1–2 saat** sürebilir; en uzun kısım Instagram bağlantısı. Acele etme, her adım aşağıda tek tek anlatılıyor.

İhtiyacın olanlar:

| Ne | Neden | Ücret |
|---|---|---|
| Çalışan bir n8n | Akışı çalıştırmak için. **Onay düğmeleri için n8n'in internetten erişilebilir olması gerekir** (aşağıda "Önemli" kutusuna bak). | n8n Cloud ücretli, kendi sunucun ücretsiz |
| Google hesabı | Fikir tablosu (Sheets) ve YouTube kanalı | Ücretsiz |
| OpenAI API hesabı | Senaryoyu yazmak için | Kullandıkça öde; video başına çok düşük |
| [Pexels](https://www.pexels.com/api/) API anahtarı | Ücretsiz arka plan videoları | Ücretsiz |
| [Creatomate](https://creatomate.com) hesabı | Videoyu üretmek (montaj) için | Ücretli servis; güncel fiyat ve deneme koşulları için sitesine bak |
| Instagram **profesyonel** hesabı + bağlı bir Facebook Sayfası | Reels paylaşmak için | Ücretsiz |
| Telegram | Onay mesajları için | Ücretsiz |

> ⚠️ **Önemli: onay düğmeleri ve localhost**
> Telegram'daki "✅ Paylaş" düğmesi, n8n'inin internet adresine bir link açar. n8n'i kendi bilgisayarında (`localhost`) çalıştırıyorsan bu link **telefonundan açılmaz**. İki çözüm:
> - n8n Cloud ya da internetten erişilebilen bir sunucu kullan (önerilen), veya
> - Telegram'ı aynı bilgisayarda (Telegram Desktop) açıp düğmeye oradan bas.

## Sade anlatım: akış adım adım ne yapıyor?

1. **Her sabah 10:00'da uyanır** ve tablodaki `Fikirler` sayfasına bakar: durumu `bekliyor` olan ilk satırı alır.
2. **O satırı `hazırlanıyor` yapar.** Böylece onay beklerken ertesi gün aynı fikir tekrar seçilmez.
3. **Senaryoyu yazar.** Yapay zekâya konuyu verir. Geri gelenler: dikkat çeken bir açılış cümlesi, 3 kısa sahne, bir "takip et" cümlesi, başlık, açıklama, hashtag'ler ve arka plan için bir arama kelimesi.
4. **Arka plan bulur.** Pexels'te o kelimeyle dikey bir stok video arar (örneğin "coffee morning").
5. **Video planını hazırlar.** Her cümlenin ekranda kaç saniye kalacağını, uzunluğuna göre hesaplar. Toplam video 12–20 saniye olur.
6. **Videoyu üretir.** Planı Creatomate'e gönderir ve 20 saniyede bir "bitti mi?" diye sorar. Video hazır olunca bir indirme linki gelir.
7. **Sana sorar.** Telegram'a başlığı, açıklamayı ve video linkini gönderir, iki düğmeyle bekler: **✅ Paylaş** / **❌ Vazgeç**.
8. **Paylaş dersen iki işi aynı anda yapar:**
   - Videoyu indirir ve YouTube'a Shorts olarak yükler.
   - Instagram'a "bu videoyu Reel olarak hazırla" der, 30 saniyede bir kontrol eder, hazır olunca yayınlar ve linkini alır.
9. **Kaydeder ve haber verir.** Tablodaki satırı `yayınlandı` yapar, YouTube ve Instagram linklerini ve tarihi yazar, Telegram'a "✅ Yayında" mesajı atar.
10. **Vazgeç dersen** satırı `reddedildi` yapar. Fikri beğenip tekrar denemek istersen durumu yeniden `bekliyor` yapman yeterli.

## Teknik akış

```
Her gün 10:00 ─► Bekleyen fikirleri al ─► 1 tane seç ─► "hazırlanıyor" yap ─► Senaryo yaz (+ OpenAI, + format)
   ─► Pexels'te arka plan bul ─► Video planı ─► Creatomate'e gönder ─► [20 sn bekle ─► durum?] ─┬─ ready ─► Telegram onayı
                                                                                     ├─ failed ─► Hata uyarısı
                                                                                     └─ wait ──► (tekrar bekle)
Telegram onayı ─► Onaylandı mı? ─┬─ evet ─┬─► Videoyu indir ─► YouTube'a yükle ───────────────────────────┐
                                 │        └─► Reel hazırla ─► [30 sn bekle ─► durum?] ─► Yayınla ─► Link al ─┴─► Birleştir ─► Tabloyu güncelle ─► "Yayında" mesajı
                                 └─ hayır ─► "reddedildi" yap
```

| Düğüm | Tür | Görevi |
|---|---|---|
| Every Day at 10:00 | `scheduleTrigger` | Akışı her gün 10:00'da başlatır |
| Get Waiting Ideas | `googleSheets` (read) | `status = bekliyor` olan satırları okur |
| Pick One Idea | `limit` | Yalnızca ilk satırı geçirir: günde bir video |
| Mark In Progress | `googleSheets` (update) | Satırı `hazırlanıyor` yapar |
| Write Video Script | `chainLlm` | Senaryoyu yazar |
| OpenAI Chat Model | `lmChatOpenAi` | Senaryoyu yazan model (`gpt-4o-mini`) |
| Script Format | `outputParserStructured` | Cevabın her seferinde aynı alanlarla gelmesini sağlar |
| Find Background Video | `httpRequest` → Pexels | Dikey stok video arar |
| Build Video Plan | `code` | Sahne sürelerini hesaplar, Creatomate'in anlayacağı video tarifini (RenderScript) hazırlar, açıklamaya hashtag ve Pexels kaynağını ekler |
| Render Video | `httpRequest` → Creatomate | Videoyu üretmeye başlar |
| Wait for Render / Check Render / Render Status | `wait`, `httpRequest`, `switch` | Video bitene kadar 20 saniyede bir kontrol eder |
| Render Failed Alert | `telegram` | Üretim başarısız olursa haber verir |
| Ask for Approval | `telegram` (send and wait) | Onay düğmeli mesajı gönderir ve cevabı bekler |
| Approved? | `if` | Cevaba göre yolu seçer |
| Download Video / Upload to YouTube | `httpRequest`, `youTube` | Videoyu indirip Shorts olarak yükler |
| Create Instagram Reel / Wait / Check / Reel Status | `facebookGraphApi`, `wait`, `switch` | Instagram'ın videoyu işlemesini bekler |
| Publish Reel / Get Reel Link | `facebookGraphApi` | Reel'i yayınlar ve linkini alır |
| Instagram Error Alert | `telegram` | Instagram videoyu reddederse haber verir |
| Merge → Mark Published → Published Alert | `merge`, `googleSheets`, `telegram` | İki platform da bitince tabloyu günceller ve haber verir |
| Mark Skipped | `googleSheets` | "Vazgeç" denirse satırı `reddedildi` yapar |

## Kurulum

### 1. İçe aktar

`workflow.json` dosyasını indir. n8n'de **Create Workflow** de, sağ üstteki **⋯** menüsünden **Import from File...** seç. Ayrıntılı anlatım: [başlangıç rehberi, 4. adım](../docs/tr/baslangic.md#4-bu-repodan-bir-akışı-içe-aktar).

Kırmızı uyarılar normal: dosyada hiçbir şifre ya da anahtar yok.

### 2. Fikir tablosunu hazırla

1. [sheets.new](https://sheets.new) ile yeni bir tablo aç.
2. Alttaki **Sayfa1** sekmesine sağ tıkla → **Yeniden adlandır** → `Fikirler`.
3. **A1** hücresine tıkla ve şu satırı yapıştır (sekmelerle ayrılmış, her başlık kendi sütununa yerleşir):

```
topic	language	status	video_url	youtube_url	instagram_url	published_at
```

4. Altına birkaç fikir yaz. **Yalnızca ilk üç sütunu sen doldurursun**, gerisini akış yazar:

| topic | language | status |
|---|---|---|
| Kahve içmek için en doğru saat | tr | bekliyor |
| 3 tips to focus while working from home | en | bekliyor |
| Telefonda pil ömrünü uzatmanın 3 yolu | tr | bekliyor |

- `topic`: videonun konusu. Ne kadar net yazarsan senaryo o kadar iyi olur.
- `language`: `tr` ya da `en`. Videodaki yazılar, başlık ve açıklama bu dilde olur.
- `status`: yeni fikirlere `bekliyor` yaz. Akış bunu sırasıyla `hazırlanıyor` → `yayınlandı` (ya da `reddedildi`) yapar.

5. Tablonun adres çubuğundaki `/d/` ile `/edit` arasındaki kısmı kopyala. Akıştaki **dört** Sheets düğümünde (`Get Waiting Ideas`, `Mark In Progress`, `Mark Skipped`, `Mark Published`) **Document** alanındaki `YOUR_SHEET_ID` yerine yapıştır.

> Durum değerleri Türkçe karakterli (`yayınlandı`). Tabloya elle yazarken `bekliyor` kelimesini aynen yaz; akış yalnızca bu kelimeyi arar.

### 3. Credential'ları bağla

Toplam 7 bağlantı var. Hepsini ilk seferde yapmak zorunda değilsin: önce 1–5'i bağlayıp videonun üretildiğini görmek, sonra YouTube ve Instagram'a geçmek daha az yorucudur.

| # | Düğüm(ler) | Credential türü | Nasıl alınır? |
|---|---|---|---|
| 1 | 4 Sheets düğümü | **Google Sheets OAuth2 API** | [Google bağlantı rehberi](../docs/tr/google-baglantisi.md) |
| 2 | OpenAI Chat Model | **OpenAI API** | [platform.openai.com/api-keys](https://platform.openai.com/api-keys). Hesapta kredi olmalı. |
| 3 | Find Background Video | **Header Auth** | Aşağıda: *Pexels anahtarı* |
| 4 | Render Video, Check Render | **Header Auth** (ayrı bir tane) | Aşağıda: *Creatomate anahtarı* |
| 5 | 4 Telegram düğümü | **Telegram API** | @BotFather → `/newbot` → token. Ayrıntı: [01'in README'si, 3. adım](../01-akilli-fatura-ayristirici/README.md#3-yer-tutucuları-değiştir) |
| 6 | Upload to YouTube | **YouTube OAuth2 API** | [Google bağlantı rehberi, YouTube bölümü](../docs/tr/google-baglantisi.md#youtube-için-ek-adımlar) |
| 7 | 4 Instagram düğümü | **Facebook Graph API** | [Instagram bağlantı rehberi](../docs/tr/instagram-baglantisi.md) |

**Pexels anahtarı** (ücretsiz)
1. [pexels.com/api](https://www.pexels.com/api/) adresine git, hesap aç ve **Your API Key** bölümünden anahtarını kopyala.
2. n8n'de `Find Background Video` düğümünü aç → **Credential for Header Auth** → **Create new credential**.
3. **Name:** `Authorization` · **Value:** anahtarın (başına bir şey ekleme). **Save**.

**Creatomate anahtarı**
1. [creatomate.com](https://creatomate.com) adresinde hesap aç. **Project Settings** (proje ayarları) sayfasında API anahtarını bul ve kopyala.
2. n8n'de `Render Video` düğümünü aç → **Credential for Header Auth** → **Create new credential**.
3. **Name:** `Authorization` · **Value:** `Bearer ` + anahtarın. Yani `Bearer` yaz, bir boşluk bırak, anahtarı yapıştır. **Save**.
4. `Check Render` düğümünde listeden aynı credential'ı seç.

> İki ayrı Header Auth oluşturacaksın: biri Pexels, biri Creatomate için. Karışmasın diye credential'lara ad ver (örneğin "Pexels" ve "Creatomate").

### 4. Kalan yer tutucuları değiştir

| Nerede | Ne yazılacak |
|---|---|
| 4 Telegram düğümü → **Chat ID** | `YOUR_TELEGRAM_CHAT_ID` yerine chat ID'n ([nasıl bulunur?](../01-akilli-fatura-ayristirici/README.md#3-yer-tutucuları-değiştir)) |
| `Create Instagram Reel` ve `Publish Reel` → **Node** | `YOUR_IG_USER_ID` yerine Instagram hesap ID'n ([Instagram rehberi, 5. adım](../docs/tr/instagram-baglantisi.md#5-instagram-hesap-idni-bul)) |

### 5. Adım adım test et

Her şeyi birden denemek yerine parça parça ilerle:

1. Tabloya bir test fikri ekle (`status = bekliyor`).
2. Tuvalin altındaki **Test workflow** düğmesine bas. Düğümler sırayla yeşile döner, `Wait for Render` birkaç tur dönebilir. Bu normal: video üretiliyor.
3. Birkaç dakika içinde Telegram'a onay mesajı gelir. **İlk denemede ❌ Vazgeç'e bas.** Böylece hiçbir yerde yayın yapılmadan videoyu görmüş olursun: mesajdaki linke tıkla ve izle. Beğenmediysen konuyu ya da Özelleştirme bölümündeki ayarları değiştir.
4. Tabloda o satırın durumunu tekrar `bekliyor` yap ve yeniden test et. Bu sefer **✅ Paylaş**'a bas.
5. YouTube Studio'da ve Instagram'da videoyu kontrol et. Tabloda linkler ve `yayınlandı` durumu görünmeli, Telegram'a "✅ Yayında" mesajı gelmeli.
6. Her şey yolundaysa sağ üstteki anahtarla akışı **Active** yap. Artık her sabah 10:00'da bir video hazırlayıp sana soracak.

> Bir düğüm kırmızı olursa ona çift tıkla, hata mesajını oku ve aşağıdaki **Sorun giderme** tablosuna bak.

## Bilmen gerekenler

- **YouTube "private" kilidi:** Google, incelemeden (audit) geçmemiş yeni API projelerinden yüklenen videoları otomatik olarak **gizli (private)** yapar. Akış `public` olarak yükler ama YouTube bunu gizliye çevirebilir. Çözüm: videoyu YouTube Studio'dan tek tıkla herkese açık yap ya da Google'dan YouTube API denetimi iste (ücretsiz ama birkaç hafta sürebilir).
- **YouTube kota:** YouTube API'nin günlük ücretsiz kotası vardır ve video yükleme kotanın büyük kısmını harcar. Günde bir-iki video sorun olmaz.
- **Instagram sınırı:** Instagram API'yle 24 saatte en fazla 100 gönderi paylaşılabilir; bu akış için fazlasıyla yeterli.
- **Instagram token süresi:** Instagram rehberindeki "süresiz Sayfa token'ı" adımını atlarsan bağlantı 60 gün sonra düşer.
- **Creatomate linki 30 gün yaşar.** Tablodaki `video_url` bir ay sonra çalışmaz. Videoyu saklamak istiyorsan YouTube'daki kopya kalıcıdır; ayrıca Drive'a da yükleyebilirsin (bkz. Özelleştirme).
- **Pexels kaynağı:** Pexels videoları ücretsizdir. Akış videonun altına ve açıklamaya çekenin adını yazar, Pexels de bunu rica eder.
- **TikTok ve LinkedIn neden yok?** TikTok'un video paylaşma API'si uygulama incelemesi istiyor; LinkedIn'in n8n düğümü şu an video paylaşmayı desteklemiyor. İkisini de bu akışa eklemek istersen çoklu platform paylaşım servisleri (Upload-Post, Blotato, Ayrshare gibi) bir HTTP Request düğümüyle bağlanabilir. Bunlar ücretli üçüncü taraf servisler; bu repoda test edilmedi.

## Özelleştirme

- **Onay adımını kaldırmak:** `Render Status`'un `ready` çıkışını doğrudan `Download Video` ve `Create Instagram Reel` düğümlerine bağla, `Ask for Approval` ve `Approved?` düğümlerini sil. Önerilmez: ilk birkaç haftayı onaylı geçir, videoların kalitesinden emin ol.
- **Saati değiştirmek:** `Every Day at 10:00` düğümünde **Trigger at Hour** değerini değiştir. Günde iki video için ikinci bir kural ekle.
- **Video görünümü:** `Build Video Plan` kodunda `font_size` (yazı boyutu), `background_color` (yazının arkasındaki kutu), `fill_color` (arka plan videosu bulunamazsa kullanılan renk) ve `secondsFor` (sahne süresi) değerleriyle oynayabilirsin.
- **Müzik eklemek:** `elements` listesine `{ type: 'audio', track: 4, source: 'https://...mp3', duration: total, volume: '30%', audio_fade_out: 2 }` ekle. Telif hakkı olmayan bir müzik kullan.
- **Seslendirme:** Senaryoyu OpenAI ya da ElevenLabs ile sese çevirip `audio` olarak eklemek mümkün; ileride ayrı bir akış olarak eklenecek.
- **Başka bir model:** `OpenAI Chat Model` yerine Anthropic, Gemini ya da Ollama sohbet modeli bağlayabilirsin.

## Sorun giderme

| Belirti | Sebep ve çözüm |
|---|---|
| Akış çalışıyor ama hiçbir şey olmuyor | Tabloda `status = bekliyor` olan satır yok ya da sayfa adı `Fikirler` değil. |
| Pexels'te 401 hatası | Header Auth'ta **Name** tam olarak `Authorization` olmalı, Value'da yalnızca anahtar olmalı. |
| Creatomate'te 401 hatası | Value `Bearer ANAHTAR` biçiminde olmalı; "Bearer" ile anahtar arasında bir boşluk. |
| Creatomate'te 402 hatası | Creatomate hesabında kredi bitmiş. |
| Video siyah arka planlı | Pexels uygun dikey video bulamadı; akış düz renkli arka planla devam etti. Konuyu ya da `search_keyword` kuralını değiştir. |
| Onay düğmesine basınca sayfa açılmıyor | n8n localhost'ta çalışıyor. Başlamadan önce bölümündeki "Önemli" kutusuna bak. |
| Instagram'da `(#10) ... permission` hatası | Token'da `instagram_content_publish` izni yok. [Instagram rehberi](../docs/tr/instagram-baglantisi.md), 3. adım. |
| Instagram Error Alert geldi | Instagram videoyu işleyemedi. Mesajdaki hata kodunu [Instagram rehberindeki](../docs/tr/instagram-baglantisi.md#sorun-giderme) tabloda ara. |

## Lisans

[MIT](../LICENSE)
