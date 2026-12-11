# 01 · Akıllı Fatura Ayrıştırıcı

🇹🇷 Türkçe · [🇬🇧 English](README.en.md)

Gelen faturaları tek tek açıp tabloya yazmak hem sıkıcı hem de hataya açık bir iş. Bu akışı tam da bunun için kurdum. Gmail'e PDF fatura geldiğinde fatura no, tarih, satıcı, VKN, KDV ve toplam tutar gibi bilgileri yapay zekâyla çıkarıyor. PDF'i Google Drive'a arşivliyor, bilgileri Google Sheets'e satır olarak ekliyor. Tutarlar birbirini tutmuyorsa ya da önemli bir alan eksikse size Telegram'dan haber veriyor.

![Akış önizlemesi](preview.png)

## Ne işe yarar?

| Önce | Sonra |
|---|---|
| Her faturayı açıp tabloya elle yazmak | Fatura geldikten birkaç dakika sonra tabloda |
| PDF'leri klasörlere tek tek kaydetmek | Tarih önekiyle Drive'a otomatik arşiv |
| Yazım hatalarını ay sonunda fark etmek | `ara toplam + KDV ≠ toplam` ise anında uyarı |

## Başlamadan önce

> **n8n'e yeni misiniz?** O zaman önce [Sıfırdan Başlangıç rehberine](../docs/tr/baslangic.md) göz atmanızı öneririm. n8n'i nasıl kuracağınızı, temel kavramları ve bir akışı nasıl içe aktaracağınızı orada anlattım. Yaklaşık 20 dakika sürüyor, sonra buraya dönebilirsiniz.

İhtiyacınız olanlar:
- Çalışan bir n8n (n8n Cloud ya da kendi bilgisayarınızda)
- Bir Gmail hesabı (Drive ve Sheets de aynı hesaptan)
- Birkaç dolar kredi yüklenmiş bir OpenAI API hesabı
- Telegram (uyarıları almak için)

Kurulum süresi: İlk kez yapıyorsanız 30–45 dakika kadar sürer. En uzun kısım Google bağlantısı.

## Sade anlatım: akış adım adım ne yapıyor?

1. **Bekliyor.** Her 5 dakikada bir Gmail'e bakıyor: "`faturalar` etiketli, PDF ekli, okunmamış yeni bir e-posta var mı?"
2. **Ayırıyor.** Bir e-postada üç PDF varsa üçünü ayrı ayrı ele alıyor. Logo ya da imza görseli gibi PDF olmayan ekleri atlıyor.
3. **İki işi aynı anda yapıyor:**
   - PDF'i Google Drive'daki klasörünüze, başına tarih ekleyerek kaydediyor: `2026-12-10_fatura.pdf`.
   - PDF'in içindeki yazıyı okuyup yapay zekâya soruyor: "Bu faturanın numarası, tarihi, satıcısı, KDV'si ve toplamı ne?" Yapay zekâ cevabı düzenli bir form halinde geri veriyor.
4. **Kontrol ediyor.** "Ara toplam + KDV gerçekten toplamı veriyor mu? Fatura numarası boş mu?" Sorun yoksa faturayı `OK`, varsa `REVIEW` (kontrol edilmeli) olarak işaretliyor.
5. **Kaydediyor.** Her faturayı Google Sheets tablosuna bir satır olarak ekliyor.
6. **Haber veriyor.** Yalnızca `REVIEW` olanlar için Telegram'a mesaj atıyor; neyin yanlış olduğunu ve PDF'in linkini yazıyor.

Sonuçta bütün faturaları tek tek açmak yerine yalnızca şüpheli olanlara bakmanız yetiyor.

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

### 1. İçe aktarın

`workflow.json` dosyasını indirin. n8n'de **Create Workflow** deyin, sağ üstteki **⋯** menüsünden **Import from File...** seçip dosyayı gösterin. Daha ayrıntılı anlatımı [başlangıç rehberinin 4. adımında](../docs/tr/baslangic.md#4-bu-repodan-bir-akışı-içe-aktarın) bulabilirsiniz.

Bazı düğümlerde kırmızı uyarı görürseniz endişelenmeyin. Güvenlik için dosyaya hiçbir şifre ya da anahtar koymadım; bunları şimdi birlikte bağlayacağız.

