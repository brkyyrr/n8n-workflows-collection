# 03 · LinkedIn Paylaşım Planlayıcı

🇹🇷 Türkçe · [🇬🇧 English](README.en.md)

LinkedIn gönderilerini bir Google Sheets tablosuna tarih ve saatiyle yazarsın. Zamanı gelince akış gönderiyi Telegram'dan sana gösterir. **✅ Paylaş** dersen LinkedIn'de senin adınla paylaşır, gönderi linkini tabloya yazar.

![Akış önizlemesi](preview.png)

## Ne işe yarar?

| Önce | Sonra |
|---|---|
| Paylaşım saatini hatırlamak, o an LinkedIn'i açıp metni yapıştırmak | Haftanın gönderilerini pazar akşamı tabloya yazmak |
| Hangi gönderi ne zaman paylaşıldı, takip etmek | Tablo kendiliğinden güncellenir: durum, link, saat |
| Planlanmış gönderiyi son anda kontrol edememek | Her gönderi paylaşılmadan önce telefonuna gelir |

> **Neden onay adımı var?** Gönderi senin adınla çıkıyor. Bir haber, bir kriz ya da sadece fikrini değiştirmiş olman, planlanmış bir gönderiyi o gün yanlış kılabilir. Son söz her zaman sende.

**Hazır örnek:** Bu klasördeki [`ornek-paylasimlar.csv`](ornek-paylasimlar.csv) dosyasında bu repodaki 01, 02 ve 03 akışlarını tanıtan üç gönderi, görselleriyle birlikte hazır. Tabloya aktarıp hemen deneyebilirsin.

## Başlamadan önce

> **n8n'e yeni misin?** Önce [Sıfırdan Başlangıç rehberini](../docs/tr/baslangic.md) oku. 20 dakika sürer, sonra buraya dön.

İhtiyacın olanlar:

| Ne | Neden | Ücret |
|---|---|---|
| Çalışan bir n8n | **Onay düğmeleri için internetten erişilebilir olmalı** (aşağıdaki "Önemli" kutusuna bak) | n8n Cloud ücretli, kendi sunucun ücretsiz |
| Google hesabı | Gönderi tablosu | Ücretsiz |
| LinkedIn hesabı ve bir LinkedIn geliştirici uygulaması | Senin adına paylaşım yapmak için | Ücretsiz |
| Telegram | Onay mesajları için | Ücretsiz |

Kurulum süresi: ilk kez yapıyorsan yaklaşık 45 dakika. En uzun kısım LinkedIn bağlantısı.

> ⚠️ **Önemli: onay düğmeleri ve localhost**
> Telegram'daki "✅ Paylaş" düğmesi n8n'inin internet adresine bir link açar. n8n yalnızca kendi bilgisayarında (`localhost`) çalışıyorsa bu link telefondan açılmaz. n8n Cloud ya da bir sunucu kullan, veya düğmeye aynı bilgisayardaki Telegram Desktop'tan bas.

