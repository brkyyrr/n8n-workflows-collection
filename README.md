# n8n Workflows Collection

**🇹🇷** Tekrar eden işlerini senin yerine yapan, kullanıma hazır n8n otomasyonları. Her akış Türkçe ve İngilizce olarak, n8n'i hiç kullanmamış birinin de kurabileceği şekilde adım adım anlatılıyor.

**🇬🇧** Ready-to-use n8n automations that do your repetitive work for you. Every workflow is explained step by step in Turkish and English, so that someone who has never used n8n can set it up.

![01 · Akıllı Fatura Ayrıştırıcı / Smart Invoice Parser](01-akilli-fatura-ayristirici/preview.png)

## 🚀 Buradan başla / Start here

| | 🇹🇷 Türkçe | 🇬🇧 English |
|---|---|---|
| **1. n8n nedir, nasıl kurulur? / What is n8n, how to install it** | [Sıfırdan Başlangıç](docs/tr/baslangic.md) | [Getting Started from Zero](docs/en/getting-started.md) |
| **2. Google hesabını bağla / Connect your Google account** | [Google Bağlantısı](docs/tr/google-baglantisi.md) | [Google Credentials](docs/en/google-credentials.md) |
| **Instagram paylaşımı için / For Instagram posting** | [Instagram Bağlantısı](docs/tr/instagram-baglantisi.md) | [Instagram Credentials](docs/en/instagram-credentials.md) |
| **LinkedIn paylaşımı için / For LinkedIn posting** | [LinkedIn Bağlantısı](docs/tr/linkedin-baglantisi.md) | [LinkedIn Credentials](docs/en/linkedin-credentials.md) |
| **3. Bir akış seç ve kur / Pick a workflow and set it up** | [Aşağıdaki liste ↓](#akışlar--workflows) | [List below ↓](#akışlar--workflows) |

## Akışlar / Workflows

| # | Akış / Workflow | Ne yapar / What it does | Servisler / Services | Rehber / Guide |
|---|---|---|---|---|
| 01 | Akıllı Fatura Ayrıştırıcı / Smart Invoice Parser | Gmail'deki PDF faturaları yapay zekâyla okur, tabloya ve Drive'a işler, hatalıları bildirir / Reads PDF invoices from Gmail with AI, logs them to Sheets and Drive, flags bad ones | Gmail, OpenAI, Google Drive, Google Sheets, Telegram | [TR](01-akilli-fatura-ayristirici/README.md) · [EN](01-akilli-fatura-ayristirici/README.en.md) |
| 02 | Otomatik Kısa Video Fabrikası / Auto Short Video Factory | Tablodaki fikirden yapay zekâyla 15 sn dikey video üretir, Telegram onayıyla YouTube Shorts ve Instagram Reels'e yükler / Turns a sheet idea into a 15 s vertical video with AI and posts it to YouTube Shorts and Instagram Reels after your Telegram approval | Sheets, OpenAI, Pexels, Creatomate, Telegram, YouTube, Instagram | [TR](02-otomatik-video-fabrikasi/README.md) · [EN](02-otomatik-video-fabrikasi/README.en.md) |
| 03 | LinkedIn Paylaşım Planlayıcı / LinkedIn Post Scheduler | Tablodaki gönderileri zamanı gelince Telegram onayıyla LinkedIn'de senin adınla paylaşır; hazır örnek tablo içerir / Posts your scheduled LinkedIn posts as you after a Telegram approval; includes a ready sample sheet | Sheets, Telegram, LinkedIn | [TR](03-linkedin-paylasim-planlayici/README.md) · [EN](03-linkedin-paylasim-planlayici/README.en.md) |
| 04 | Rakip Fiyat Takip Botu / Competitor Price Tracker | *Yakında / Coming soon* | | |

Sıradaki akışlar ve plan / Upcoming workflows and plan: [ROADMAP.md](ROADMAP.md)

## Nasıl kullanılır / How to use

**🇹🇷**
1. Listeden bir akışın klasörüne gir ve `workflow.json` dosyasını indir (sağ üstteki **Download raw file** simgesi).
2. n8n'de **Create Workflow** de, sağ üstteki **⋯** menüsünden **Import from File...** seç.
3. Klasördeki `README.md` dosyasını baştan sona takip et: hangi hesapları bağlayacağını, neyi nereye yazacağını ve nasıl test edeceğini adım adım anlatır.

Her akışın README'si aynı sırayla ilerler: *ne işe yarar → başlamadan önce → sade anlatım → kurulum → test → özelleştirme → sınırlamalar*.

**🇬🇧**
1. Open a workflow's folder from the list and download its `workflow.json` (the **Download raw file** icon at the top right).
2. In n8n click **Create Workflow**, then choose **Import from File...** from the **⋯** menu at the top right.
3. Follow the folder's `README.en.md` from top to bottom: it tells you which accounts to connect, what to type where and how to test, step by step.

Every workflow README follows the same order: *what it does → before you start → in plain words → setup → test → customizing → limitations*.

## Katkı ve soru / Questions and contributions

**🇹🇷** Bir adımda takıldıysan ya da bir akış fikrin varsa bir [Issue](../../issues) aç. Ekran görüntüsü eklersen şifre ve anahtarları karalamayı unutma.

**🇬🇧** Stuck on a step, or have an idea for a workflow? Open an [Issue](../../issues). If you add a screenshot, black out any passwords and keys.

## Klasör yapısı / Folder layout

```
n8n-workflows-collection/
├── README.md
├── ROADMAP.md
├── docs/
│   ├── tr/                # başlangıç, Google, Instagram, LinkedIn rehberleri
│   └── en/                # getting started, Google, Instagram, LinkedIn guides
├── tools/
│   └── render-preview.mjs # workflow.json → preview.png
├── 01-akilli-fatura-ayristirici/
│   ├── workflow.json      # credential'sız n8n çıktısı / credential-free export
│   ├── preview.png        # tuval görüntüsü / canvas screenshot
│   ├── README.md          # kurulum (TR)
│   └── README.en.md       # setup (EN)
├── 02-otomatik-video-fabrikasi/
├── 03-linkedin-paylasim-planlayici/
└── 04-rakip-fiyat-takip-botu/
```

## Önizleme görseli / Preview image

**🇹🇷** Her klasördeki `preview.png`, `workflow.json` dosyasından üretilir; bunun için n8n kurulu olması gerekmez. Node.js 18+ ve Chrome ya da Edge yeterli. Akışı değiştirdikten sonra görseli yeniden üretmek için:

**🇬🇧** Each folder's `preview.png` is generated from its `workflow.json`, so you don't need n8n installed. Node.js 18+ and Chrome or Edge are enough. To regenerate after editing a workflow:

Komutu `n8n-workflows-collection` klasörünün içinden çalıştır. / Run it from inside the `n8n-workflows-collection` folder.

```bash
node tools/render-preview.mjs                              # tüm klasörler / all folders
node tools/render-preview.mjs 01-akilli-fatura-ayristirici # tek klasör / one folder
```

Tarayıcı bulunamazsa `CHROME_PATH` ortam değişkeniyle yolunu ver. `--html` eklersen HTML çıktısı da klasörde kalır.
If no browser is found, point `CHROME_PATH` at one. Add `--html` to also keep the HTML output in the folder.

## Güvenlik notu / Security note

**🇹🇷** n8n'den dışa aktarılan JSON, credential'ın kendisini (API anahtarı, token) içermez. Ama credential **adını ve ID'sini**, ayrıca düğümlere elle yazdığın tablo ID'lerini, chat ID'lerini veya webhook adreslerini içerebilir. Paylaşmadan önce her düğümdeki `"credentials"` bloğunu sil ve bu tür değerleri `YOUR_...` yer tutucularıyla değiştir.

**🇬🇧** A JSON export from n8n doesn't contain the secrets themselves (API keys, tokens). It can still contain credential **names and IDs**, plus sheet IDs, chat IDs or webhook URLs you typed into nodes. Before sharing, delete each node's `"credentials"` block and replace such values with `YOUR_...` placeholders.

## Faydalı kaynaklar / Useful resources

| Repo | 🇹🇷 Ne işe yarar | 🇬🇧 What it's for |
|---|---|---|
| [n8n-io/n8n](https://github.com/n8n-io/n8n) | Resmî n8n deposu. Kendi sunucunda ya da bulutta çalışan, yerleşik yapay zekâ ajanı desteği olan açık kaynak otomasyon platformu. | The official n8n repo: an open-source automation platform you can self-host or run in the cloud, with built-in AI agent support. |
| [Zie619/n8n-workflows](https://github.com/Zie619/n8n-workflows) | Kategorilere ayrılmış, aranabilir büyük bir hazır şablon arşivi. Sıfırdan başlamak yerine uyarlamak için. | A large, searchable archive of ready-made templates by category, for adapting instead of starting from scratch. |
| [enescingoz/awesome-n8n-templates](https://github.com/enescingoz/awesome-n8n-templates) | Gmail, Telegram, Sheets, OpenAI ve Ollama ile çalışan ücretsiz şablonlar: e-posta sınıflandırma, lead takibi, otomatik yanıt. | Free templates for Gmail, Telegram, Sheets, OpenAI and Ollama: email triage, lead tracking, auto-replies. |
| [czlonkowski/n8n-mcp](https://github.com/czlonkowski/n8n-mcp) | Claude Code gibi yapay zekâ istemcilerine n8n düğüm belgelerini sunan MCP sunucusu. Model var olmayan parametreler uydurmak yerine doğrusunu sorgular. | An MCP server that gives AI clients such as Claude Code n8n's node docs, so the model looks up real parameters instead of inventing them. |
| [haunchen/n8n-skills](https://github.com/haunchen/n8n-skills) | Yapay zekâ asistanlarının doğru n8n iş akışı JSON'u üretmesine yardımcı olan skill paketi. | A skill pack that helps AI assistants produce valid n8n workflow JSON. |
| [nerding-io/n8n-nodes-mcp](https://github.com/nerding-io/n8n-nodes-mcp) | n8n içinden harici MCP sunucularına bağlanan topluluk düğümü. Ajanlara GitHub, dosya sistemi veya özel API erişimi kazandırır. | A community node that connects n8n to external MCP servers, giving agents access to GitHub, the file system or private APIs. |

## Lisans / License

[MIT](LICENSE): dilediğin gibi kullan, değiştir, paylaş. / Use, change and share freely.
