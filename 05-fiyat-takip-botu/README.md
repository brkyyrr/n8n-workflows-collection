# 05 · Fiyat Takip Botu

🇹🇷 Türkçe · [🇬🇧 English](README.en.md)

Almak istediğiniz bir ürünün sayfasını her gün açıp "düştü mü?" diye bakmak yerine bu işi n8n'e bırakabilirsiniz. Takip etmek istediğiniz ürünlerin linklerini bir Google Sheets tablosuna yazıyorsunuz. Akış her sabah 09:00'da sayfalara bakıyor, fiyatı tabloya işliyor ve yalnızca fiyat **düştüyse** ya da **hedefinize indiyse** Telegram'dan haber veriyor. Yapay zekâ ya da ücretli bir servis kullanmıyor.

![Akış önizlemesi](preview.png)

## Ne işe yarar?

| Önce | Sonra |
|---|---|
| Aynı ürün sayfasını her gün açıp bakmak | Fiyat düşünce telefonunuza mesaj gelmesi |
| "Bu gerçekten indirim mi?" diye düşünmek | Tabloda son fiyat ve takip ettiğinizden beri görülen en düşük fiyat |
| Ofis malzemesi, tedarikçi ya da rakip fiyatlarını elle kontrol etmek | Hepsi tek tabloda, her sabah güncel |

Aldığınız mesaj şöyle görünüyor:

```
🏷 Fiyatı düşenler / Price drops (1)

🎯 Örnek Kahve Makinesi
   1.900,00 → 1.449,90 TRY (-%23,7)
   Hedef fiyatınıza indi / Reached your target: 1.500,00 TRY
   Takip ettiğinizden beri en düşük / Lowest since you started tracking
```

