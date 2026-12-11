# 02 · Otomatik Kısa Video Fabrikası

🇹🇷 Türkçe · [🇬🇧 English](README.en.md)

Kısa video hazırlayıp sosyal medyada düzenli paylaşmak istediğinizi ama buna vakit bulamadığınızı biliyorum; bu akışı en çok sorulan bu ihtiyaç için hazırladım. Siz bir Google Sheets tablosuna video fikirlerinizi yazıyorsunuz. Her sabah akış sıradaki fikri alıyor: yapay zekâ 15 saniyelik bir senaryo yazıyor, konuya uygun bir arka plan videosu bulunuyor, dikey (9:16) bir video hazırlanıyor ve Telegram'dan **size soruluyor**. "Paylaş" derseniz video **YouTube Shorts** ve **Instagram Reels**'e yükleniyor, linkler de tabloya yazılıyor.

![Akış önizlemesi](preview.png)

## Ne işe yarar?

| Önce | Sonra |
|---|---|
| Her video için senaryo düşünmek, montaj yapmak, başlık ve hashtag yazmak | Tabloya tek satır konu yazmak |
| Videoyu YouTube ve Instagram'a ayrı ayrı yüklemek | Telegram'da tek tuşa basmak |
| Hangi videonun nerede yayınlandığını takip etmek | Tablo kendiliğinden güncelleniyor: durum, linkler, tarih |

> **Neden onay adımı koydum?** Yapay zekâ bazen tuhaf bir cümle kurabiliyor ya da konuyla alakasız bir arka plan seçebiliyor. Akış sizin hesabınızda, sizin adınıza yayın yapacağı için son sözü size bırakmak istedim. Videoların kalitesinden emin olduktan sonra bu adımı kaldırabilirsiniz (Özelleştirme bölümünde anlattım).

## Başlamadan önce

> **n8n'e yeni misiniz?** Önce [Sıfırdan Başlangıç rehberine](../docs/tr/baslangic.md) göz atmanızı öneririm. 20 dakika kadar sürüyor, sonra buraya dönebilirsiniz.

Bu akış 01'e göre daha fazla servise bağlanıyor, o yüzden kurulumu ilk seferde **1–2 saat** sürebilir. En uzun kısım Instagram bağlantısı. Acele etmeyin, her adımı aşağıda tek tek anlattım.

İhtiyacınız olanlar:

