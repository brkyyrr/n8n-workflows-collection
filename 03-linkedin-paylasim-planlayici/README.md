# 03 · LinkedIn Paylaşım Planlayıcı

🇹🇷 Türkçe · [🇬🇧 English](README.en.md)

Bu akışı, LinkedIn gönderilerini önceden planlayıp son sözü yine de kendisi söylemek isteyenler için hazırladım. Siz gönderilerinizi bir Google Sheets tablosuna tarih ve saatiyle yazıyorsunuz. Zamanı gelince akış gönderiyi Telegram'dan size gösteriyor. **✅ Paylaş** derseniz LinkedIn'de sizin adınıza paylaşıyor ve gönderinin linkini tabloya yazıyor.

![Akış önizlemesi](preview.png)

## Ne işe yarar?

| Önce | Sonra |
|---|---|
| Paylaşım saatini hatırlamak, o an LinkedIn'i açıp metni yapıştırmak | Haftanın gönderilerini pazar akşamı tabloya yazmak |
| Hangi gönderinin ne zaman paylaşıldığını takip etmek | Tablo kendiliğinden güncelleniyor: durum, link, saat |
| Planlanmış gönderiye son anda göz atamamak | Her gönderi paylaşılmadan önce telefonunuza geliyor |

> **Neden onay adımı koydum?** Gönderi sizin adınızla çıkıyor. O gün gelen bir haber, bir kriz ya da sadece fikrinizi değiştirmiş olmanız, planlanmış bir gönderiyi yanlış kılabilir. Son söz her zaman sizde olsun istedim.

**Hazır örnek:** Bu klasördeki [`ornek-paylasimlar.csv`](ornek-paylasimlar.csv) dosyasına, bu repodaki 01, 02 ve 03 akışlarını tanıtan üç gönderiyi görselleriyle birlikte koydum. Tablonuza aktarıp hemen deneyebilirsiniz.

## Başlamadan önce

> **n8n'e yeni misiniz?** Önce [Sıfırdan Başlangıç rehberine](../docs/tr/baslangic.md) göz atmanızı öneririm. 20 dakika kadar sürüyor, sonra buraya dönebilirsiniz.

İhtiyacınız olanlar:

| Ne | Neden | Ücret |
|---|---|---|
| Çalışan bir n8n | **Onay düğmeleri için internetten erişilebilir olmalı** (aşağıdaki "Önemli" kutusuna bakın) | n8n Cloud ücretli, kendi sunucunuz ücretsiz |
| Google hesabı | Gönderi tablosu | Ücretsiz |
| LinkedIn hesabı ve bir LinkedIn geliştirici uygulaması | Sizin adınıza paylaşım yapmak için | Ücretsiz |
| Telegram | Onay mesajları için | Ücretsiz |

Kurulum süresi: İlk kez yapıyorsanız 45 dakika kadar. En uzun kısım LinkedIn bağlantısı.

> ⚠️ **Önemli: onay düğmeleri ve localhost**
> Telegram'daki "✅ Paylaş" düğmesi n8n'inizin internet adresine bir link açıyor. n8n yalnızca kendi bilgisayarınızda (`localhost`) çalışıyorsa bu link telefondan açılmaz. n8n Cloud ya da bir sunucu kullanın veya düğmeye aynı bilgisayardaki Telegram Desktop'tan basın.

