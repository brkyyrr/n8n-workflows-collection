# Yol Haritası / Roadmap

Burada neyi bitirdiğimi, neyin sırada olduğunu ve repoyu nasıl büyütmeyi planladığımı yazıyorum. Her akışı aynı paketle yayınlıyorum: `workflow.json`, `preview.png`, Türkçe ve İngilizce README, bir LinkedIn gönderisi ve 25 saniyelik kısa bir video.

Here I keep track of what I've finished, what's next and how I plan to grow the repo. I publish every workflow as the same bundle: `workflow.json`, `preview.png`, a Turkish and an English README, a LinkedIn post and a 25-second video.

## Nerede kaldım? / Where things stand — 2026-12

| Parça / Part | Durum / Status |
|---|---|
| Repo yapısı, kök README (TR/EN) / Repo layout, root README | ✅ |
| Yeni başlayan rehberleri: kurulum, Google bağlantısı / Beginner guides: install, Google credentials | ✅ |
| `tools/render-preview.mjs`: TR/EN önizleme görseli / bilingual preview image | ✅ |
| 01 · Akıllı Fatura Ayrıştırıcı: JSON, README TR/EN, preview | ✅ |
| 01 · n8n'e içe aktarıp gerçek faturayla test / import into n8n and test with a real invoice | ⏳ |
| 01 · LinkedIn paylaşımı ve video kaydı / LinkedIn post and video | ⏳ |
| 02 · Otomatik Kısa Video Fabrikası: JSON, README TR/EN, preview, Instagram rehberi / Instagram guide | ✅ |
| 02 · n8n'de uçtan uca test (Creatomate, YouTube, Instagram) / end-to-end test in n8n | ⏳ |
| 03 · LinkedIn Paylaşım Planlayıcı: JSON, README TR/EN, preview, LinkedIn rehberi, örnek tablo / LinkedIn guide, sample sheet | ✅ |
| 03 · n8n'de test ve ilk gerçek paylaşım (01 tanıtım gönderisi) / test in n8n and first real post | ⏳ |
| 04 · Sabah E-posta Özeti: JSON, README TR/EN, preview, kapak / cover | ✅ |
| 04 · n8n'de gerçek gelen kutusuyla test / test in n8n with a real inbox | ⏳ |
| 05 · Fiyat Takip Botu: JSON, README TR/EN, preview, kapak, örnek tablo / cover, sample sheet | ✅ |
| 05 · n8n'de test / test in n8n | ⏳ |
| `LICENSE` dosyası / file (MIT) | ✅ |
| GitHub'a yayın / publish to GitHub | ✅ |

## Faz 1 · İlk akışlar / First workflows

Sırayı en çok istenenlere göre belirliyorum. Videoyla ilgili çok soru geldiği için 02'yi öne aldım. 03'ü de gönderilerini önceden planlamak isteyenler için ekledim. 04'ü ise dolu bir gelen kutusuyla güne başlamak hepimizin bildiği bir dert olduğu için öne aldım.

I order them by what people ask for most. I moved 02 (video) up because I got a lot of questions about it. I added 03 for people who want to plan their posts ahead, and 04 because starting the day with a full inbox is something everyone knows.

| # | Akış / Workflow | Kısaca / In short | Ana düğümler / Key nodes |
|---|---|---|---|
| 01 | Akıllı Fatura Ayrıştırıcı / Smart Invoice Parser | PDF fatura → tablo + arşiv + uyarı / PDF invoice → sheet + archive + alert | Gmail, Information Extractor, Drive, Sheets, Telegram |
| 02 | Otomatik Kısa Video Fabrikası / Auto Short Video Factory | Fikirden onaylı Shorts + Reels yayınına / From idea to approved Shorts + Reels | Schedule, Sheets, LLM Chain, Pexels, Creatomate, Telegram (send & wait), YouTube, Graph API |
| 03 | LinkedIn Paylaşım Planlayıcı / LinkedIn Post Scheduler | Planlı gönderi → Telegram onayı → LinkedIn / Scheduled post → Telegram approval → LinkedIn | Schedule, Sheets, Code (Luxon), Telegram (send & wait), LinkedIn, error output |
| 04 | Sabah E-posta Özeti / Morning Email Digest | Son 24 saatin e-postaları → cevap bekleyenler / bilgi için / diğer → Telegram / Last 24 h of email → needs a reply / FYI / other → Telegram | Schedule, Gmail, Basic LLM Chain, Code, Telegram |
| 05 | Fiyat Takip Botu / Price Tracker | Ürün sayfalarına her gün bakar, fiyat düşünce ya da hedefe inince haber verir / Checks product pages daily, alerts on price drops and reached targets | Schedule, Sheets, HTTP Request, Code, IF, Telegram |
| 06 | E-posta Sınıflandırıcı / Email Triage | Gelen kutusunu etiketler, yanıt taslağı hazırlar / Labels the inbox, drafts replies | Gmail Trigger, Text Classifier, Gmail (draft) |
| 07 | Form → CRM Lead Akışı / Form-to-CRM Leads | Formdan gelen adayı zenginleştirir, CRM'e yazar, ekibe bildirir / Enriches form leads, writes to CRM, pings the team | Webhook, HTTP Request, HubSpot/Sheets, Slack |
| 08 | Haftalık Rapor Botu / Weekly Report Bot | Tablodaki verileri yapay zekâyla özetleyip pazartesi sabahı e-postalar / AI-summarizes sheet data and emails it Monday morning | Schedule, Sheets, Basic LLM Chain, Gmail |
| 09 | Belgelerinle Konuşan Telegram Asistanı / Telegram Doc Assistant | Drive'daki dokümanlara soru-cevap (RAG) / Q&A over your Drive docs (RAG) | Telegram Trigger, AI Agent, Vector Store, Drive |
| 10 | e-Fatura XML Okuyucu / e-Invoice XML Reader | 01'in yapay zekâsız kardeşi: UBL XML'i doğrudan okur / AI-free sibling of 01: reads UBL XML directly | Gmail, Extract from File (XML), Sheets |

