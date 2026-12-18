# 05 · Price Tracker

[🇹🇷 Türkçe](README.md) · 🇬🇧 English

Instead of opening the page of something you want to buy every day to see whether it got cheaper, you can leave that to n8n. You put the links of the products you want to follow in a Google Sheet. Every morning at 09:00 the workflow opens the pages, writes the prices into the sheet and messages you in Telegram only if a price **dropped** or **reached your target**. It uses no AI and no paid service.

![Workflow preview](preview.png)

## What does it do?

| Before | After |
|---|---|
| Opening the same product page every day | Getting a message when the price drops |
| Wondering "is this really a discount?" | The last price and the lowest price since you started tracking, in your sheet |
| Checking office supply, supplier or competitor prices by hand | All of them in one sheet, updated every morning |

The message looks like this:

```
🏷 Fiyatı düşenler / Price drops (1)

🎯 Örnek Kahve Makinesi
   1.900,00 → 1.449,90 TRY (-%23,7)
   Hedef fiyatınıza indi / Reached your target: 1.500,00 TRY
   Takip ettiğinizden beri en düşük / Lowest since you started tracking
```

> ⚠️ **It doesn't work on every site.** Some sites don't accept automated visits. I'd suggest reading [Which sites does it work on?](#which-sites-does-it-work-on) before you set it up.

## Before you start

> **New to n8n?** I'd suggest reading the [Getting Started from Zero guide](../docs/en/getting-started.md) first. It takes about 20 minutes; then come back here.

What you need:

| What | Why | Cost |
|---|---|---|
| A running n8n | To run the workflow every morning | n8n Cloud is paid; your own computer or server is free |
| A Google account | The product sheet | Free |
| Telegram | To receive price alerts | Free |

Setup time: about 30 minutes if it's your first time. The longest part is connecting Google. If you've already set up another workflow from this repo, you can reuse the same connections and finish in 10 minutes.

> This workflow has no approval button; it only sends messages. So running n8n on your own computer (`localhost`) is enough. The only condition is that the computer is on at 09:00.

## Which sites does it work on?

Many shops write the product's price into the page a second time, so that Google can read it. The workflow reads the price from there. So two things must be true: the site accepts automated visits, and it writes the price into the page this way.

Results of a try with a few product pages in December 2026 (shops in Türkiye):

| Result | Sites |
|---|---|
| ✅ Price was read | Kitapyurdu, IKEA, Vatan Bilgisayar, Karaca, Gratis |
| ❌ The site refused the automated visit | Trendyol, Hepsiburada, Teknosa, Decathlon, LC Waikiki, Koçtaş, Mavi |
| ❌ The page opened, but no price was found | Amazon |

Sites change over time. The easiest way to be sure is to add the link to your sheet and try: if it fails, the `note` column tells you why.

> If a site refuses automated visits, the workflow doesn't try to get around it; I left it that way on purpose. Also have a look at the terms of use of the site you want to follow.

## In plain words: what the workflow does, step by step

1. **It wakes up every morning at 09:00.**
2. **It reads the products in your sheet.**
3. **It opens the product pages one by one.** It waits 3 seconds between pages to go easy on the sites.
4. **It finds the price** and compares it with the last price in the sheet.
5. **It updates the sheet:** last price, lowest price, currency, time of the check and a note.
6. **If there's news, it sends a message.** It writes in three cases:
   - 📉 The price dropped since the previous check
   - 🎯 The price reached the target you set
   - ⚠️ A page couldn't be read for the first time
7. **If there's no news, it stays quiet.** If the price is the same or went up, you get no message; you only see the new price in the sheet.

## Technical flow

```
Every day 09:00 ─► Get products (Sheets) ─► Open page (HTTP) ─► Find price ─► Save price to sheet
   ─► Build message ─► Any news? ─ yes ─► Telegram
```

| Node | Type | What it does |
|---|---|---|
| Every Day at 09:00 | `scheduleTrigger` | Starts the workflow at 09:00 every morning |
| Get Products | `googleSheets` (read) | Reads the rows of the `Urunler` tab |
| Open Product Page | `httpRequest` | Downloads the page as text. Waits 3 seconds between pages (**Batching**). If one page fails, it carries on with the others. |
| Find Price | `code` | Looks for the price in the JSON-LD product data first, then in the meta tags; understands both `1.299,90` and `1,299.90`; compares it with the previous price and the target |
| Save Price | `googleSheets` (update) | Writes the result to the same row. If the price couldn't be read, it keeps the old one. |
| Build Price Message | `code` | Builds a single message from all products |
| Any News? | `if` | Ends the workflow quietly if there's no news |
| Send Price Alert | `telegram` | Sends the message |

I set the workflow's time zone to **Europe/Istanbul**. If you're in another country, change it in the workflow screen under **⋯ → Settings → Timezone**.

## Setup

### 1. Import

