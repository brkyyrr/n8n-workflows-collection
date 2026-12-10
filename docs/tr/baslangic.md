# n8n'e Sıfırdan Başlangıç

🇹🇷 Türkçe · [🇬🇧 English](../en/getting-started.md)

Bu rehber n8n'i hiç açmamış biri için yazıldı. Sonunda bilgisayarında çalışan bir n8n olacak ve bu repodaki herhangi bir akışı içe aktarıp çalıştırabileceksin. Süre: yaklaşık 20 dakika.

---

## 1. n8n nedir?

n8n, uygulamaları birbirine bağlayıp tekrar eden işleri senin yerine yapan bir **otomasyon aracıdır**. Kod yazmak yerine kutucukları (düğümleri) ekrana dizer, aralarına ok çekersin.

Bir örnek: "Gmail'e fatura gelince içindeki tutarı Google Sheets'e yaz." Normalde bunu her seferinde sen yaparsın. n8n'de bunu bir kez kurarsın, sonrasında her fatura için kendisi yapar.

n8n'i diğer araçlardan (Zapier, Make) ayıran iki şey var:
- **Kendi bilgisayarında ya da sunucunda ücretsiz çalıştırabilirsin.** Verilerin sende kalır.
- **Yapay zekâ düğümleri yerleşik gelir.** OpenAI, Claude, Gemini ya da kendi bilgisayarında çalışan modeller (Ollama) doğrudan akışa eklenebilir.

---

## 2. Temel kavramlar (5 kelimelik sözlük)

| Kavram | Ne demek? | Günlük hayattan benzetme |
|---|---|---|
| **Workflow (akış)** | Baştan sona bir otomasyonun tamamı | Bir yemek tarifi |
| **Node (düğüm)** | Akıştaki tek bir adım: "e-postayı oku", "tabloya yaz" | Tarifteki tek bir adım: "soğanı doğra" |
| **Trigger (tetikleyici)** | Akışı başlatan ilk düğüm: "yeni e-posta gelince", "her sabah 09:00'da" | "Misafir gelince yemeğe başla" |
| **Credential (kimlik bilgisi)** | n8n'in senin adına Gmail'e, OpenAI'a vb. girebilmesi için verdiğin izin ya da anahtar | Evin anahtarını komşuna bırakmak |
| **Item (öğe)** | Düğümler arasında akan tek bir veri parçası: bir e-posta, bir satır, bir fatura | Bantta ilerleyen tek bir paket |

Bir de **expression (ifade)** var: düğüm ayarlarında `{{ $json.total }}` gibi süslü parantezli yazılar görürsen, bunlar "bir önceki adımdan gelen veriyi buraya koy" demek.

---

## 3. n8n'i kur

Üç yol var. **İlk kez deniyorsan A seçeneği en kolayıdır.**

### A) n8n Cloud: kurulum yok, tarayıcıdan

