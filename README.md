# n8n Workflows Collection

**🇹🇷** Merhaba, ben Berkay. Her gün tekrar ettiğimiz pek çok işi n8n ile otomatiğe bağlamak mümkün: faturaları tabloya işlemek, video hazırlayıp paylaşmak, gönderileri zamanında yayınlamak, sabah gelen kutusunu özetlemek, fiyatları takip etmek gibi. Bu repoda kendi kurduğum akışları sizinle paylaşıyorum. Her birini Türkçe ve İngilizce olarak, n8n'i hiç açmamış birine anlatır gibi adım adım anlatmaya çalıştım.

**🇬🇧** Hi, I'm Berkay. A lot of the work we repeat every day can be automated with n8n: logging invoices, making and posting videos, publishing posts on time, summarizing the inbox every morning, keeping an eye on prices. In this repo I share the workflows I build. I've tried to explain each one step by step, in Turkish and English, as if you'd never opened n8n before.

![01 · Akıllı Fatura Ayrıştırıcı / Smart Invoice Parser](01-akilli-fatura-ayristirici/preview.png)

## 🚀 Buradan başlayın / Start here

n8n'e yeniyseniz şu sırayla ilerlemenizi öneririm. / If you're new to n8n, I'd suggest going in this order.

| | 🇹🇷 Türkçe | 🇬🇧 English |
|---|---|---|
| **1. n8n nedir, nasıl kurulur? / What is n8n, how to install it** | [Sıfırdan Başlangıç](docs/tr/baslangic.md) | [Getting Started from Zero](docs/en/getting-started.md) |
| **2. Google hesabını bağlamak / Connecting your Google account** | [Google Bağlantısı](docs/tr/google-baglantisi.md) | [Google Credentials](docs/en/google-credentials.md) |
| **Instagram'da paylaşım için / For posting on Instagram** | [Instagram Bağlantısı](docs/tr/instagram-baglantisi.md) | [Instagram Credentials](docs/en/instagram-credentials.md) |
| **LinkedIn'de paylaşım için / For posting on LinkedIn** | [LinkedIn Bağlantısı](docs/tr/linkedin-baglantisi.md) | [LinkedIn Credentials](docs/en/linkedin-credentials.md) |
| **3. Bir akış seçip kurmak / Picking and setting up a workflow** | [Aşağıdaki liste ↓](#akışlar--workflows) | [List below ↓](#akışlar--workflows) |

## Akışlar / Workflows

| # | Akış / Workflow | Ne yapıyor / What it does | Servisler / Services | Rehber / Guide |
|---|---|---|---|---|
| 01 | Akıllı Fatura Ayrıştırıcı / Smart Invoice Parser | Gmail'e gelen PDF faturaları yapay zekâyla okuyor, tabloya ve Drive'a işliyor, sorunlu olanları size haber veriyor / Reads PDF invoices from Gmail with AI, logs them to Sheets and Drive, and tells you about the problem ones | Gmail, OpenAI, Google Drive, Google Sheets, Telegram | [TR](01-akilli-fatura-ayristirici/README.md) · [EN](01-akilli-fatura-ayristirici/README.en.md) |
| 02 | Otomatik Kısa Video Fabrikası / Auto Short Video Factory | Tabloya yazdığınız bir fikirden 15 saniyelik dikey video hazırlıyor, siz onaylayınca YouTube Shorts ve Instagram Reels'e yüklüyor / Turns an idea from your sheet into a 15 s vertical video and posts it to YouTube Shorts and Instagram Reels once you approve | Sheets, OpenAI, Pexels, Creatomate, Telegram, YouTube, Instagram | [TR](02-otomatik-video-fabrikasi/README.md) · [EN](02-otomatik-video-fabrikasi/README.en.md) |
| 03 | LinkedIn Paylaşım Planlayıcı / LinkedIn Post Scheduler | Tabloya planladığınız gönderileri zamanı gelince Telegram'dan size soruyor, onaylarsanız LinkedIn'de sizin adınıza paylaşıyor. Hazır bir örnek tablo da var. / Asks you in Telegram when a planned post is due and posts it on LinkedIn as you if you approve. Comes with a ready sample sheet. | Sheets, Telegram, LinkedIn | [TR](03-linkedin-paylasim-planlayici/README.md) · [EN](03-linkedin-paylasim-planlayici/README.en.md) |
| 04 | Sabah E-posta Özeti / Morning Email Digest | Her sabah son 24 saatin e-postalarını yapay zekâyla "cevap bekleyenler", "bilgi için" ve "diğer" diye ayırıp Telegram'dan size özetliyor. Gelen kutunuzda hiçbir şeyi değiştirmiyor. / Every morning it sorts the last 24 hours of email into "needs a reply", "FYI" and "other" with AI and sends you a digest in Telegram. It never changes anything in your inbox. | Gmail, OpenAI, Telegram | [TR](04-sabah-eposta-ozeti/README.md) · [EN](04-sabah-eposta-ozeti/README.en.md) |
| 05 | Fiyat Takip Botu / Price Tracker | Tabloya yazdığınız ürün sayfalarına her sabah bakıyor, fiyat düşünce ya da hedefinize inince Telegram'dan haber veriyor. Yapay zekâ ya da ücretli servis kullanmıyor. / Checks the product pages in your sheet every morning and tells you in Telegram when a price drops or reaches your target. No AI, no paid service. | Google Sheets, Telegram | [TR](05-fiyat-takip-botu/README.md) · [EN](05-fiyat-takip-botu/README.en.md) |
| 06 | E-posta Sınıflandırıcı / Email Triage | *Sırada / Up next* | | |

Sırada neler olduğunu [ROADMAP.md](ROADMAP.md) dosyasında bulabilirsiniz. / You'll find what's coming next in [ROADMAP.md](ROADMAP.md).

## Nasıl kullanılır? / How to use

**🇹🇷**
1. Listeden bir akışın klasörüne girin ve `workflow.json` dosyasını indirin (sağ üstteki **Download raw file** simgesi).
2. n8n'de **Create Workflow** deyin, sağ üstteki **⋯** menüsünden **Import from File...** seçin.
3. Sonra klasördeki `README.md` dosyasını baştan sona takip edin. Hangi hesapları bağlayacağınızı, neyi nereye yazacağınızı ve nasıl test edeceğinizi orada adım adım anlattım.

Bütün README'leri aynı sırayla yazdım, böylece birini okuduktan sonra diğerlerinde neyin nerede olduğunu kolayca bulursunuz: *ne işe yarar → başlamadan önce → sade anlatım → kurulum → test → özelleştirme → sınırlamalar*.

**🇬🇧**
1. Open a workflow's folder from the list and download its `workflow.json` (the **Download raw file** icon at the top right).
2. In n8n, click **Create Workflow**, then choose **Import from File...** from the **⋯** menu at the top right.
3. Then follow the folder's `README.en.md` from top to bottom. I've explained there, step by step, which accounts to connect, what to type where and how to test.

I wrote every README in the same order, so once you've read one you'll know where to find things in the others: *what it does → before you start → in plain words → setup → test → customizing → limitations*.

## Soru ve katkı / Questions and contributions

**🇹🇷** Bir adımda takılırsanız ya da aklınızda bir akış fikri varsa bir [Issue](../../issues) açın, elimden geldiğince yardımcı olurum. Ekran görüntüsü eklerken şifreleri ve anahtarları karalamayı unutmayın.

**🇬🇧** If you get stuck on a step or have an idea for a workflow, open an [Issue](../../issues) and I'll help as best I can. If you add a screenshot, remember to black out passwords and keys.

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
│   ├── kapak.png          # 4:5 paylaşım kapağı / 4:5 share cover
│   ├── README.md          # kurulum (TR)
│   └── README.en.md       # setup (EN)
├── 02-otomatik-video-fabrikasi/
├── 03-linkedin-paylasim-planlayici/
├── 04-sabah-eposta-ozeti/
└── 05-fiyat-takip-botu/
```

## Önizleme görseli / Preview image

**🇹🇷** Klasörlerdeki `preview.png` görsellerini `workflow.json` dosyasından küçük bir betikle üretiyorum. Bunun için n8n kurulu olması gerekmiyor; Node.js 18+ ve Chrome ya da Edge yeterli. Bir akışı değiştirip görselini yenilemek isterseniz:

**🇬🇧** I generate each folder's `preview.png` from its `workflow.json` with a small script. You don't need n8n installed for it; Node.js 18+ and Chrome or Edge are enough. If you change a workflow and want to refresh its image:

Komutu `n8n-workflows-collection` klasörünün içinden çalıştırın. / Run it from inside the `n8n-workflows-collection` folder.

```bash
node tools/render-preview.mjs                              # tüm klasörler / all folders
node tools/render-preview.mjs 01-akilli-fatura-ayristirici # tek klasör / one folder
```

Tarayıcı bulunamazsa yolunu `CHROME_PATH` ortam değişkeniyle verebilirsiniz. `--html` eklerseniz HTML çıktısı da klasörde kalır.
If no browser is found, point `CHROME_PATH` at one. Add `--html` to also keep the HTML output in the folder.

## Güvenlik notu / Security note

**🇹🇷** Kendi akışlarınızı paylaşacaksanız şuna dikkat edin: n8n'den dışa aktarılan JSON, API anahtarı ya da token gibi gizli bilgileri içermez. Ama credential'ların **adını ve ID'sini**, ayrıca düğümlere elle yazdığınız tablo ID'lerini, chat ID'lerini veya webhook adreslerini içerebilir. Ben paylaşmadan önce her düğümdeki `"credentials"` bloğunu siliyor ve bu tür değerleri `YOUR_...` yer tutucularıyla değiştiriyorum; size de aynısını öneririm.

**🇬🇧** If you share your own workflows, keep this in mind: a JSON export from n8n doesn't contain secrets like API keys or tokens. It can still contain credential **names and IDs**, plus sheet IDs, chat IDs or webhook URLs you typed into nodes. Before sharing, I delete each node's `"credentials"` block and replace such values with `YOUR_...` placeholders, and I'd suggest you do the same.

## Faydalı kaynaklar / Useful resources

Öğrenirken benim de işime yarayan repolar. / Repos that helped me while learning.

| Repo | 🇹🇷 Ne işe yarar | 🇬🇧 What it's for |
|---|---|---|
| [n8n-io/n8n](https://github.com/n8n-io/n8n) | Resmî n8n deposu. Kendi sunucunuzda ya da bulutta çalıştırabileceğiniz, yapay zekâ ajanlarını da destekleyen açık kaynak bir otomasyon platformu. | The official n8n repo: an open-source automation platform you can self-host or run in the cloud, with built-in AI agent support. |
| [Zie619/n8n-workflows](https://github.com/Zie619/n8n-workflows) | Kategorilere ayrılmış, içinde arama yapabileceğiniz büyük bir şablon arşivi. Sıfırdan başlamak yerine bir şablonu uyarlamak isterseniz iyi bir yer. | A large, searchable archive of templates by category, good if you'd rather adapt a template than start from scratch. |
| [enescingoz/awesome-n8n-templates](https://github.com/enescingoz/awesome-n8n-templates) | Gmail, Telegram, Sheets, OpenAI ve Ollama ile çalışan ücretsiz şablonlar: e-posta sınıflandırma, lead takibi, otomatik yanıt gibi. | Free templates for Gmail, Telegram, Sheets, OpenAI and Ollama: email triage, lead tracking, auto-replies. |
| [czlonkowski/n8n-mcp](https://github.com/czlonkowski/n8n-mcp) | Claude Code gibi yapay zekâ araçlarına n8n düğümlerinin belgelerini sunan bir MCP sunucusu. Böylece model, parametre uydurmak yerine doğrusuna bakıyor. | An MCP server that gives AI tools such as Claude Code n8n's node docs, so the model looks up real parameters instead of inventing them. |
| [haunchen/n8n-skills](https://github.com/haunchen/n8n-skills) | Yapay zekâ asistanlarının düzgün n8n akış JSON'u üretmesine yardım eden bir skill paketi. | A skill pack that helps AI assistants produce valid n8n workflow JSON. |
| [nerding-io/n8n-nodes-mcp](https://github.com/nerding-io/n8n-nodes-mcp) | n8n'i dışarıdaki MCP sunucularına bağlayan bir topluluk düğümü. Ajanlarınıza GitHub, dosya sistemi ya da kendi API'lerinize erişim kazandırıyor. | A community node that connects n8n to external MCP servers, giving your agents access to GitHub, the file system or your own APIs. |

## Lisans / License

[MIT](LICENSE): Dilediğiniz gibi kullanabilir, değiştirebilir ve paylaşabilirsiniz. / Use, change and share freely.