Hedefim haftada iki gönderi, pazartesi ve çarşamba. Ay sonunda da o ayın akışlarını toplayan bir özet paylaşmak istiyorum.
My goal is two posts a week, on Monday and Wednesday, plus a roundup of the month's workflows at the end of each month.

## Faz 2 · Kalite / Quality

Akışlar çoğaldıkça hataları elle yakalamak zorlaşacak. Bu yüzden şunları eklemek istiyorum: / As the workflows pile up, catching mistakes by hand gets harder, so I want to add:

- [ ] `tools/check.mjs`: her `workflow.json` için geçerli JSON, `credentials` bloğu yok, `YOUR_...` dışında ID yok, bağlantılar var olan düğümlere gidiyor / for every `workflow.json`: valid JSON, no `credentials` block, no IDs other than `YOUR_...`, every connection points to an existing node
- [ ] GitHub Actions: her push'ta `check.mjs` çalışır, `preview.png` güncel değilse uyarır / runs `check.mjs` on every push, warns when `preview.png` is stale
- [ ] Her akışa örnek girdi (sahte fatura, örnek veri) / sample input for each workflow (fake invoice, sample data)
- [ ] Sürüm notu: hangi n8n sürümünde test edildi / version note: which n8n version it was tested on

## Faz 3 · Topluluk / Community

Repo büyüdükçe sizin katkılarınızı da kolayca alabilmek istiyorum: / As the repo grows, I want to make it easy for you to contribute too:

- [ ] `CONTRIBUTING.md` (TR/EN) ve issue şablonları: "akış önerisi", "hata bildirimi" / and issue templates: "workflow idea", "bug report"
- [ ] Olgunlaşan akışları n8n'in resmî şablon galerisine göndermek / submit mature workflows to n8n's official template gallery
- [ ] 02 için ek: seslendirme (OpenAI/ElevenLabs TTS), altyazı, TikTok/LinkedIn için çoklu platform servisi / extras for 02: voice-over, captions, multi-platform service for TikTok/LinkedIn
- [ ] Türkiye'ye özgü akışlar: GİB e-Fatura, e-Arşiv, TCMB döviz kuru / Turkey-specific workflows: GİB e-Invoice, e-Archive, central bank FX rates

## Akış ekleme kontrol listesi / Adding a workflow checklist

Yeni bir akış eklerken kendime hatırlatmak için tuttuğum liste. Kendi akışınızı göndermek isterseniz siz de bunu izleyebilirsiniz. / The list I keep to remind myself when adding a workflow. If you want to send your own, you can follow it too.

1. `NN-kisa-ad/` klasörünü aç; `workflow.json`'u n8n'den dışa aktar / create `NN-short-name/`, export `workflow.json` from n8n
2. Workflow adını `NN - English Name (Türkçe Ad)` biçiminde ver; önizleme başlığı buradan TR/EN olarak bölünür / name the workflow `NN - English Name (Türkçe Ad)`; the preview header splits TR/EN from it
3. Her düğümün **Notes** alanına Türkçe adını yaz (**Display note in flow** açık) / put the Turkish name in each node's **Notes** field (**Display note in flow** on)
4. Not kutusunda TR ve EN bölümlerini `---` ile ayır / separate TR and EN in the sticky note with `---`
5. `credentials` bloklarını sil, ID'leri `YOUR_...` yap / delete `credentials` blocks, turn IDs into `YOUR_...`
6. `node tools/render-preview.mjs NN-kisa-ad`
7. `README.md` (TR) + `README.en.md` (EN), kök README tablosuna satır ekle / add a row to the root README table