> ⚠️ **LinkedIn bağlantısını 60 günde bir yenilemeniz gerekiyor.** LinkedIn, kişisel uygulamalara 60 gün geçerli bir anahtar veriyor ve bunu kendiliğinden yenilemiyor. Bağlantıyı kurduğunuz gün takviminize 55 gün sonrası için "LinkedIn bağlantısını yenile" diye bir hatırlatma koymanızı öneririm. Nasıl yenileneceğini [LinkedIn rehberinde](../docs/tr/linkedin-baglantisi.md#60-günde-bir-yenileme) anlattım.

## Sade anlatım: akış adım adım ne yapıyor?

1. **15 dakikada bir uyanıyor** ve tablodaki `Paylasimlar` sayfasında durumu `bekliyor` olan satırlara bakıyor.
2. **Zamanı gelmiş olanı seçiyor.** `publish_at` saati geçmiş satırlardan en eskisini alıyor. Hiçbirinin zamanı gelmemişse sessizce duruyor.
3. **Satırı `onay bekliyor` yapıyor.** Siz cevap verene kadar aynı gönderi bir daha sorulmuyor.
4. **Telegram'dan size soruyor.** Gönderinin metnini, planlanan saati, karakter sayısını ve görsel olup olmadığını gösteriyor: **✅ Paylaş** / **❌ Vazgeç**.
5. **Paylaş derseniz:**
   - Satırda görsel linki varsa görseli indirip gönderiyi görselli paylaşıyor.
   - Yoksa yalnızca metin olarak paylaşıyor.
6. **Kaydedip haber veriyor.** Satırı `paylaşıldı` yapıyor, gönderinin linkini ve saati yazıyor, linki Telegram'dan size gönderiyor.
7. **Vazgeç derseniz** satırı `reddedildi` yapıyor.
8. **LinkedIn hata verirse** (metin çok uzunsa ya da bağlantının süresi dolmuşsa) hatayı Telegram'dan size yazıyor ve satırı `hata` yapıyor.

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
| Post with Image / Post Text Only | `linkedIn` | Gönderiyi sizin adınıza, herkese açık paylaşır. Hata olursa ikinci çıkıştan devam eder. |
| Mark Posted → Posted Alert | `googleSheets`, `telegram` | Linki ve saati yazar, size bildirir |
| Post Failed Alert → Mark Failed | `telegram`, `googleSheets` | Hatayı bildirir, satırı `hata` yapar |
| Mark Skipped | `googleSheets` | "Vazgeç" denirse satırı `reddedildi` yapar |

Akışın saat dilimini **Europe/Istanbul** olarak ayarladım. Başka bir ülkedeyseniz akış ekranında **⋯ → Settings → Timezone** kısmından değiştirebilirsiniz.

## Kurulum

### 1. İçe aktarın

`workflow.json` dosyasını indirin. n8n'de **Create Workflow** deyin, sağ üstteki **⋯** menüsünden **Import from File...** seçin. Daha ayrıntılı anlatımı [başlangıç rehberinin 4. adımında](../docs/tr/baslangic.md#4-bu-repodan-bir-akışı-içe-aktarın) bulabilirsiniz.

### 2. Gönderi tablosunu hazırlayın

**Kolay yol: örnek tabloyu içe aktarmak**
1. Bu klasördeki [`ornek-paylasimlar.csv`](ornek-paylasimlar.csv) dosyasını açın ve **Download raw file** simgesiyle indirin.
2. [sheets.new](https://sheets.new) ile yeni bir tablo açın.
3. **Dosya → İçe aktar → Yükle** deyip CSV dosyasını seçin. **İçe aktarma konumu** olarak **Mevcut sayfayı değiştir**'i seçin ve **Verileri içe aktar** deyin.
4. Alttaki sayfa sekmesine sağ tıklayın → **Yeniden adlandır** → `Paylasimlar`.
5. `publish_at` sütunundaki tarihleri kendi takviminize göre değiştirin.

**Ya da sıfırdan:**
1. [sheets.new](https://sheets.new) ile yeni bir tablo açın, sayfanın adını `Paylasimlar` yapın.
2. **A1** hücresine şu satırı yapıştırın:

```
publish_at	text	image_url	status	post_url	posted_at	note
```

3. Gönderilerinizi yazın. **İlk dört sütunu siz dolduruyorsunuz:**

| Sütun | Ne yazılır | Örnek |
|---|---|---|
| `publish_at` | Paylaşım tarihi ve saati | `2026-12-15 09:00` |
| `text` | Gönderinin metni, en fazla 3000 karakter. Hücrede yeni satıra geçmek için **Ctrl+Enter**. | |
| `image_url` | İsteğe bağlı. Görselin **doğrudan** linki (sonu `.png` / `.jpg` olan, tarayıcıda açınca yalnızca görseli gösteren link) | `https://raw.githubusercontent.com/.../kapak.png` |
| `status` | `bekliyor` | `bekliyor` |

> **Tarihlerle ilgili bir ipucu:** Google Sheets bazen tarihi kendi biçimine çeviriyor (`15.12.2026 09:00:00` gibi). Akış bu biçimleri de tanıyor. Yine de içiniz rahat etsin isterseniz `publish_at` sütununu seçip **Biçim → Sayı → Düz metin** yapın, sonra tarihleri yazın.

> **Görsellerle ilgili bir ipucu:** Google Drive linkleri doğrudan görsel linki olmadığı için çalışmıyor. GitHub'daki bir görselin doğrudan linkini almak için görsele tıklayın, sonra **Raw** düğmesine basıp adresi kopyalayın.

4. Adres çubuğundaki `/d/` ile `/edit` arasındaki kısmı kopyalayın. Akıştaki **beş** Sheets düğümünde (`Get Waiting Posts`, `Mark Awaiting Approval`, `Mark Skipped`, `Mark Posted`, `Mark Failed`) `YOUR_SHEET_ID` yerine yapıştırın.

### 3. Hesapları (credential) bağlayın

| Düğüm(ler) | Credential türü | Nasıl alınır? |
|---|---|---|
| 5 Sheets düğümü | **Google Sheets OAuth2 API** | [Google bağlantı rehberi](../docs/tr/google-baglantisi.md) |
| 3 Telegram düğümü | **Telegram API** | @BotFather → `/newbot` → token ([ayrıntısı](../01-akilli-fatura-ayristirici/README.md#3-yer-tutucuları-değiştirin)) |
| Post with Image, Post Text Only | **LinkedIn OAuth2 API** | [LinkedIn bağlantı rehberinde](../docs/tr/linkedin-baglantisi.md) adım adım anlattım |

### 4. Kalan ayarlar

| Nerede | Ne yapılacak |
|---|---|
| 3 Telegram düğümü → **Chat ID** | `YOUR_TELEGRAM_CHAT_ID` yerine chat ID'nizi yazın ([nasıl bulunur?](../01-akilli-fatura-ayristirici/README.md#3-yer-tutucuları-değiştirin)) |
| `Post with Image` ve `Post Text Only` → **Person** | Listeden **kendi adınızı** seçin. Liste boşsa LinkedIn credential'ı henüz bağlanmamış demektir. |

### 5. Test edin

1. Tabloya bir test gönderisi ekleyin. `publish_at` olarak **birkaç dakika önceki** bir saati yazın, `status = bekliyor` olsun.
2. **Test workflow** deyin. Telegram'a onay mesajı gelecek.
3. **İlk denemede ❌ Vazgeç'e basın.** Mesajın nasıl göründüğüne bakın; satır `reddedildi` olacak ve LinkedIn'de hiçbir şey paylaşılmayacak.
4. Durumu tekrar `bekliyor` yapıp yeniden test edin, bu sefer **✅ Paylaş**'a basın. Sonra LinkedIn profilinizde gönderiyi kontrol edin.
5. Her şey yolundaysa akışı **Active** yapın. Artık 15 dakikada bir tabloya bakacak.

> LinkedIn aynı metni ikinci kez paylaşmanıza izin vermiyor ("duplicate" hatası). Test gönderisini tekrar denemek isterseniz metne bir kelime ekleyin.

## Bilmeniz gerekenler

- **İlk yoruma link eklenemiyor.** n8n'in LinkedIn düğümü yorum yazamıyor. Linki gönderi metninin içine koyabilirsiniz (örnek tabloda ben de öyle yaptım) ya da gönderi paylaşıldıktan sonra yorumu elle yazabilirsiniz.
- **Video paylaşılamıyor.** LinkedIn düğümü şu an metin, görsel ve makale linki paylaşabiliyor; video desteklemiyor.
- **Şirket sayfası adına paylaşım** bu akışta yok. LinkedIn bunun için ek bir izin (Community Management API) istiyor ve bu iznin bir onay süreci var.
- **Zamanlama:** Akış 15 dakikada bir baktığı ve sonra sizin onayınızı beklediği için, 09:00'a planladığınız gönderi tam 09:00'da değil, 09:00 ile sizin ✅'e bastığınız an arasında çıkıyor.

## Özelleştirme

- **Onaysız paylaşım:** `Mark Awaiting Approval`'ı doğrudan `Has Image?`'e bağlayıp `Ask for Approval` ve `Approved?` düğümlerini silebilirsiniz. Ben önermiyorum.
- **Daha sık kontrol:** `Every 15 Minutes` düğümündeki aralığı 5 dakikaya indirebilirsiniz.
- **Yalnızca bağlantılarınıza görünür:** LinkedIn düğümlerinde **Additional Fields → Visibility** değerini `Connections` yaparsanız gönderiyi yalnızca bağlantılarınız görür.
- **Metni yapay zekâya yazdırmak:** Tabloya yalnızca konuyu yazıp metni bir LLM düğümüyle ürettirmek mümkün (02'deki gibi). Bunu ileride ayrı bir akış olarak eklemeyi düşünüyorum.

## Sorun giderme

| Belirti | Sebep ve çözüm |
|---|---|
| Akış çalışıyor ama hiçbir şey olmuyor | Zamanı gelmiş `bekliyor` satırı yok, tarih okunamıyor ya da sayfanın adı `Paylasimlar` değil. |
| Onay düğmesi açılmıyor | n8n localhost'ta çalışıyor. "Önemli" kutusuna bakın. |
| `unauthorized_scope_error` | LinkedIn credential'ında **Organization Support** ya da **Legacy** açık kalmış. [LinkedIn rehberi, 4. adım](../docs/tr/linkedin-baglantisi.md#4-n8nde-bağlanın). |
| 60 gün sonra `401` / `Unauthorized` | LinkedIn anahtarının süresi dolmuş. [Yenileme adımları](../docs/tr/linkedin-baglantisi.md#60-günde-bir-yenileme). |
| `Content is a duplicate` | Aynı metni daha önce paylaşmışsınız. Metni biraz değiştirin. |
| Görselli gönderide hata | `image_url` doğrudan görsel linki değil (örneğin bir Drive sayfası). Linki tarayıcıda açtığınızda yalnızca görsel görünmeli. |
| Metin çok uzun uyarısı | LinkedIn en fazla 3000 karakter kabul ediyor. Metni kısaltın. |

## Lisans

[MIT](../LICENSE)