| Ne | Neden | Ücret |
|---|---|---|
| Çalışan bir n8n | Akışı çalıştırmak için. **Onay düğmeleri için n8n'in internetten erişilebilir olması gerekiyor** (aşağıdaki "Önemli" kutusuna bakın). | n8n Cloud ücretli, kendi sunucunuz ücretsiz |
| Google hesabı | Fikir tablosu (Sheets) ve YouTube kanalı | Ücretsiz |
| OpenAI API hesabı | Senaryoyu yazmak için | Kullandıkça ödersiniz; video başına çok düşük |
| [Pexels](https://www.pexels.com/api/) API anahtarı | Ücretsiz arka plan videoları | Ücretsiz |
| [Creatomate](https://creatomate.com) hesabı | Videoyu üretmek (montaj) için | Ücretli bir servis; güncel fiyat ve deneme koşulları için sitesine bakın |
| Instagram **profesyonel** hesabı + bağlı bir Facebook Sayfası | Reels paylaşmak için | Ücretsiz |
| Telegram | Onay mesajları için | Ücretsiz |

> ⚠️ **Önemli: onay düğmeleri ve localhost**
> Telegram'daki "✅ Paylaş" düğmesi, n8n'inizin internet adresine bir link açıyor. n8n'i kendi bilgisayarınızda (`localhost`) çalıştırıyorsanız bu link **telefonunuzdan açılmaz**. İki çözüm var:
> - n8n Cloud ya da internetten erişilebilen bir sunucu kullanmak (benim önerim), veya
> - Telegram'ı aynı bilgisayarda (Telegram Desktop) açıp düğmeye oradan basmak.

## Sade anlatım: akış adım adım ne yapıyor?

1. **Her sabah 10:00'da uyanıyor** ve tablodaki `Fikirler` sayfasına bakıyor: durumu `bekliyor` olan ilk satırı alıyor.
2. **O satırı `hazırlanıyor` yapıyor.** Böylece siz onay verene kadar ertesi gün aynı fikir tekrar seçilmiyor.
3. **Senaryoyu yazıyor.** Yapay zekâya konuyu veriyor. Geri gelenler: dikkat çeken bir açılış cümlesi, 3 kısa sahne, bir "takip et" cümlesi, başlık, açıklama, hashtag'ler ve arka plan için bir arama kelimesi.
4. **Arka plan buluyor.** Pexels'te o kelimeyle dikey bir stok video arıyor (örneğin "coffee morning").
5. **Video planını hazırlıyor.** Her cümlenin ekranda kaç saniye kalacağını uzunluğuna göre hesaplıyor. Toplam video 12–20 saniye oluyor.
6. **Videoyu üretiyor.** Planı Creatomate'e gönderiyor ve 20 saniyede bir "bitti mi?" diye soruyor. Video hazır olunca bir indirme linki geliyor.
7. **Size soruyor.** Telegram'a başlığı, açıklamayı ve video linkini gönderip iki düğmeyle bekliyor: **✅ Paylaş** / **❌ Vazgeç**.
8. **Paylaş derseniz iki işi aynı anda yapıyor:**
   - Videoyu indirip YouTube'a Shorts olarak yüklüyor.
   - Instagram'a "bu videoyu Reel olarak hazırla" diyor, 30 saniyede bir kontrol ediyor, hazır olunca yayınlayıp linkini alıyor.
9. **Kaydedip haber veriyor.** Tablodaki satırı `yayınlandı` yapıyor, YouTube ve Instagram linklerini ve tarihi yazıyor, Telegram'a "✅ Yayında" mesajı atıyor.
10. **Vazgeç derseniz** satırı `reddedildi` yapıyor. Fikri yine de denemek isterseniz durumu tekrar `bekliyor` yapmanız yeterli.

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

### 1. İçe aktarın

`workflow.json` dosyasını indirin. n8n'de **Create Workflow** deyin, sağ üstteki **⋯** menüsünden **Import from File...** seçin. Daha ayrıntılı anlatımı [başlangıç rehberinin 4. adımında](../docs/tr/baslangic.md#4-bu-repodan-bir-akışı-içe-aktarın) bulabilirsiniz.

Kırmızı uyarılar görmeniz normal: güvenlik için dosyaya hiçbir şifre ya da anahtar koymadım.

### 2. Fikir tablosunu hazırlayın

1. [sheets.new](https://sheets.new) ile yeni bir tablo açın.
2. Alttaki **Sayfa1** sekmesine sağ tıklayın → **Yeniden adlandır** → `Fikirler`.
3. **A1** hücresine tıklayıp şu satırı yapıştırın (sekmelerle ayrılmış olduğu için her başlık kendi sütununa yerleşecek):

```
topic	language	status	video_url	youtube_url	instagram_url	published_at
```

4. Altına birkaç fikir yazın. **Yalnızca ilk üç sütunu siz dolduruyorsunuz**, gerisini akış yazıyor:

| topic | language | status |
|---|---|---|
| Kahve içmek için en doğru saat | tr | bekliyor |
| 3 tips to focus while working from home | en | bekliyor |
| Telefonda pil ömrünü uzatmanın 3 yolu | tr | bekliyor |

- `topic`: videonun konusu. Ne kadar net yazarsanız senaryo o kadar iyi oluyor.
- `language`: `tr` ya da `en`. Videodaki yazılar, başlık ve açıklama bu dilde hazırlanıyor.
- `status`: yeni fikirlere `bekliyor` yazın. Akış bunu sırasıyla `hazırlanıyor` → `yayınlandı` (ya da `reddedildi`) yapıyor.

5. Tablonun adres çubuğundaki `/d/` ile `/edit` arasındaki kısmı kopyalayın. Akıştaki **dört** Sheets düğümünde (`Get Waiting Ideas`, `Mark In Progress`, `Mark Skipped`, `Mark Published`) **Document** alanındaki `YOUR_SHEET_ID` yerine yapıştırın.

> Durum değerlerinde Türkçe karakter var (`yayınlandı`). Tabloya elle yazarken `bekliyor` kelimesini aynen yazın; akış yalnızca bu kelimeyi arıyor.

### 3. Hesapları (credential) bağlayın

Toplam 7 bağlantı var. Hepsini ilk seferde yapmak zorunda değilsiniz. Benim önerim: önce 1–5'i bağlayıp videonun üretildiğini görün, sonra YouTube ve Instagram'a geçin. Böylece daha az yorulursunuz.

| # | Düğüm(ler) | Credential türü | Nasıl alınır? |
|---|---|---|---|
| 1 | 4 Sheets düğümü | **Google Sheets OAuth2 API** | [Google bağlantı rehberi](../docs/tr/google-baglantisi.md) |
| 2 | OpenAI Chat Model | **OpenAI API** | [platform.openai.com/api-keys](https://platform.openai.com/api-keys). Hesapta kredi olmalı. |
| 3 | Find Background Video | **Header Auth** | Aşağıda: *Pexels anahtarı* |
| 4 | Render Video, Check Render | **Header Auth** (ayrı bir tane) | Aşağıda: *Creatomate anahtarı* |
| 5 | 4 Telegram düğümü | **Telegram API** | @BotFather → `/newbot` → token. Ayrıntısı [01'in README'sinde, 3. adımda](../01-akilli-fatura-ayristirici/README.md#3-yer-tutucuları-değiştirin) |
| 6 | Upload to YouTube | **YouTube OAuth2 API** | [Google bağlantı rehberi, YouTube bölümü](../docs/tr/google-baglantisi.md#youtube-için-ek-adımlar) |
| 7 | 4 Instagram düğümü | **Facebook Graph API** | [Instagram bağlantı rehberi](../docs/tr/instagram-baglantisi.md) |

**Pexels anahtarı** (ücretsiz)
1. [pexels.com/api](https://www.pexels.com/api/) adresine gidin, hesap açın ve **Your API Key** bölümünden anahtarınızı kopyalayın.
2. n8n'de `Find Background Video` düğümünü açın → **Credential for Header Auth** → **Create new credential**.
3. **Name:** `Authorization` · **Value:** anahtarınız (başına bir şey eklemeyin). **Save**.

**Creatomate anahtarı**
1. [creatomate.com](https://creatomate.com) adresinde hesap açın. **Project Settings** (proje ayarları) sayfasında API anahtarınızı bulup kopyalayın.
2. n8n'de `Render Video` düğümünü açın → **Credential for Header Auth** → **Create new credential**.
3. **Name:** `Authorization` · **Value:** `Bearer ` + anahtarınız. Yani `Bearer` yazın, bir boşluk bırakın, anahtarı yapıştırın. **Save**.
4. `Check Render` düğümünde listeden aynı credential'ı seçin.

> İki ayrı Header Auth oluşturacaksınız: biri Pexels, biri Creatomate için. Karışmasın diye credential'lara ad vermenizi öneririm (örneğin "Pexels" ve "Creatomate").

### 4. Kalan yer tutucuları değiştirin

| Nerede | Ne yazılacak |
|---|---|
| 4 Telegram düğümü → **Chat ID** | `YOUR_TELEGRAM_CHAT_ID` yerine chat ID'niz ([nasıl bulunur?](../01-akilli-fatura-ayristirici/README.md#3-yer-tutucuları-değiştirin)) |
| `Create Instagram Reel` ve `Publish Reel` → **Node** | `YOUR_IG_USER_ID` yerine Instagram hesap ID'niz ([Instagram rehberi, 5. adım](../docs/tr/instagram-baglantisi.md#5-instagram-hesap-idnizi-bulun)) |

### 5. Adım adım test edin

Her şeyi birden denemek yerine parça parça ilerlemenizi öneririm:

1. Tabloya bir test fikri ekleyin (`status = bekliyor`).
2. Tuvalin altındaki **Test workflow** düğmesine basın. Düğümler sırayla yeşile dönecek, `Wait for Render` birkaç tur dönebilir. Bu normal; video o sırada üretiliyor.
3. Birkaç dakika içinde Telegram'a onay mesajı gelecek. **İlk denemede ❌ Vazgeç'e basın.** Böylece hiçbir yerde yayın yapılmadan videoyu görmüş olursunuz: mesajdaki linke tıklayıp izleyin. Beğenmediyseniz konuyu ya da Özelleştirme bölümündeki ayarları değiştirin.
4. Tabloda o satırın durumunu tekrar `bekliyor` yapıp yeniden test edin. Bu sefer **✅ Paylaş**'a basın.
5. YouTube Studio'da ve Instagram'da videoyu kontrol edin. Tabloda linkler ve `yayınlandı` durumu görünmeli, Telegram'a da "✅ Yayında" mesajı gelmeli.
6. Her şey yolundaysa sağ üstteki anahtarla akışı **Active** yapın. Artık her sabah 10:00'da bir video hazırlayıp size soracak.

> Bir düğüm kırmızı olursa ona çift tıklayın, hata mesajını okuyun ve aşağıdaki **Sorun giderme** tablosuna bakın.

## Bilmeniz gerekenler

- **YouTube "private" kilidi:** Google, incelemeden (audit) geçmemiş yeni API projelerinden yüklenen videoları otomatik olarak **gizli (private)** yapıyor. Akış videoyu `public` olarak yüklese de YouTube bunu gizliye çevirebiliyor. Çözümü: videoyu YouTube Studio'dan tek tıkla herkese açık yapmak ya da Google'dan YouTube API denetimi istemek (ücretsiz ama birkaç hafta sürebiliyor).
- **YouTube kotası:** YouTube API'nin günlük ücretsiz bir kotası var ve video yüklemek bu kotanın büyük kısmını harcıyor. Günde bir-iki video sorun olmaz.
- **Instagram sınırı:** Instagram API'siyle 24 saatte en fazla 100 gönderi paylaşılabiliyor; bu akış için fazlasıyla yeterli.
- **Instagram token süresi:** Instagram rehberindeki "süresiz Sayfa token'ı" adımını atlarsanız bağlantı 60 gün sonra düşer.
- **Creatomate linki 30 gün yaşıyor.** Tablodaki `video_url` bir ay sonra çalışmaz. Videoyu saklamak isterseniz YouTube'daki kopya kalıcı; ayrıca Drive'a da yükleyebilirsiniz (Özelleştirme bölümüne bakın).
- **Pexels kaynağı:** Pexels videoları ücretsiz. Akış videonun altına ve açıklamaya çekenin adını yazıyor; Pexels de bunu rica ediyor.
- **TikTok ve LinkedIn neden yok?** TikTok'un video paylaşma API'si uygulama incelemesi istiyor; LinkedIn'in n8n düğümü de şu an video paylaşamıyor. İkisini de eklemek isterseniz Upload-Post, Blotato, Ayrshare gibi çoklu platform paylaşım servislerini bir HTTP Request düğümüyle bağlayabilirsiniz. Bunlar ücretli üçüncü taraf servisler ve ben henüz test etmedim.

## Özelleştirme

- **Onay adımını kaldırmak:** `Render Status`'un `ready` çıkışını doğrudan `Download Video` ve `Create Instagram Reel` düğümlerine bağlayıp `Ask for Approval` ve `Approved?` düğümlerini silebilirsiniz. Ben önermiyorum: ilk birkaç haftayı onaylı geçirip videoların kalitesinden emin olun.
- **Saati değiştirmek:** `Every Day at 10:00` düğümündeki **Trigger at Hour** değerini değiştirin. Günde iki video için ikinci bir kural ekleyin.
- **Video görünümü:** `Build Video Plan` kodunda `font_size` (yazı boyutu), `background_color` (yazının arkasındaki kutu), `fill_color` (arka plan videosu bulunamazsa kullanılan renk) ve `secondsFor` (sahne süresi) değerleriyle oynayabilirsiniz.
- **Müzik eklemek:** `elements` listesine `{ type: 'audio', track: 4, source: 'https://...mp3', duration: total, volume: '30%', audio_fade_out: 2 }` ekleyin. Telif hakkı olmayan bir müzik seçmeyi unutmayın.
- **Seslendirme:** Senaryoyu OpenAI ya da ElevenLabs ile sese çevirip `audio` olarak eklemek mümkün. Bunu ileride ayrı bir akış olarak paylaşmayı planlıyorum.
- **Başka bir model:** `OpenAI Chat Model` yerine Anthropic, Gemini ya da Ollama sohbet modeli bağlayabilirsiniz.

## Sorun giderme

| Belirti | Sebep ve çözüm |
|---|---|
| Akış çalışıyor ama hiçbir şey olmuyor | Tabloda `status = bekliyor` olan satır yok ya da sayfanın adı `Fikirler` değil. |
| Pexels'te 401 hatası | Header Auth'ta **Name** tam olarak `Authorization` olmalı, Value'da yalnızca anahtar olmalı. |
| Creatomate'te 401 hatası | Value `Bearer ANAHTAR` biçiminde olmalı; "Bearer" ile anahtar arasında bir boşluk. |
| Creatomate'te 402 hatası | Creatomate hesabınızda kredi bitmiş. |
| Video siyah arka planlı | Pexels uygun dikey video bulamamış; akış düz renkli bir arka planla devam etmiş. Konuyu ya da `search_keyword` kuralını değiştirin. |
| Onay düğmesine basınca sayfa açılmıyor | n8n localhost'ta çalışıyor. "Başlamadan önce" bölümündeki "Önemli" kutusuna bakın. |
| Instagram'da `(#10) ... permission` hatası | Token'da `instagram_content_publish` izni yok. [Instagram rehberi](../docs/tr/instagram-baglantisi.md), 3. adım. |
| Instagram Error Alert geldi | Instagram videoyu işleyemedi. Mesajdaki hata kodunu [Instagram rehberindeki](../docs/tr/instagram-baglantisi.md#sorun-giderme) tabloda arayın. |

## Lisans

[MIT](../LICENSE)
