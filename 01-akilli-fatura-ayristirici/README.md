# 01 · Akıllı Fatura Ayrıştırıcı

🇹🇷 Türkçe · [🇬🇧 English](README.en.md)

Gmail'e PDF fatura geldiğinde fatura no, tarih, satıcı, VKN, KDV ve toplam tutar gibi alanları yapay zekâyla çıkarır. PDF'i Google Drive'a arşivler, satırı Google Sheets'e ekler. Tutarlar birbirini tutmuyorsa ya da zorunlu bir alan eksikse Telegram'dan haber verir.

![Akış önizlemesi](preview.png)

## Ne işe yarar?

| Önce | Sonra |
|---|---|
| Her faturayı açıp tabloya elle yazmak | Fatura geldikten birkaç dakika sonra tabloda |
| PDF'leri klasörlere tek tek kaydetmek | Tarih önekiyle Drive'a otomatik arşiv |
| Yazım hatalarını ay sonunda fark etmek | `ara toplam + KDV ≠ toplam` ise anında uyarı |

## Başlamadan önce

> **n8n'e yeni misin?** Önce [Sıfırdan Başlangıç rehberini](../docs/tr/baslangic.md) oku: n8n'in kurulumu, temel kavramlar ve bir akışı içe aktarma orada anlatılıyor. 20 dakika sürer, sonra buraya dön.

İhtiyacın olanlar:
- Çalışan bir n8n (n8n Cloud ya da kendi bilgisayarında)
- Bir Gmail hesabı (Drive ve Sheets de aynı hesaptan)
- Birkaç dolar kredi yüklenmiş bir OpenAI API hesabı
- Telegram (uyarıları almak için)

Kurulum süresi: ilk kez yapıyorsan yaklaşık 30–45 dakika. En uzun kısım Google bağlantısı.

## Sade anlatım: akış adım adım ne yapıyor?

1. **Bekler.** Her 5 dakikada bir Gmail'e bakar: "`faturalar` etiketli, PDF ekli, okunmamış yeni bir e-posta var mı?"
2. **Ayırır.** Bir e-postada üç PDF varsa üçünü ayrı ayrı ele alır. PDF olmayan ekleri (logo, imza görseli) atlar.
3. **İki işi aynı anda yapar:**
   - PDF'i Google Drive'daki klasörüne, başına tarih ekleyerek kaydeder: `2026-12-10_fatura.pdf`.
   - PDF'in içindeki yazıyı okur ve yapay zekâya verir: "Bu faturanın numarası, tarihi, satıcısı, KDV'si ve toplamı ne?" Yapay zekâ cevabı düzenli bir form halinde döndürür.
4. **Kontrol eder.** "Ara toplam + KDV gerçekten toplamı veriyor mu? Fatura numarası boş mu?" Sorun yoksa faturayı `OK`, varsa `REVIEW` (kontrol et) olarak işaretler.
5. **Kaydeder.** Her faturayı Google Sheets tablosuna bir satır olarak ekler.
6. **Haber verir.** Yalnızca `REVIEW` olanlar için Telegram'a mesaj atar: neyin yanlış olduğunu ve PDF'in linkini yazar.

Sonuç: her faturayı tek tek açmak yerine yalnızca şüpheli olanlara bakarsın.

## Teknik akış

```
Gmail Trigger ─► Split PDF Attachments ─┬─► Extract PDF Text ─► Extract Invoice Fields (+ OpenAI) ─┐
                                        └─► Upload to Google Drive ──────────────────────────────┴─► Merge
Merge ─► Normalize & Validate ─┬─► Append to Google Sheets
                               └─► Needs Review? ──(REVIEW)──► Telegram Alert
```

| Düğüm | Tür | Görevi |
|---|---|---|
| Gmail Trigger | `gmailTrigger` | 5 dakikada bir `label:faturalar has:attachment filename:pdf` aramasıyla okunmamış e-postaları çeker, ekleri indirir |
| Split PDF Attachments | `code` | Bir e-postadaki her PDF'i ayrı bir öğeye (item) böler, PDF olmayan ekleri atlar |
| Extract PDF Text | `extractFromFile` | PDF'in metin katmanını okur |
| Extract Invoice Fields | `informationExtractor` (LangChain) | Metinden JSON şemasına uygun alanları çıkarır |
| OpenAI Chat Model | `lmChatOpenAi` | Çıkarımı yapan model (`gpt-4o-mini`, temperature 0) |
| Upload to Google Drive | `googleDrive` | PDF'i `YYYY-MM-DD_dosyaadi.pdf` adıyla klasöre yükler |
| Merge | `merge` | Yapay zekâ çıktısını ve Drive dosya bilgisini sıra numarasına göre birleştirir |
| Normalize & Validate | `code` | Tutarları sayıya çevirir (`1.234,56` → `1234.56`), zorunlu alanları ve toplamı kontrol eder, `status` alanını `OK` ya da `REVIEW` yapar |
| Append to Google Sheets | `googleSheets` | Her faturayı tabloya bir satır olarak ekler |
| Needs Review? | `if` | Yalnızca `status = REVIEW` olanları geçirir |
| Telegram Alert | `telegram` | Kontrol gereken faturayı nedeniyle ve PDF linkiyle bildirir |