> ⚠️ **LinkedIn bağlantısı 60 günde bir yenilenmeli.** LinkedIn, kişisel uygulamalara 60 gün geçerli anahtar veriyor ve kendiliğinden yenilemiyor. Takvimine "LinkedIn bağlantısını yenile" diye 55 gün sonrası için hatırlatma koy. Nasıl yenileneceği [LinkedIn rehberinde](../docs/tr/linkedin-baglantisi.md#60-günde-bir-yenileme).

## Sade anlatım: akış adım adım ne yapıyor?

1. **15 dakikada bir uyanır** ve tablodaki `Paylasimlar` sayfasında durumu `bekliyor` olan satırlara bakar.
2. **Zamanı gelmiş olanı seçer.** `publish_at` saati geçmiş satırlardan en eskisini alır. Hiçbirinin zamanı gelmemişse sessizce durur.
3. **Satırı `onay bekliyor` yapar.** Sen cevap verene kadar aynı gönderi bir daha sorulmaz.
4. **Telegram'dan sorar.** Gönderinin metnini, planlanan saati, karakter sayısını ve görsel olup olmadığını gösterir: **✅ Paylaş** / **❌ Vazgeç**.
5. **Paylaş dersen:**
   - Satırda görsel linki varsa görseli indirir ve gönderiyi görselli paylaşır.
   - Yoksa yalnızca metin olarak paylaşır.
6. **Kaydeder ve haber verir.** Satırı `paylaşıldı` yapar, gönderinin linkini ve saati yazar, Telegram'a linki gönderir.
7. **Vazgeç dersen** satırı `reddedildi` yapar.
8. **LinkedIn hata verirse** (metin çok uzunsa, bağlantının süresi dolmuşsa) Telegram'a hatayı yazar ve satırı `hata` yapar.

## Teknik akış

```
15 dakikada bir ─► Bekleyen gönderileri al ─► Zamanı geleni seç ─► "onay bekliyor" yap ─► Telegram onayı ─► Onaylandı mı?
   evet ─► Görsel var mı? ─┬─ evet ─► Görseli indir ─► Görselli paylaş ─┬─ başarılı ─► "paylaşıldı" yap ─► Bildirim
                           └─ hayır ─► Metin paylaş ────────────────────┤
                                                                         └─ hata ─────► Hata uyarısı ─► "hata" yap
   hayır ─► "reddedildi" yap
```

| Düğüm | Tür | Görevi |
|---|---|---|
| Every 15 Minutes | `scheduleTrigger` | Akışı 15 dakikada bir başlatır |
| Get Waiting Posts | `googleSheets` (read) | `status = bekliyor` olan satırları okur |
| Pick Due Post | `code` | Tarihleri okur (`2026-12-15 09:00` ya da `15.12.2026 09:00`), zamanı gelen en eski gönderiyi seçer, karakter sayısını hesaplar |
| Mark Awaiting Approval | `googleSheets` (update) | Satırı `onay bekliyor` yapar |
| Ask for Approval | `telegram` (send and wait) | Onay düğmeli mesajı gönderir ve cevabı bekler |
| Approved? / Has Image? | `if` | Cevaba ve görsel olup olmadığına göre yolu seçer |
| Download Image | `httpRequest` | Görseli linkten indirir |
| Post with Image / Post Text Only | `linkedIn` | Gönderiyi senin adınla, herkese açık paylaşır. Hata olursa ikinci çıkıştan devam eder. |
| Mark Posted → Posted Alert | `googleSheets`, `telegram` | Linki ve saati yazar, sana bildirir |
| Post Failed Alert → Mark Failed | `telegram`, `googleSheets` | Hatayı bildirir, satırı `hata` yapar |
| Mark Skipped | `googleSheets` | "Vazgeç" denirse satırı `reddedildi` yapar |

Akışın saat dilimi **Europe/Istanbul** olarak ayarlı. Başka bir ülkedeysen: akış ekranında **⋯ → Settings → Timezone**.

## Kurulum

### 1. İçe aktar

`workflow.json` dosyasını indir. n8n'de **Create Workflow** de, sağ üstteki **⋯** menüsünden **Import from File...** seç. Ayrıntılı anlatım: [başlangıç rehberi, 4. adım](../docs/tr/baslangic.md#4-bu-repodan-bir-akışı-içe-aktar).

### 2. Gönderi tablosunu hazırla

**Kolay yol: örnek tabloyu içe aktar**
1. Bu klasördeki [`ornek-paylasimlar.csv`](ornek-paylasimlar.csv) dosyasını aç ve **Download raw file** simgesiyle indir.
2. [sheets.new](https://sheets.new) ile yeni bir tablo aç.
3. **Dosya → İçe aktar → Yükle** de ve CSV dosyasını seç. **İçe aktarma konumu** olarak **Mevcut sayfayı değiştir**'i seç, **Verileri içe aktar** de.
4. Alttaki sayfa sekmesine sağ tıkla → **Yeniden adlandır** → `Paylasimlar`.
5. `publish_at` sütunundaki tarihleri kendi takvimine göre değiştir.

**Ya da sıfırdan:**
1. [sheets.new](https://sheets.new) ile yeni bir tablo aç, sayfanın adını `Paylasimlar` yap.
2. **A1** hücresine şu satırı yapıştır:

```
publish_at	text	image_url	status	post_url	posted_at	note
```

3. Gönderilerini yaz. **İlk dört sütunu sen doldurursun:**

| Sütun | Ne yazılır | Örnek |
|---|---|---|
| `publish_at` | Paylaşım tarihi ve saati | `2026-12-15 09:00` |
| `text` | Gönderinin metni, en fazla 3000 karakter. Hücrede yeni satır için **Ctrl+Enter**. | |
| `image_url` | İsteğe bağlı. Görselin **doğrudan** linki (sonu `.png` / `.jpg` olan, tarayıcıda yalnızca görseli açan link) | `https://raw.githubusercontent.com/.../preview.png` |
| `status` | `bekliyor` | `bekliyor` |

> **Tarih ipucu:** Google Sheets bazen tarihi kendi biçimine çevirir (`15.12.2026 09:00:00` gibi). Akış bu biçimleri de tanır. Yine de garanti olsun istersen `publish_at` sütununu seç → **Biçim → Sayı → Düz metin** yap, sonra tarihleri yaz.

> **Görsel ipucu:** Google Drive linkleri doğrudan görsel linki değildir, çalışmaz. GitHub'daki bir görselin doğrudan linki için görsele tıkla, sonra **Raw** düğmesine bas ve adresi kopyala.

4. Adres çubuğundaki `/d/` ile `/edit` arasındaki kısmı kopyala. Akıştaki **beş** Sheets düğümünde (`Get Waiting Posts`, `Mark Awaiting Approval`, `Mark Skipped`, `Mark Posted`, `Mark Failed`) `YOUR_SHEET_ID` yerine yapıştır.

### 3. Credential'ları bağla

| Düğüm(ler) | Credential türü | Nasıl alınır? |
|---|---|---|
| 5 Sheets düğümü | **Google Sheets OAuth2 API** | [Google bağlantı rehberi](../docs/tr/google-baglantisi.md) |
| 3 Telegram düğümü | **Telegram API** | @BotFather → `/newbot` → token ([ayrıntı](../01-akilli-fatura-ayristirici/README.md#3-yer-tutucuları-değiştir)) |
| Post with Image, Post Text Only | **LinkedIn OAuth2 API** | [LinkedIn bağlantı rehberi](../docs/tr/linkedin-baglantisi.md), adım adım |

### 4. Kalan ayarlar

| Nerede | Ne yapılacak |
|---|---|
| 3 Telegram düğümü → **Chat ID** | `YOUR_TELEGRAM_CHAT_ID` yerine chat ID'ni yaz ([nasıl bulunur?](../01-akilli-fatura-ayristirici/README.md#3-yer-tutucuları-değiştir)) |
| `Post with Image` ve `Post Text Only` → **Person** | Listeden **kendi adını** seç. Liste boşsa LinkedIn credential'ı bağlı değil. |

### 5. Test et

1. Tabloya bir test gönderisi ekle. `publish_at` olarak **birkaç dakika önceki** bir saati yaz, `status = bekliyor`.
2. **Test workflow** de. Telegram'a onay mesajı gelir.
3. **İlk denemede ❌ Vazgeç'e bas.** Mesajın nasıl göründüğünü gör; satır `reddedildi` olur, LinkedIn'de hiçbir şey paylaşılmaz.
4. Durumu tekrar `bekliyor` yap, yeniden test et ve bu sefer **✅ Paylaş**'a bas. LinkedIn profilinde gönderiyi kontrol et.
5. Her şey yolundaysa akışı **Active** yap. Artık 15 dakikada bir tabloya bakar.

> LinkedIn aynı metni ikinci kez paylaşmana izin vermez ("duplicate" hatası). Test gönderisini tekrar denemek istersen metne bir kelime ekle.

## Bilmen gerekenler

- **İlk yoruma link eklenemiyor.** n8n'in LinkedIn düğümü yorum yazamıyor. Linki gönderi metninin içine koy (örnek tablodaki gibi) ya da gönderi paylaşıldıktan sonra yorumu elle yaz.
- **Video paylaşılamıyor.** LinkedIn düğümü şu an metin, görsel ve makale linki paylaşabiliyor; video desteklemiyor.
- **Şirket sayfası adına paylaşım** bu akışta yok. LinkedIn bunun için ek izin (Community Management API) istiyor ve onay süreci var.
- **Zamanlama hassasiyeti:** Akış 15 dakikada bir baktığı ve sonra senin onayını beklediği için gönderi tam 09:00'da değil, 09:00 ile senin ✅'e bastığın an arasında çıkar.

## Özelleştirme

- **Onaysız paylaşım:** `Mark Awaiting Approval`'ı doğrudan `Has Image?`'e bağla, `Ask for Approval` ve `Approved?` düğümlerini sil. Önerilmez.
- **Daha sık kontrol:** `Every 15 Minutes` düğümünde aralığı 5 dakikaya indirebilirsin.
- **Bağlantılar arası görünürlük:** LinkedIn düğümlerinde **Additional Fields → Visibility** değerini `Connections` yaparsan gönderiyi yalnızca bağlantıların görür.
- **Yapay zekâyla metin:** Tabloda yalnızca konu yazıp metni bir LLM düğümüyle ürettirmek mümkün (02'deki gibi). İleride ayrı bir akış olarak eklenecek.

## Sorun giderme

| Belirti | Sebep ve çözüm |
|---|---|
| Akış çalışıyor ama hiçbir şey olmuyor | Zamanı gelmiş `bekliyor` satırı yok, tarih okunamıyor ya da sayfa adı `Paylasimlar` değil. |
| Onay düğmesi açılmıyor | n8n localhost'ta çalışıyor. "Önemli" kutusuna bak. |
| `unauthorized_scope_error` | LinkedIn credential'ında **Organization Support** ya da **Legacy** açık kalmış. [LinkedIn rehberi, 4. adım](../docs/tr/linkedin-baglantisi.md#4-n8nde-bağlan). |
| 60 gün sonra `401` / `Unauthorized` | LinkedIn anahtarının süresi doldu. [Yenileme](../docs/tr/linkedin-baglantisi.md#60-günde-bir-yenileme). |
| `Content is a duplicate` | Aynı metni daha önce paylaşmışsın. Metni değiştir. |
| Görselli gönderide hata | `image_url` doğrudan görsel linki değil (örneğin bir Drive sayfası). Görseli tarayıcıda açınca yalnızca görsel görünmeli. |
| Metin çok uzun uyarısı | LinkedIn en fazla 3000 karakter kabul eder. Metni kısalt. |

## Lisans

[MIT](../LICENSE)
