# 01 · Smart Invoice Parser

[🇹🇷 Türkçe](README.md) · 🇬🇧 English

Opening every invoice and typing it into a spreadsheet is boring and error-prone, so I built this workflow to do it. When a PDF invoice lands in Gmail, it uses AI to extract the invoice number, date, seller, tax ID, VAT and total. It archives the PDF to Google Drive and appends a row to Google Sheets. If the amounts don't add up or a required field is missing, it alerts you on Telegram.

![Workflow preview](preview.png)

## What it does

| Before | After |
|---|---|
| Opening every invoice and typing it into a spreadsheet | In the sheet within minutes of arriving |
| Saving PDFs into folders by hand | Auto-archived to Drive with a date prefix |
| Finding typos at month-end close | Instant alert when `subtotal + VAT ≠ total` |

## Before you start

> **New to n8n?** I'd suggest reading the [Getting Started from Zero guide](../docs/en/getting-started.md) first. I cover installing n8n, the key ideas and importing a workflow there. It takes about 20 minutes; then come back here.

What you need:
- A running n8n (n8n Cloud or on your own computer)
- A Gmail account (Drive and Sheets from the same account)
- An OpenAI API account with a few dollars of credit
- Telegram (to receive alerts)

Setup time: about 30–45 minutes the first time. The Google connection is the longest part.

## In plain words: what the workflow does, step by step

1. **Waits.** Every 5 minutes it checks Gmail: "Is there a new unread email labelled `faturalar` with a PDF attached?"
2. **Splits.** If an email has three PDFs, it handles each one separately. It skips attachments that aren't PDFs (logos, signature images).
3. **Does two things at once:**
   - Saves the PDF to your Google Drive folder with the date in front: `2026-12-10_invoice.pdf`.
   - Reads the text inside the PDF and asks the AI: "What are this invoice's number, date, seller, VAT and total?" The AI answers as a tidy form.
4. **Checks.** "Do subtotal + VAT really add up to the total? Is the invoice number empty?" If all is well it marks the invoice `OK`, otherwise `REVIEW`.
5. **Records.** Adds each invoice as a row in your Google Sheet.
6. **Tells you.** Only for `REVIEW` invoices, it sends a Telegram message saying what's wrong, with a link to the PDF.

The result: instead of opening every invoice, you only look at the suspicious ones.

## Technical flow

```
Gmail Trigger ─► Split PDF Attachments ─┬─► Extract PDF Text ─► Extract Invoice Fields (+ OpenAI) ─┐
                                        └─► Upload to Google Drive ──────────────────────────────┴─► Merge
Merge ─► Normalize & Validate ─┬─► Append to Google Sheets
                               └─► Needs Review? ──(REVIEW)──► Telegram Alert
```

| Node | Type | Role |
|---|---|---|
| Gmail Trigger | `gmailTrigger` | Every 5 minutes, fetches unread emails matching `label:faturalar has:attachment filename:pdf` and downloads attachments |
| Split PDF Attachments | `code` | Turns every PDF in an email into its own item and skips non-PDF attachments |
| Extract PDF Text | `extractFromFile` | Reads the PDF's text layer |
| Extract Invoice Fields | `informationExtractor` (LangChain) | Extracts fields that match a JSON schema |
| OpenAI Chat Model | `lmChatOpenAi` | The model doing the extraction (`gpt-4o-mini`, temperature 0) |
| Upload to Google Drive | `googleDrive` | Uploads the PDF as `YYYY-MM-DD_filename.pdf` |
| Merge | `merge` | Joins the AI output with the Drive file info by position |
| Normalize & Validate | `code` | Parses amounts (`1.234,56` → `1234.56`), checks required fields and totals, and sets `status` to `OK` or `REVIEW` |
| Append to Google Sheets | `googleSheets` | Adds one row per invoice |
| Needs Review? | `if` | Passes only `status = REVIEW` |
| Telegram Alert | `telegram` | Sends the reason and the PDF link for invoices that need a human |

## Setup

### 1. Import