## Kurulum

### 1. İçe aktar

`workflow.json` dosyasını indir. n8n'de **Create Workflow** de, sağ üstteki **⋯** menüsünden **Import from File...** seç ve dosyayı göster. Ayrıntılı anlatım: [başlangıç rehberi, 4. adım](../docs/tr/baslangic.md#4-bu-repodan-bir-akışı-içe-aktar).

Bazı düğümlerde kırmızı uyarı görmen normal: dosyada güvenlik için hiçbir şifre ya da anahtar yok. Bunları şimdi bağlayacaksın.

> n8n 1.x gerekir. "Unknown node type" hatası alırsan n8n'ini güncelle.

### 2. Credential'ları bağla

Aşağıdaki her düğüme çift tıkla, **Credential to connect with → Create new credential** de.

| Düğüm | Credential türü | Nasıl alınır? |
|---|---|---|
| Gmail Trigger | **Gmail OAuth2 API** | [Google bağlantı rehberi](../docs/tr/google-baglantisi.md), adım adım |
| Upload to Google Drive | **Google Drive OAuth2 API** | Aynı rehber, 6. adım: aynı Client ID ve Secret |
| Append to Google Sheets | **Google Sheets OAuth2 API** | Aynı rehber, 6. adım |
| OpenAI Chat Model | **OpenAI API** | [platform.openai.com/api-keys](https://platform.openai.com/api-keys) → **Create new secret key**. Hesabında kredi olmalı; ChatGPT Plus aboneliği API'yi kapsamaz. |
| Telegram Alert | **Telegram API** | Telegram'da **@BotFather**'ı aç → `/newbot` yaz → bota bir ad ve `_bot` ile biten bir kullanıcı adı ver → gelen token'ı yapıştır |

### 3. Yer tutucuları değiştir

Akışta `YOUR_...` ile başlayan üç değer var. Bunlar senin klasörünün, tablonun ve Telegram sohbetinin adresleri.

**Drive klasör ID'si** (`Upload to Google Drive` → **Parent Folder**)
1. Drive'da faturalar için bir klasör aç (örneğin "Faturalar") ve klasörün içine gir.
2. Tarayıcının adres çubuğu şöyle görünür: `https://drive.google.com/drive/folders/1AbCdEfGh...`
3. `/folders/` kısmından sonrasını kopyala ve `YOUR_DRIVE_FOLDER_ID` yerine yapıştır.

**Sheets tablo ID'si** (`Append to Google Sheets` → **Document**)
1. Tabloyu aç (4. adımda hazırlayacağız).
2. Adres şöyle görünür: `https://docs.google.com/spreadsheets/d/1XyZ.../edit`
3. `/d/` ile `/edit` arasındaki kısmı kopyala ve `YOUR_SHEET_ID` yerine yapıştır.

**Telegram chat ID'si** (`Telegram Alert` → **Chat ID**)
1. Telegram'da az önce oluşturduğun botu bul, **Start** de ve bir mesaj yaz ("merhaba" yeterli).
2. Tarayıcıda şu adresi aç (`<TOKEN>` yerine bot token'ını yaz): `https://api.telegram.org/bot<TOKEN>/getUpdates`
3. Çıkan yazıda `"chat":{"id":123456789` kısmını bul. Bu sayı chat ID'n. `YOUR_TELEGRAM_CHAT_ID` yerine yapıştır.

> Sayfada `"result":[]` görürsen bota henüz mesaj atmamışsın demektir. 1. adımı yap ve sayfayı yenile.

### 4. Google Sheets tablosunu hazırla

1. Tarayıcıda [sheets.new](https://sheets.new) adresini aç. Boş bir tablo oluşur.
2. Alttaki **Sayfa1** sekmesine sağ tıkla → **Yeniden adlandır** → `Faturalar` yaz.
3. **A1** hücresine tıkla ve aşağıdaki satırı kopyalayıp yapıştır. Sütunlar arasında sekme (Tab) karakteri olduğu için her başlık kendi sütununa yerleşir.

```
processed_at	invoice_number	invoice_date	seller_name	seller_tax_id	buyer_name	currency	subtotal	vat_amount	total	status	review_reason	drive_link	email_from	email_subject
```

> Başlıklar **aynen** böyle olmalı. n8n verileri sütun adına bakarak yerleştirir; bir harf farkı bile o sütunun boş kalmasına yol açar.

Ne anlama geldikleri: `invoice_number` fatura no, `invoice_date` tarih, `seller_name` / `seller_tax_id` satıcı ve VKN'si, `subtotal` KDV hariç tutar, `vat_amount` KDV, `total` ödenecek tutar, `status` OK ya da REVIEW, `review_reason` kontrol gerekme sebebi, `drive_link` PDF'in Drive linki.

### 5. Gmail etiketini oluştur

Gmail'de sol menüyü aşağı kaydır, **Etiketler** başlığının yanındaki **+** işaretine tıkla ve `faturalar` adlı bir etiket oluştur. Faturaların bu etikete otomatik düşmesi için bir filtre de kurabilirsin (örneğin konu satırında "fatura" geçenler). Farklı bir kural istiyorsan **Gmail Trigger → Search** alanındaki sorguyu değiştir.

### 6. Test et ve aktifleştir

1. Kendine bir e-posta at ve ekine bir PDF fatura koy. Elinde yoksa herhangi bir e-Arşiv faturanın PDF'i ya da internetten bulacağın örnek bir fatura şablonu olur.
2. Gmail'de bu e-postayı `faturalar` etiketiyle etiketle ve **okunmadı** olarak işaretle.
3. n8n'de **Gmail Trigger** düğümüne çift tıkla → **Fetch Test Event**. E-postan sağda görünmeli.
4. Pencereyi kapat, tuvalin altındaki **Test workflow** düğmesine bas. Düğümler sırayla yeşile dönecek.
5. Tabloya bak: yeni bir satır gelmiş olmalı. Drive klasörüne bak: PDF orada olmalı.
6. Toplamı tutmayan bir faturayla tekrar dene; Telegram'a uyarı gelmeli.
7. Her şey yolundaysa sağ üstteki **Inactive** anahtarını **Active** yap. Artık her 5 dakikada bir kendiliğinden çalışır.

Bir düğüm kırmızı olursa ona çift tıkla. Hata mesajı orada yazar. Sık karşılaşılan hatalar için [başlangıç rehberi, 7. adım](../docs/tr/baslangic.md#7-sık-karşılaşılan-sorunlar).

## Özelleştirme

- **Başka bir model:** `OpenAI Chat Model` düğümünü sil, yerine `Anthropic Chat Model`, `Google Gemini Chat Model` ya da yerel çalışan `Ollama Chat Model` bağla. Diğer düğümler değişmez.
- **Yeni alan:** `Extract Invoice Fields` içindeki JSON şemasına alanı ekle (örneğin `due_date`). Sonra `Normalize & Validate` çıktısına ve tablonun başlık satırına da ekle.
- **Telegram yerine Slack veya e-posta:** `Telegram Alert` düğümünü Slack ya da Gmail düğümüyle değiştir.
- **Tolerans:** Toplam kontrolü 0,05 birim sapmaya izin verir. Bunu `Normalize & Validate` kodundaki `> 0.05` kısmından değiştirebilirsin.

## Sınırlamalar

- **Taranmış (görüntü) PDF'ler:** `Extract PDF Text` yalnızca metin katmanı olan PDF'leri okur. Taranmış faturalar için araya bir OCR adımı ekle ya da görüntü okuyabilen bir model kullan.
- **e-Fatura XML / UBL:** Bu akış PDF içindir. GİB e-Fatura XML'leri için `Extract from File → XML` ile alanları doğrudan, yapay zekâsız okumak daha doğru olur.
- **Hassas veri:** Fatura metni seçtiğin model sağlayıcısına gönderilir. Kurum politikan buna izin vermiyorsa Ollama gibi yerel bir model kullan.
- Yapay zekâ çıktısı hatalı olabilir. `REVIEW` durumundaki satırları muhasebeleştirmeden önce bir insan kontrol etmeli.

## Lisans

MIT