> n8n 1.x gerekiyor. "Unknown node type" hatası alırsanız n8n'inizi güncelleyin.

### 2. Hesapları (credential) bağlayın

Aşağıdaki her düğüme çift tıklayın ve **Credential to connect with → Create new credential** deyin.

| Düğüm | Credential türü | Nasıl alınır? |
|---|---|---|
| Gmail Trigger | **Gmail OAuth2 API** | [Google bağlantı rehberinde](../docs/tr/google-baglantisi.md) adım adım anlattım |
| Upload to Google Drive | **Google Drive OAuth2 API** | Aynı rehberin 6. adımı: aynı Client ID ve Secret |
| Append to Google Sheets | **Google Sheets OAuth2 API** | Aynı rehberin 6. adımı |
| OpenAI Chat Model | **OpenAI API** | [platform.openai.com/api-keys](https://platform.openai.com/api-keys) → **Create new secret key**. Hesabınızda kredi olmalı; ChatGPT Plus aboneliği API'yi kapsamıyor. |
| Telegram Alert | **Telegram API** | Telegram'da **@BotFather**'ı açın → `/newbot` yazın → bota bir ad ve sonu `_bot` ile biten bir kullanıcı adı verin → gelen token'ı buraya yapıştırın |

### 3. Yer tutucuları değiştirin

Akışta `YOUR_...` ile başlayan üç değer bıraktım. Bunlar sizin klasörünüzün, tablonuzun ve Telegram sohbetinizin adresleri; her kurulumda farklı oldukları için onları sizin girmeniz gerekiyor.

**Drive klasör ID'si** (`Upload to Google Drive` → **Parent Folder**)
1. Drive'da faturalar için bir klasör açın (örneğin "Faturalar") ve klasörün içine girin.
2. Tarayıcının adres çubuğu şöyle görünecek: `https://drive.google.com/drive/folders/1AbCdEfGh...`
3. `/folders/` kısmından sonrasını kopyalayıp `YOUR_DRIVE_FOLDER_ID` yerine yapıştırın.

**Sheets tablo ID'si** (`Append to Google Sheets` → **Document**)
1. Tabloyu açın (4. adımda birlikte hazırlayacağız).
2. Adres şöyle görünecek: `https://docs.google.com/spreadsheets/d/1XyZ.../edit`
3. `/d/` ile `/edit` arasındaki kısmı kopyalayıp `YOUR_SHEET_ID` yerine yapıştırın.

**Telegram chat ID'si** (`Telegram Alert` → **Chat ID**)
1. Telegram'da az önce oluşturduğunuz botu bulun, **Start** deyin ve bir mesaj yazın ("merhaba" yeterli).
2. Tarayıcıda şu adresi açın (`<TOKEN>` yerine bot token'ınızı yazın): `https://api.telegram.org/bot<TOKEN>/getUpdates`
3. Çıkan yazıda `"chat":{"id":123456789` kısmını bulun. Bu sayı sizin chat ID'niz. `YOUR_TELEGRAM_CHAT_ID` yerine yapıştırın.

> Sayfada `"result":[]` görürseniz bota henüz mesaj atmamışsınız demektir. 1. adımı yapıp sayfayı yenileyin.

### 4. Google Sheets tablosunu hazırlayın

1. Tarayıcıda [sheets.new](https://sheets.new) adresini açın. Boş bir tablo oluşacak.
2. Alttaki **Sayfa1** sekmesine sağ tıklayın → **Yeniden adlandır** → `Faturalar` yazın.
3. **A1** hücresine tıklayın ve aşağıdaki satırı kopyalayıp yapıştırın. Sütunlar arasında sekme (Tab) karakteri olduğu için her başlık kendi sütununa yerleşecek.

```
processed_at	invoice_number	invoice_date	seller_name	seller_tax_id	buyer_name	currency	subtotal	vat_amount	total	status	review_reason	drive_link	email_from	email_subject
```

> Başlıkların **aynen** böyle olması önemli. n8n verileri sütun adına bakarak yerleştiriyor; tek bir harf farkı bile o sütunun boş kalmasına yol açar.

Ne anlama geldikleri: `invoice_number` fatura no, `invoice_date` tarih, `seller_name` / `seller_tax_id` satıcı ve VKN'si, `subtotal` KDV hariç tutar, `vat_amount` KDV, `total` ödenecek tutar, `status` OK ya da REVIEW, `review_reason` kontrol gerekme sebebi, `drive_link` PDF'in Drive linki.

### 5. Gmail etiketini oluşturun

Gmail'de sol menüyü aşağı kaydırın, **Etiketler** başlığının yanındaki **+** işaretine tıklayın ve `faturalar` adında bir etiket oluşturun. Faturaların bu etikete kendiliğinden düşmesi için bir filtre de kurabilirsiniz (örneğin konu satırında "fatura" geçenler). Farklı bir kural isterseniz **Gmail Trigger → Search** alanındaki sorguyu değiştirmeniz yeterli.

### 6. Test edip çalıştırın

1. Kendinize bir e-posta atın ve ekine bir PDF fatura koyun. Elinizde yoksa herhangi bir e-Arşiv faturanın PDF'i ya da internetten bulacağınız örnek bir fatura işinizi görür.
2. Gmail'de bu e-postayı `faturalar` etiketiyle etiketleyin ve **okunmadı** olarak işaretleyin.
3. n8n'de **Gmail Trigger** düğümüne çift tıklayın → **Fetch Test Event**. E-postanız sağ tarafta görünmeli.
4. Pencereyi kapatın, tuvalin altındaki **Test workflow** düğmesine basın. Düğümler sırayla yeşile dönecek.
5. Tabloya bakın: yeni bir satır gelmiş olmalı. Drive klasörüne bakın: PDF orada olmalı.
6. Toplamı tutmayan bir faturayla tekrar deneyin; Telegram'a uyarı gelmeli.
7. Her şey yolundaysa sağ üstteki **Inactive** anahtarını **Active** yapın. Artık her 5 dakikada bir kendiliğinden çalışacak.

Bir düğüm kırmızı olursa ona çift tıklayın, hata mesajı orada yazıyor. Sık karşılaşılan hataları [başlangıç rehberinin 7. adımında](../docs/tr/baslangic.md#7-sık-karşılaşılan-sorunlar) topladım.

## Özelleştirme

Akışı kendi ihtiyacınıza göre değiştirmek isterseniz birkaç fikir:

- **Başka bir model:** `OpenAI Chat Model` düğümünü silip yerine `Anthropic Chat Model`, `Google Gemini Chat Model` ya da kendi bilgisayarınızda çalışan `Ollama Chat Model` bağlayabilirsiniz. Diğer düğümlere dokunmanız gerekmiyor.
- **Yeni bir alan:** `Extract Invoice Fields` içindeki JSON şemasına alanı ekleyin (örneğin `due_date`). Sonra aynı alanı `Normalize & Validate` çıktısına ve tablonun başlık satırına da ekleyin.
- **Telegram yerine Slack ya da e-posta:** `Telegram Alert` düğümünü bir Slack ya da Gmail düğümüyle değiştirin.
- **Tolerans:** Toplam kontrolü 0,05 birimlik sapmaya izin veriyor. Bunu `Normalize & Validate` kodundaki `> 0.05` kısmından değiştirebilirsiniz.

## Sınırlamalar

Bilmenizi istediğim birkaç nokta:

- **Taranmış (görüntü) PDF'ler:** `Extract PDF Text` yalnızca metin katmanı olan PDF'leri okuyabiliyor. Taranmış faturalar için araya bir OCR adımı eklemeniz ya da görüntü okuyabilen bir model kullanmanız gerekir.
- **e-Fatura XML / UBL:** Bu akış PDF'ler için. GİB e-Fatura XML'lerinde `Extract from File → XML` ile alanları doğrudan, yapay zekâya gerek kalmadan okumak daha doğru olur. Bunun için ayrı bir akış planlıyorum.
- **Hassas veri:** Fatura metni seçtiğiniz model sağlayıcısına gönderiliyor. Kurumunuzun politikası buna izin vermiyorsa Ollama gibi yerel bir model kullanın.
- Yapay zekâ da hata yapabiliyor. `REVIEW` durumundaki satırları muhasebeleştirmeden önce mutlaka bir insanın kontrol etmesini öneririm.

## Lisans

MIT