Download `workflow.json`. In n8n click **Create Workflow**, open the **⋯** menu at the top right, choose **Import from File...** and pick the file. Full walkthrough: [getting-started guide, step 4](../docs/en/getting-started.md#4-import-a-workflow-from-this-repo).

It's normal for some nodes to show a red warning: for safety, the file contains no passwords or keys. You'll connect them now.

> Requires n8n 1.x. If you get "Unknown node type", update n8n.

### 2. Connect credentials

Double-click each node below and choose **Credential to connect with → Create new credential**.

| Node | Credential type | How to get it |
|---|---|---|
| Gmail Trigger | **Gmail OAuth2 API** | [Google credentials guide](../docs/en/google-credentials.md), step by step |
| Upload to Google Drive | **Google Drive OAuth2 API** | Same guide, step 6: same Client ID and Secret |
| Append to Google Sheets | **Google Sheets OAuth2 API** | Same guide, step 6 |
| OpenAI Chat Model | **OpenAI API** | [platform.openai.com/api-keys](https://platform.openai.com/api-keys) → **Create new secret key**. Your account needs credit; ChatGPT Plus does not include the API. |
| Telegram Alert | **Telegram API** | Open **@BotFather** in Telegram → send `/newbot` → give the bot a name and a username ending in `_bot` → paste the token it sends |

### 3. Replace the placeholders

The workflow has three values starting with `YOUR_...`. They're the addresses of your folder, your sheet and your Telegram chat.

**Drive folder ID** (`Upload to Google Drive` → **Parent Folder**)
1. Create a folder for invoices in Drive (e.g. "Invoices") and open it.
2. The address bar looks like: `https://drive.google.com/drive/folders/1AbCdEfGh...`
3. Copy everything after `/folders/` and paste it in place of `YOUR_DRIVE_FOLDER_ID`.

**Sheet ID** (`Append to Google Sheets` → **Document**)
1. Open the sheet (we'll create it in step 4).
2. The address looks like: `https://docs.google.com/spreadsheets/d/1XyZ.../edit`
3. Copy the part between `/d/` and `/edit` and paste it in place of `YOUR_SHEET_ID`.

**Telegram chat ID** (`Telegram Alert` → **Chat ID**)
1. Find the bot you just created in Telegram, tap **Start** and send it a message ("hi" is enough).
2. Open this address in your browser (put your bot token in place of `<TOKEN>`): `https://api.telegram.org/bot<TOKEN>/getUpdates`
3. Find `"chat":{"id":123456789` in the text. That number is your chat ID. Paste it in place of `YOUR_TELEGRAM_CHAT_ID`.

> If the page shows `"result":[]`, you haven't messaged the bot yet. Do step 1 and refresh.

### 4. Prepare the Google Sheet

1. Open [sheets.new](https://sheets.new) in your browser. A blank sheet is created.
2. Right-click the **Sheet1** tab at the bottom → **Rename** → type `Faturalar`.
3. Click cell **A1**, then copy and paste the line below. There are Tab characters between the names, so each header lands in its own column.

```
processed_at	invoice_number	invoice_date	seller_name	seller_tax_id	buyer_name	currency	subtotal	vat_amount	total	status	review_reason	drive_link	email_from	email_subject
```

> The headers must be **exactly** like this. n8n places data by column name; even a one-letter difference leaves that column empty.

What they mean: `invoice_number` invoice no., `invoice_date` date, `seller_name` / `seller_tax_id` seller and tax ID, `subtotal` amount before VAT, `vat_amount` VAT, `total` amount payable, `status` OK or REVIEW, `review_reason` why it needs review, `drive_link` link to the PDF in Drive.

### 5. Create the Gmail label

In Gmail, scroll down the left menu, click the **+** next to **Labels** and create a label called `faturalar`. You can also add a Gmail filter so invoices get that label automatically (for example, subject contains "invoice"). To use a different rule, edit the query in **Gmail Trigger → Search**.

### 6. Test and activate

1. Send yourself an email with a PDF invoice attached. If you don't have one, any e-invoice PDF or a sample invoice template from the web will do.
2. In Gmail, give the email the `faturalar` label and mark it **unread**.
3. In n8n, double-click **Gmail Trigger** → **Fetch Test Event**. Your email should appear on the right.
4. Close the window and click **Test workflow** under the canvas. The nodes will turn green one by one.
5. Check the sheet: a new row should be there. Check the Drive folder: the PDF should be there.
6. Try again with an invoice whose totals don't add up; you should get a Telegram alert.
7. If all is well, flip the **Inactive** switch at the top right to **Active**. From now on it runs by itself every 5 minutes.

If a node turns red, double-click it to read the error message. For common errors see [getting-started guide, step 7](../docs/en/getting-started.md#7-common-problems).

## Customizing

- **Different model:** delete `OpenAI Chat Model` and attach `Anthropic Chat Model`, `Google Gemini Chat Model` or a local `Ollama Chat Model` instead. Nothing else needs to change.
- **New field:** add it to the JSON schema in `Extract Invoice Fields` (e.g. `due_date`). Then add it to the `Normalize & Validate` output and to the sheet's header row.
- **Slack or email instead of Telegram:** swap `Telegram Alert` for a Slack or Gmail node.
- **Tolerance:** the totals check allows a 0.05 difference. Change the `> 0.05` in `Normalize & Validate`.

## Limitations

- **Scanned (image) PDFs:** `Extract PDF Text` only reads PDFs that have a text layer. For scans, add an OCR step or use a vision-capable model.
- **e-Invoice XML / UBL:** this flow is built for PDFs. For structured XML e-invoices, it's more accurate to read the fields directly with `Extract from File → XML`, no AI needed.
- **Sensitive data:** invoice text is sent to the model provider you choose. If your policy doesn't allow that, use a local model such as Ollama.
- AI output can be wrong. A human should check `REVIEW` rows before they're booked.

## License

MIT