> ⚠️ **Her sitede çalışmıyor.** Bazı siteler otomatik ziyaretleri kabul etmiyor. Kurmadan önce aşağıdaki [Hangi sitelerde çalışıyor?](#hangi-sitelerde-çalışıyor) bölümüne bakmanızı öneririm.

## Başlamadan önce

> **n8n'e yeni misiniz?** Önce [Sıfırdan Başlangıç rehberine](../docs/tr/baslangic.md) göz atmanızı öneririm. 20 dakika kadar sürüyor, sonra buraya dönebilirsiniz.

İhtiyacınız olanlar:

| Ne | Neden | Ücret |
|---|---|---|
| Çalışan bir n8n | Akışı her sabah çalıştırmak için | n8n Cloud ücretli, kendi bilgisayarınız ya da sunucunuz ücretsiz |
| Google hesabı | Ürün tablosu | Ücretsiz |
| Telegram | Fiyat haberini almak için | Ücretsiz |

Kurulum süresi: İlk kez yapıyorsanız 30 dakika kadar. En uzun kısım Google bağlantısı. Bu repodaki başka bir akışı kurduysanız aynı bağlantıları kullanabilirsiniz, 10 dakikada biter.

> Bu akışta onay düğmesi yok, yalnızca mesaj gönderiyor. Bu yüzden n8n'i kendi bilgisayarınızda (`localhost`) çalıştırmanız da yeterli. Tek şart, bilgisayarın sabah 09:00'da açık olması.

## Hangi sitelerde çalışıyor?

Pek çok mağaza, ürünün fiyatını Google'ın okuyabilmesi için sayfanın içine ayrıca yazıyor. Akış da fiyatı oradan okuyor. Yani iki şart var: site otomatik ziyareti kabul edecek ve fiyatı sayfaya bu şekilde yazmış olacak.

Aralık 2026'da birkaç ürün sayfasıyla yapılan denemenin sonucu:

| Sonuç | Siteler |
|---|---|
| ✅ Fiyat okundu | Kitapyurdu, IKEA, Vatan Bilgisayar, Karaca, Gratis |
| ❌ Site otomatik ziyareti reddetti | Trendyol, Hepsiburada, Teknosa, Decathlon, LC Waikiki, Koçtaş, Mavi |
| ❌ Sayfa açıldı, fiyat bulunamadı | Amazon |

Siteler zamanla değişebilir. Emin olmanın en kolay yolu linki tabloya ekleyip denemek: olmazsa `note` sütununda sebebini görürsünüz.

> Bir site otomatik ziyareti reddediyorsa akış bunu aşmaya çalışmıyor; bilerek böyle bıraktım. Takip edeceğiniz sitenin kullanım koşullarına da göz atın.

## Sade anlatım: akış adım adım ne yapıyor?

1. **Her sabah 09:00'da uyanıyor.**
2. **Tablonuzdaki ürünleri okuyor.**
3. **Ürün sayfalarını sırayla açıyor.** Siteleri yormamak için her sayfa arasında 3 saniye bekliyor.
4. **Fiyatı buluyor** ve tablodaki son fiyatla karşılaştırıyor.
5. **Tabloyu güncelliyor:** son fiyat, en düşük fiyat, para birimi, kontrol saati ve not.
6. **Haber varsa mesaj atıyor.** Şu üç durumda yazıyor:
   - 📉 Fiyat bir önceki kontrole göre düştüyse
   - 🎯 Fiyat sizin yazdığınız hedefe indiyse
   - ⚠️ Bir sayfa ilk kez okunamadıysa
7. **Haber yoksa sessiz kalıyor.** Fiyat aynıysa ya da yükseldiyse mesaj gelmiyor; yeni fiyatı yalnızca tabloda görüyorsunuz.

## Teknik akış

```
Her gün 09:00 ─► Ürünleri al (Sheets) ─► Sayfayı aç (HTTP) ─► Fiyatı bul ─► Fiyatı tabloya yaz
   ─► Mesajı hazırla ─► Haber var mı? ─ evet ─► Telegram
```

| Düğüm | Tür | Görevi |
|---|---|---|
| Every Day at 09:00 | `scheduleTrigger` | Akışı her sabah 09:00'da başlatır |
| Get Products | `googleSheets` (read) | `Urunler` sayfasındaki satırları okur |
| Open Product Page | `httpRequest` | Sayfayı metin olarak indirir. Sayfalar arasında 3 saniye bekler (**Batching**). Bir sayfa hata verse de diğerleriyle devam eder. |
| Find Price | `code` | Fiyatı önce JSON-LD ürün verisinde, sonra meta etiketlerinde arar; `1.299,90` ve `1,299.90` yazımlarını tanır; önceki fiyat ve hedefle karşılaştırır |
| Save Price | `googleSheets` (update) | Sonucu aynı satıra yazar. Fiyat okunamadıysa eski fiyatı korur. |
| Build Price Message | `code` | Bütün ürünlerden tek bir mesaj hazırlar |
| Any News? | `if` | Haber yoksa akışı sessizce bitirir |
| Send Price Alert | `telegram` | Mesajı gönderir |

Akışın saat dilimini **Europe/Istanbul** olarak ayarladım. Başka bir ülkedeyseniz akış ekranında **⋯ → Settings → Timezone** kısmından değiştirebilirsiniz.

## Kurulum

### 1. İçe aktarın

`workflow.json` dosyasını indirin. n8n'de **Create Workflow** deyin, sağ üstteki **⋯** menüsünden **Import from File...** seçin. Daha ayrıntılı anlatımı [başlangıç rehberinin 4. adımında](../docs/tr/baslangic.md#4-bu-repodan-bir-akışı-içe-aktarın) bulabilirsiniz.

### 2. Ürün tablosunu hazırlayın

1. Bu klasördeki [`ornek-urunler.csv`](ornek-urunler.csv) dosyasını açın ve **Download raw file** simgesiyle indirin. İçinde deneme için uydurma bir ürün var.
2. [sheets.new](https://sheets.new) ile yeni bir tablo açın.
3. **Dosya → İçe aktar → Yükle** deyip CSV dosyasını seçin. **İçe aktarma konumu** olarak **Mevcut sayfayı değiştir**'i seçin ve **Verileri içe aktar** deyin.
4. Alttaki sayfa sekmesine sağ tıklayın → **Yeniden adlandır** → `Urunler`.

| Sütun | Kim dolduruyor? | Ne yazılır |
|---|---|---|
| `product` | Siz | Ürünün adı, istediğiniz gibi |
| `url` | Siz | Ürün sayfasının tam linki, `https://` ile başlamalı |
| `target_price` | Siz (isteğe bağlı) | "Şu fiyata inerse haber ver" dediğiniz rakam, örneğin `1500` |
| `last_price`, `lowest_price`, `currency`, `checked_at`, `note` | Akış | Yeni üründe boş bırakın |

5. Adres çubuğundaki `/d/` ile `/edit` arasındaki kısmı kopyalayın. `Get Products` ve `Save Price` düğümlerinde `YOUR_SHEET_ID` yerine yapıştırın.

### 3. Hesapları (credential) bağlayın

| Düğüm | Credential türü | Nasıl alınır? |
|---|---|---|
| Get Products, Save Price | **Google Sheets OAuth2 API** | [Google bağlantı rehberinde](../docs/tr/google-baglantisi.md) adım adım anlattım |
| Send Price Alert | **Telegram API** | @BotFather → `/newbot` → token ([ayrıntısı](../01-akilli-fatura-ayristirici/README.md#3-yer-tutucuları-değiştirin)) |

### 4. Telegram chat ID'nizi yazın

`Send Price Alert` düğümünde **Chat ID** alanındaki `YOUR_TELEGRAM_CHAT_ID` yerine kendi chat ID'nizi yazın. Nasıl bulacağınızı [01'in README'sinde, 3. adımda](../01-akilli-fatura-ayristirici/README.md#3-yer-tutucuları-değiştirin) anlattım.

### 5. Test edin

1. Örnek ürünü silmeden **Test workflow** düğmesine basın. Örnek sayfadaki fiyat 1.449,90 TL, tablodaki eski fiyat 1.900. Yani akış bunu fiyat düşüşü olarak görmeli.
2. Telegram'a yukarıdaki örneğe benzeyen bir mesaj gelecek, tabloda `last_price` 1449,9 olacak.
3. Bir kez daha çalıştırın. Bu sefer fiyat değişmediği için **mesaj gelmemeli**; doğrusu bu.
4. Şimdi örnek satırı silip kendi ürünlerinizi ekleyin ve yeniden çalıştırın. `note` sütununda `tamam` görüyorsanız o site okunabiliyor demektir. `last_price`'taki rakamı sayfadakiyle bir kez karşılaştırın.
5. Her şey yolundaysa sağ üstteki anahtarla akışı **Active** yapın.

## Özelleştirme

- **Saati ve sıklığı değiştirmek:** `Every Day at 09:00` düğümündeki değerleri değiştirin. Günde bir iki kontrol yeterli; çok sık bakarsanız site sizi engelleyebilir.
- **Telegram yerine e-posta:** `Send Price Alert` düğümünü bir Gmail **Send** düğümüyle değiştirin, **Email Type**'ı **HTML** yapın ve metindeki `\n`'leri `<br>` ile değiştirin.

## Bilmeniz gerekenler

- **Fiyatı satın almadan önce sayfada kontrol edin.** Akış sayfanın Google için yazdığı fiyatı okuyor. Sepet indirimi, kupon ve üyelere özel fiyatlar bunda görünmez.
- **Renk ya da beden seçenekleri:** Birden fazla seçeneği olan ürünlerde ilk bulduğu fiyatı alıyor.
- **Stok durumuna bakmıyor.** Tükenmiş bir ürünün fiyatı da düşmüş görünebilir.
- **Para birimi:** Bazı siteler ülkeye göre fiyat gösteriyor. n8n'iniz yurt dışındaki bir sunucudaysa (n8n Cloud gibi) fiyat dolar ya da euro gelebilir. İlk kontrolden sonra `currency` sütununa bakın. Para birimi sonradan değişirse akış yanlış alarm vermek yerine `note` sütununa yazıyor.
- **Geçmiş fiyatları saklamıyor.** Tabloda yalnızca son fiyat ve takip ettiğinizden beri görülen en düşük fiyat var.

## Sorun giderme

| Belirti | Sebep ve çözüm |
|---|---|
| `note`: sayfa açılmadı (403) | Site otomatik ziyareti kabul etmiyor. Aynı ürünü satan başka bir mağazanın linkini deneyin. |
| `note`: sayfa açılmadı (404 ya da 410) | Ürün kaldırılmış ya da link değişmiş. Linki tarayıcıda açıp kontrol edin. |
| `note`: sayfa açılmadı (numara yok) | Link eksik ya da site cevap vermedi. Linkin `https://` ile başladığına bakın. |
| `note`: fiyat bulunamadı | Sayfa açıldı ama fiyat akışın okuyabileceği biçimde yazılmamış. Linkin kategori sayfasına değil, tek bir ürüne gittiğinden emin olun. |
| `note`: para birimi değişti | Yeni para birimiyle devam etmek isterseniz o satırdaki `last_price`, `lowest_price` ve `currency` hücrelerini boşaltın. |
| Hiç mesaj gelmiyor | Fiyat düşmediyse normal. `checked_at` sütunundaki saat güncelse akış çalışıyor demektir. |
| Sheets düğümünde `403` / izin hatası | Google projenizde Sheets API'si açık değil. [Google bağlantı rehberi, 2. adım](../docs/tr/google-baglantisi.md#2-apileri-açın). |
| Bir hafta sonra Google bağlantısı düşüyor | Google, test modundaki uygulamaların bağlantısını 7 günde bir kesiyor. Çözümü: [Google bağlantı rehberi, "7 gün sorunu"](../docs/tr/google-baglantisi.md#7-gün-sorunu). |

Takıldığınız bir yer olursa [Issue](https://github.com/brkyyrr/n8n-workflows-collection/issues) açabilirsiniz.

## Lisans

[MIT](../LICENSE)
