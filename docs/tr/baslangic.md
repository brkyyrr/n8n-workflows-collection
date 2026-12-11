# n8n'e Sıfırdan Başlangıç

🇹🇷 Türkçe · [🇬🇧 English](../en/getting-started.md)

Bu rehberi n8n'i hiç açmamış biri için yazdım. Bitirdiğinizde bilgisayarınızda çalışan bir n8n olacak ve bu repodaki herhangi bir akışı içe aktarıp çalıştırabileceksiniz. Yaklaşık 20 dakikanızı alacak.

---

## 1. n8n nedir?

n8n, uygulamaları birbirine bağlayıp tekrar eden işleri sizin yerinize yapan bir **otomasyon aracı**. Kod yazmak yerine kutucukları (düğümleri) ekrana diziyor, aralarına ok çekiyorsunuz.

Bir örnek vereyim: "Gmail'e fatura gelince içindeki tutarı Google Sheets'e yaz." Normalde bunu her seferinde siz yaparsınız. n8n'de bir kez kuruyorsunuz, sonrasında her fatura için işi kendisi yapıyor.

n8n'i Zapier ya da Make gibi araçlardan ayıran, benim için en önemli iki şey var:
- **Kendi bilgisayarınızda ya da sunucunuzda ücretsiz çalıştırabiliyorsunuz.** Verileriniz sizde kalıyor.
- **Yapay zekâ düğümleri hazır geliyor.** OpenAI, Claude, Gemini ya da kendi bilgisayarınızda çalışan modelleri (Ollama) doğrudan akışa ekleyebiliyorsunuz.

---

## 2. Temel kavramlar (5 kelimelik sözlük)

Rehberlerde sık sık geçecek birkaç kelimeyi baştan açıklayayım:

| Kavram | Ne demek? | Günlük hayattan benzetme |
|---|---|---|
| **Workflow (akış)** | Baştan sona bir otomasyonun tamamı | Bir yemek tarifi |
| **Node (düğüm)** | Akıştaki tek bir adım: "e-postayı oku", "tabloya yaz" | Tarifteki tek bir adım: "soğanı doğra" |
| **Trigger (tetikleyici)** | Akışı başlatan ilk düğüm: "yeni e-posta gelince", "her sabah 09:00'da" | "Misafir gelince yemeğe başla" |
| **Credential (kimlik bilgisi)** | n8n'in sizin adınıza Gmail'e, OpenAI'a vb. girebilmesi için verdiğiniz izin ya da anahtar | Evin anahtarını komşunuza bırakmak |
| **Item (öğe)** | Düğümler arasında akan tek bir veri parçası: bir e-posta, bir satır, bir fatura | Bantta ilerleyen tek bir paket |

Bir de **expression (ifade)** var: Düğüm ayarlarında `{{ $json.total }}` gibi süslü parantezli yazılar görürseniz, bunlar "bir önceki adımdan gelen veriyi buraya koy" anlamına geliyor.

---

## 3. n8n'i kurun

Üç yol var. **İlk kez deniyorsanız A seçeneği en kolayı.**

### A) n8n Cloud: kurulum yok, tarayıcıdan