Download `workflow.json`. In n8n click **Create Workflow**, then choose **Import from File...** from the **⋯** menu at the top right. Full walkthrough: [getting-started guide, step 4](../docs/en/getting-started.md#4-import-a-workflow-from-this-repo).

### 2. Prepare the product sheet

1. Open [`ornek-urunler.csv`](ornek-urunler.csv) in this folder and download it with the **Download raw file** icon. It contains one made-up product for testing.
2. Create a new spreadsheet with [sheets.new](https://sheets.new).
3. Choose **File → Import → Upload** and pick the CSV file. Set **Import location** to **Replace current sheet** and click **Import data**.
4. Right-click the tab at the bottom → **Rename** → `Urunler` (Turkish for "products"; the workflow looks for this name).

| Column | Who fills it in? | What goes in |
|---|---|---|
| `product` | You | The product's name, anything you like |
| `url` | You | The full link of the product page, starting with `https://` |
| `target_price` | You (optional) | The "tell me if it gets down to this" number, for example `1500` |
| `last_price`, `lowest_price`, `currency`, `checked_at`, `note` | The workflow | Leave empty for a new product |

5. Copy the part between `/d/` and `/edit` in the address bar. Paste it over `YOUR_SHEET_ID` in the `Get Products` and `Save Price` nodes.

### 3. Connect your accounts (credentials)

| Node | Credential type | How to get it |
|---|---|---|
| Get Products, Save Price | **Google Sheets OAuth2 API** | Step by step in the [Google credentials guide](../docs/en/google-credentials.md) |
| Send Price Alert | **Telegram API** | @BotFather → `/newbot` → token ([details](../01-akilli-fatura-ayristirici/README.en.md#3-replace-the-placeholders)) |

### 4. Enter your Telegram chat ID

In the `Send Price Alert` node, replace `YOUR_TELEGRAM_CHAT_ID` in the **Chat ID** field with your own chat ID. I explain how to find it in [01's README, step 3](../01-akilli-fatura-ayristirici/README.en.md#3-replace-the-placeholders).

### 5. Test

1. Keep the sample product and click **Test workflow**. The price on the sample page is 1,449.90 TL and the old price in the sheet is 1,900, so the workflow should see a price drop.
2. You'll get a Telegram message similar to the example above, and `last_price` in the sheet will become 1449.9.
3. Run it once more. This time the price hasn't changed, so **no message should arrive**; that's correct.
4. Now delete the sample row, add your own products and run it again. If the `note` column says `tamam` ("OK"), that site can be read. Compare the number in `last_price` with the page once.
5. If everything looks good, switch the workflow to **Active** at the top right.

## Customizing

- **Change the time or frequency:** edit the values in the `Every Day at 09:00` node. One or two checks a day are enough; if you check too often, the site may block you.
- **Email instead of Telegram:** replace the `Send Price Alert` node with a Gmail **Send** node, set **Email Type** to **HTML** and replace the `\n`s in the text with `<br>`.

## Good to know

- **Check the price on the page before you buy.** The workflow reads the price the page gives to Google. Cart discounts, coupons and member prices don't show up in it.
- **Color or size options:** for products with several options it takes the first price it finds.
- **It doesn't check stock.** A sold-out product can also look like a price drop.
- **Currency:** some sites show prices by country. If your n8n runs on a server abroad (such as n8n Cloud), the price may come in dollars or euros. Look at the `currency` column after the first check. If the currency changes later, the workflow writes it in the `note` column instead of raising a false alarm.
- **It doesn't keep price history.** The sheet only has the last price and the lowest price since you started tracking.

## Troubleshooting

The notes in the sheet are in both Turkish and English.

| Symptom | Cause and fix |
|---|---|
| `note`: page did not open (403) | The site doesn't accept automated visits. Try the link of another shop that sells the same product. |
| `note`: page did not open (404 or 410) | The product was removed or the link changed. Open the link in your browser to check. |
| `note`: page did not open (no number) | The link is incomplete or the site didn't answer. Check that the link starts with `https://`. |
| `note`: price not found | The page opened, but the price isn't written in a form the workflow can read. Make sure the link goes to a single product, not a category page. |
| `note`: currency changed | To continue with the new currency, clear the `last_price`, `lowest_price` and `currency` cells in that row. |
| No message ever arrives | Normal if no price dropped. If the time in `checked_at` is recent, the workflow is running. |
| `403` / permission error in a Sheets node | The Sheets API isn't enabled in your Google project. See the [Google credentials guide, step 2](../docs/en/google-credentials.md#2-enable-the-apis). |
| The Google connection drops after a week | Google cuts the connection of apps in testing mode every 7 days. Fix: [Google credentials guide, "The 7-day problem"](../docs/en/google-credentials.md#the-7-day-problem). |

If you get stuck, you can open an [Issue](https://github.com/brkyyrr/n8n-workflows-collection/issues).

## License

[MIT](../LICENSE)