1. [n8n.io](https://n8n.io) adresine git, **Get started** de ve hesap aç.
2. Deneme süresi boyunca ücretsiz. Sonrası ücretli bir abonelik.
3. Google bağlantıları burada çok daha kolay: çoğu zaman tek tıkla "Sign in with Google" yeterli.

### B) Kendi bilgisayarında, Node.js ile

Bilgisayarında [Node.js](https://nodejs.org) (LTS sürümü) kurulu olmalı. Sonra terminale (Windows'ta PowerShell) şunu yaz:

```bash
npx n8n
```

İlk çalıştırmada birkaç dakika indirme yapar. `Editor is now accessible via: http://localhost:5678` yazısını görünce tarayıcıda **http://localhost:5678** adresini aç ve bir kullanıcı oluştur.

> Terminal penceresini kapatırsan n8n de kapanır. Tekrar açmak için aynı komutu çalıştır; akışların kaybolmaz.

### C) Docker ile (sunucuya kurmak isteyenler için)

[Docker Desktop](https://www.docker.com/products/docker-desktop/) kuruluysa:

```bash
docker volume create n8n_data
docker run -it --rm --name n8n -p 5678:5678 -v n8n_data:/home/node/.n8n docker.n8n.io/n8nio/n8n
```

Sonra yine **http://localhost:5678** adresini aç.

---

## 4. Bu repodan bir akışı içe aktar

1. Bu repoda istediğin akışın klasörüne gir (örneğin `01-akilli-fatura-ayristirici`).
2. `workflow.json` dosyasına tıkla, sağ üstteki **indirme (Download raw file)** simgesiyle bilgisayarına kaydet.
3. n8n'de sol menüden **Overview**'a git, sağ üstten **Create Workflow** de.
4. Açılan boş tuvalde sağ üstteki **⋯** menüsünden **Import from File...** seç ve indirdiğin dosyayı göster.

> Kısa yol: `workflow.json` içeriğini kopyalayıp boş tuvale **Ctrl+V** ile yapıştırmak da çalışır.

Tuvalde düğümler belirecek. Bazılarında **kırmızı ünlem** görmen normal: bu repodaki dosyalarda güvenlik için hiçbir şifre ya da anahtar yok. Bunları bir sonraki adımda sen bağlayacaksın.

---

## 5. Credential'ları bağla

Kırmızı uyarılı bir düğüme çift tıkla. En üstte **Credential to connect with** kutusu var:

1. Kutuya tıkla, **Create new credential** de.
2. n8n sana ne istediğini söyler: bir API anahtarı, bir token ya da "Sign in with Google" düğmesi.
3. Bilgiyi gir, **Save** de. Yeşil "Connection tested successfully" yazısını görürsen tamamdır.

Bir credential'ı bir kez oluşturursan aynı servisi kullanan diğer düğümlerde listeden seçmen yeterli.

Sık kullanılan servisler için:
- **Gmail, Google Drive, Google Sheets:** [Google bağlantı rehberi](google-baglantisi.md)
- **OpenAI:** [platform.openai.com/api-keys](https://platform.openai.com/api-keys) adresinden **Create new secret key** de. ⚠️ ChatGPT Plus aboneliği API'yi kapsamaz. API için [Billing](https://platform.openai.com/settings/organization/billing) sayfasından ayrıca birkaç dolarlık kredi yüklemen gerekir.
- **Telegram:** Telegram'da **@BotFather** ile konuş, `/newbot` yaz, bota bir ad ver. Sana verdiği uzun kodu (token) n8n'e yapıştır.

---

## 6. Çalıştır ve test et

- Tuvalin altındaki **Test workflow** düğmesi akışı bir kez çalıştırır.
- Çalışan düğümler **yeşil**, hata verenler **kırmızı** olur.
- Herhangi bir düğüme çift tıklayınca solda gelen veriyi (**INPUT**), sağda çıkan veriyi (**OUTPUT**) görürsün. Bir şey ters gidiyorsa ilk bakacağın yer burası.
- Her şey yolundaysa sağ üstteki **Inactive** anahtarını **Active** yap. Artık akış sen bakmasan da çalışır.

> Bilgisayarında (B veya C seçeneği) çalıştırıyorsan akış yalnızca bilgisayarın açıkken ve n8n çalışırken çalışır. 7/24 çalışması için n8n Cloud ya da bir sunucu gerekir.

---

## 7. Sık karşılaşılan sorunlar

| Belirti | Sebep ve çözüm |
|---|---|
| Düğümde "Credentials not set" | O düğüme henüz credential seçmedin. 5. adıma dön. |
| "Unknown node type" | n8n sürümün eski. Güncelle (`npx n8n@latest` ya da Docker imajını yeniden çek). |
| OpenAI: "You exceeded your current quota" | API hesabında kredi yok. Billing sayfasından yükle. |
| Google: "Access blocked" / "redirect_uri_mismatch" | [Google bağlantı rehberi](google-baglantisi.md), 4. ve 5. adımlar. |
| Google bağlantısı bir hafta sonra kopuyor | Google uygulaman "Testing" modunda. Rehberdeki "7 gün sorunu" bölümüne bak. |
| Akış hiç tetiklenmiyor | Akış **Active** değil ya da tetikleyici koşulu (etiket, arama) eşleşmiyor. |

Takıldığın yerde bu repoda bir **Issue** açabilirsin: neyi denediğini ve hata mesajının ekran görüntüsünü ekle (şifre ve anahtarları karalayarak).

---

**Sonraki adım:** [Akışlar listesine dön](../../README.md) ve ilk akışını seç.