1. [n8n.io](https://n8n.io) adresine gidin, **Get started** deyin ve bir hesap açın.
2. Deneme süresi boyunca ücretsiz, sonrasında ücretli bir abonelik gerekiyor.
3. Google bağlantıları burada çok daha kolay: çoğu zaman tek tıkla "Sign in with Google" yeterli oluyor.

### B) Kendi bilgisayarınızda, Node.js ile

Bilgisayarınızda [Node.js](https://nodejs.org) (LTS sürümü) kurulu olmalı. Sonra terminale (Windows'ta PowerShell) şunu yazın:

```bash
npx n8n
```

İlk çalıştırmada birkaç dakika indirme yapacak. `Editor is now accessible via: http://localhost:5678` yazısını görünce tarayıcıda **http://localhost:5678** adresini açın ve bir kullanıcı oluşturun.

> Terminal penceresini kapatırsanız n8n de kapanır. Tekrar açmak için aynı komutu çalıştırmanız yeterli; akışlarınız kaybolmaz.

### C) Docker ile (sunucuya kurmak isteyenler için)

[Docker Desktop](https://www.docker.com/products/docker-desktop/) kuruluysa:

```bash
docker volume create n8n_data
docker run -it --rm --name n8n -p 5678:5678 -v n8n_data:/home/node/.n8n docker.n8n.io/n8nio/n8n
```

Sonra yine **http://localhost:5678** adresini açın.

---

## 4. Bu repodan bir akışı içe aktarın

1. Bu repoda istediğiniz akışın klasörüne girin (örneğin `01-akilli-fatura-ayristirici`).
2. `workflow.json` dosyasına tıklayın, sağ üstteki **indirme (Download raw file)** simgesiyle bilgisayarınıza kaydedin.
3. n8n'de sol menüden **Overview**'a gidin, sağ üstten **Create Workflow** deyin.
4. Açılan boş tuvalde sağ üstteki **⋯** menüsünden **Import from File...** seçin ve indirdiğiniz dosyayı gösterin.

> Kısa yol: `workflow.json` içeriğini kopyalayıp boş tuvale **Ctrl+V** ile yapıştırmak da işe yarıyor.

Tuvalde düğümler belirecek. Bazılarında **kırmızı ünlem** görmeniz normal: Güvenlik için bu repodaki dosyalara hiçbir şifre ya da anahtar koymuyorum. Bunları bir sonraki adımda siz bağlayacaksınız.

---

## 5. Hesaplarınızı (credential) bağlayın

Kırmızı uyarılı bir düğüme çift tıklayın. En üstte **Credential to connect with** kutusunu göreceksiniz:

1. Kutuya tıklayıp **Create new credential** deyin.
2. n8n size ne istediğini söyleyecek: bir API anahtarı, bir token ya da "Sign in with Google" düğmesi.
3. Bilgiyi girip **Save** deyin. Yeşil "Connection tested successfully" yazısını görürseniz tamamdır.

Bir credential'ı bir kez oluşturduktan sonra, aynı servisi kullanan diğer düğümlerde listeden seçmeniz yeterli.

Sık kullanılan servisler için:
- **Gmail, Google Drive, Google Sheets:** [Google bağlantı rehberi](google-baglantisi.md)
- **OpenAI:** [platform.openai.com/api-keys](https://platform.openai.com/api-keys) adresinden **Create new secret key** deyin. ⚠️ ChatGPT Plus aboneliği API'yi kapsamıyor. API için [Billing](https://platform.openai.com/settings/organization/billing) sayfasından ayrıca birkaç dolarlık kredi yüklemeniz gerekiyor.
- **Telegram:** Telegram'da **@BotFather** ile konuşun, `/newbot` yazın ve bota bir ad verin. Size verdiği uzun kodu (token) n8n'e yapıştırın.

---

## 6. Çalıştırıp test edin

- Tuvalin altındaki **Test workflow** düğmesi akışı bir kez çalıştırıyor.
- Çalışan düğümler **yeşil**, hata verenler **kırmızı** oluyor.
- Herhangi bir düğüme çift tıkladığınızda solda gelen veriyi (**INPUT**), sağda çıkan veriyi (**OUTPUT**) görüyorsunuz. Bir şey ters gidiyorsa ilk bakacağınız yer burası.
- Her şey yolundaysa sağ üstteki **Inactive** anahtarını **Active** yapın. Artık akış siz bakmasanız da çalışacak.

> Bilgisayarınızda (B ya da C seçeneği) çalıştırıyorsanız akış yalnızca bilgisayarınız açıkken ve n8n çalışırken çalışır. 7/24 çalışması için n8n Cloud ya da bir sunucu gerekiyor.

---

## 7. Sık karşılaşılan sorunlar

En sık takılınan yerleri burada topladım:

| Belirti | Sebep ve çözüm |
|---|---|
| Düğümde "Credentials not set" | O düğüme henüz credential seçmemişsiniz. 5. adıma dönün. |
| "Unknown node type" | n8n sürümünüz eski. Güncelleyin (`npx n8n@latest` ya da Docker imajını yeniden çekin). |
| OpenAI: "You exceeded your current quota" | API hesabınızda kredi yok. Billing sayfasından yükleyin. |
| Google: "Access blocked" / "redirect_uri_mismatch" | [Google bağlantı rehberi](google-baglantisi.md), 4. ve 5. adımlar. |
| Google bağlantısı bir hafta sonra kopuyor | Google uygulamanız "Testing" modunda. Rehberdeki "7 gün sorunu" bölümüne bakın. |
| Akış hiç tetiklenmiyor | Akış **Active** değil ya da tetikleyicinin koşulu (etiket, arama) eşleşmiyor. |

Takıldığınız bir yer olursa bu repoda bir **Issue** açın, elimden geldiğince yardımcı olurum. Neyi denediğinizi yazıp hata mesajının ekran görüntüsünü ekleyin (şifreleri ve anahtarları karalamayı unutmayın).

---

**Sonraki adım:** [Akışlar listesine dönün](../../README.md) ve ilk akışınızı seçin.
