# 03 · LinkedIn Post Scheduler

[🇹🇷 Türkçe](README.md) · 🇬🇧 English

I built this workflow for people who want to plan their LinkedIn posts ahead and still have the final say. You write your posts into a Google Sheet with a date and time. When it's time, the workflow shows you the post in Telegram. If you tap **✅ Post**, it publishes on LinkedIn as you and writes the post link back to the sheet.

![Workflow preview](preview.png)

## What it does

| Before | After |
|---|---|
| Remembering the posting time, opening LinkedIn and pasting the text right then | Writing the week's posts into a sheet on Sunday evening |
| Keeping track of what was posted when | The sheet updates itself: status, link, time |
| No last-minute check on a scheduled post | Every post reaches your phone before it goes out |

> **Why did I add an approval step?** The post goes out under your name. A news story, a crisis, or simply changing your mind can make a scheduled post wrong on the day. I wanted you to always have the final say.

**Ready-made sample:** In [`ornek-paylasimlar.csv`](ornek-paylasimlar.csv) in this folder I've put three posts, with images, introducing workflows 01, 02 and 03 from this repo. Import it into a sheet and try it right away.

## Before you start

> **New to n8n?** I'd suggest reading the [Getting Started from Zero guide](../docs/en/getting-started.md) first. It takes about 20 minutes; then come back here.

What you need:

| What | Why | Cost |
|---|---|---|
| A running n8n | **Must be reachable from the internet for the approval buttons** (see the "Important" box below) | n8n Cloud is paid, self-hosting is free |
| A Google account | The post sheet | Free |
| A LinkedIn account and a LinkedIn developer app | To post on your behalf | Free |
| Telegram | For approval messages | Free |

Setup time: about 45 minutes the first time. The LinkedIn connection is the longest part.

> ⚠️ **Important: approval buttons and localhost**
> The "✅ Post" button in Telegram opens a link to your n8n's internet address. If n8n only runs on your own computer (`localhost`), that link won't open from your phone. Use n8n Cloud or a server, or tap the button in Telegram Desktop on the same computer.

> ⚠️ **The LinkedIn connection must be renewed every 60 days.** LinkedIn gives personal apps a token that lasts 60 days and doesn't renew it automatically. I'd suggest putting a reminder in your calendar for 55 days from the day you connect: "Renew LinkedIn connection". I explain how to renew in the [LinkedIn guide](../docs/en/linkedin-credentials.md#renewing-every-60-days).

## In plain words: what the workflow does, step by step

1. **Wakes up every 15 minutes** and looks at rows with status `bekliyor` (waiting) in the `Paylasimlar` tab.
2. **Picks the one that's due.** From the rows whose `publish_at` time has passed, it takes the oldest. If nothing is due yet, it quietly stops.
3. **Marks the row `onay bekliyor` (awaiting approval).** The same post won't be asked again until you answer.
4. **Asks you in Telegram.** It shows the text, the planned time, the character count and whether there's an image: **✅ Post** / **❌ Skip**.
5. **If you tap Post:**
   - If the row has an image link, it downloads the image and posts with it.
   - Otherwise it posts the text only.
6. **Records and tells you.** It sets the row to `paylaşıldı` (posted), writes the post link and time, and sends you the link in Telegram.
7. **If you tap Skip,** it sets the row to `reddedildi` (skipped).
8. **If LinkedIn returns an error** (text too long, connection expired), it sends you the error in Telegram and sets the row to `hata` (error).

> The status words are Turkish because the workflow uses them as-is: `bekliyor` = waiting, `onay bekliyor` = awaiting approval, `paylaşıldı` = posted, `reddedildi` = skipped, `hata` = error.

## Technical flow

```
Every 15 min ─► Get waiting posts ─► Pick due post ─► Mark awaiting approval ─► Telegram approval ─► Approved?
   yes ─► Has image? ─┬─ yes ─► Download image ─► Post with image ─┬─ success ─► Mark posted ─► Alert
                      └─ no ──► Post text only ────────────────────┤
                                                                    └─ error ───► Failed alert ─► Mark failed
   no ──► Mark skipped
```

| Node | Type | Role |
|---|---|---|
| Every 15 Minutes | `scheduleTrigger` | Starts the workflow every 15 minutes |
| Get Waiting Posts | `googleSheets` (read) | Reads rows where `status = bekliyor` |
| Pick Due Post | `code` | Reads dates (`2026-12-15 09:00` or `15.12.2026 09:00`), picks the oldest due post, counts characters |
| Mark Awaiting Approval | `googleSheets` (update) | Sets the row to `onay bekliyor` |
| Ask for Approval | `telegram` (send and wait) | Sends the message with buttons and waits for your answer |
| Approved? / Has Image? | `if` | Picks the path based on your answer and whether there's an image |
| Download Image | `httpRequest` | Downloads the image from its link |
| Post with Image / Post Text Only | `linkedIn` | Posts publicly as you. On error, continues from the second output. |
| Mark Posted → Posted Alert | `googleSheets`, `telegram` | Writes the link and time, and tells you |
| Post Failed Alert → Mark Failed | `telegram`, `googleSheets` | Reports the error and sets the row to `hata` |
| Mark Skipped | `googleSheets` | Sets the row to `reddedildi` if you tap Skip |

I set the workflow's time zone to **Europe/Istanbul**. If you live elsewhere: in the workflow, **⋯ → Settings → Timezone**.

## Setup

### 1. Import

Download `workflow.json`. In n8n click **Create Workflow**, then choose **Import from File...** from the **⋯** menu at the top right. Full walkthrough: [getting-started guide, step 4](../docs/en/getting-started.md#4-import-a-workflow-from-this-repo).

### 2. Prepare the post sheet

**Easy way: import the sample sheet**
1. Open [`ornek-paylasimlar.csv`](ornek-paylasimlar.csv) in this folder and download it with the **Download raw file** icon.
2. Open a new sheet with [sheets.new](https://sheets.new).
3. Choose **File → Import → Upload** and pick the CSV file. Set **Import location** to **Replace current sheet** and click **Import data**.
4. Right-click the tab at the bottom → **Rename** → `Paylasimlar`.
5. Change the dates in the `publish_at` column to fit your calendar.

**Or from scratch:**
1. Open a new sheet with [sheets.new](https://sheets.new) and name the tab `Paylasimlar`.
2. Paste this line into cell **A1**:

```
publish_at	text	image_url	status	post_url	posted_at	note
```

3. Write your posts. **You fill the first four columns:**

| Column | What to write | Example |
|---|---|---|
| `publish_at` | Date and time to post | `2026-12-15 09:00` |
| `text` | The post text, at most 3000 characters. Use **Ctrl+Enter** for a new line inside a cell. | |
| `image_url` | Optional. A **direct** link to the image (ends in `.png` / `.jpg` and opens only the image in a browser) | `https://raw.githubusercontent.com/.../kapak.png` |
| `status` | `bekliyor` | `bekliyor` |

> **Date tip:** Google Sheets sometimes converts dates to its own format (like `12/15/2026 9:00:00`). The workflow understands those too. To be safe, select the `publish_at` column → **Format → Number → Plain text** before typing dates.

> **Image tip:** Google Drive links aren't direct image links and won't work. For a direct link to an image on GitHub, click the image, then the **Raw** button, and copy the address.

4. Copy the part of the address between `/d/` and `/edit`. Paste it in place of `YOUR_SHEET_ID` in all **five** Sheets nodes (`Get Waiting Posts`, `Mark Awaiting Approval`, `Mark Skipped`, `Mark Posted`, `Mark Failed`).

### 3. Connect credentials

| Node(s) | Credential type | How to get it |
|---|---|---|
| 5 Sheets nodes | **Google Sheets OAuth2 API** | [Google credentials guide](../docs/en/google-credentials.md) |
| 3 Telegram nodes | **Telegram API** | @BotFather → `/newbot` → token ([details](../01-akilli-fatura-ayristirici/README.en.md#3-replace-the-placeholders)) |
| Post with Image, Post Text Only | **LinkedIn OAuth2 API** | [LinkedIn credentials guide](../docs/en/linkedin-credentials.md), step by step |

### 4. Remaining settings

| Where | What to do |
|---|---|
| 3 Telegram nodes → **Chat ID** | Put your chat ID in place of `YOUR_TELEGRAM_CHAT_ID` ([how to find it](../01-akilli-fatura-ayristirici/README.en.md#3-replace-the-placeholders)) |
| `Post with Image` and `Post Text Only` → **Person** | Pick **your own name** from the list. If the list is empty, the LinkedIn credential isn't connected. |

### 5. Test

1. Add a test post to the sheet. Set `publish_at` to a time **a few minutes ago** and `status = bekliyor`.
2. Click **Test workflow**. An approval message arrives in Telegram.
3. **On the first try, tap ❌ Skip.** See how the message looks; the row becomes `reddedildi` and nothing is posted on LinkedIn.
4. Set the status back to `bekliyor`, test again and this time tap **✅ Post**. Check the post on your LinkedIn profile.
5. If all is well, make the workflow **Active**. From now on it checks the sheet every 15 minutes.

> LinkedIn won't let you post the same text twice (a "duplicate" error). To retry a test post, add a word to the text.

## Good to know

- **No link in the first comment.** n8n's LinkedIn node can't write comments. Put the link inside the post text (as I did in the sample sheet), or add the comment by hand after the post goes out.
- **No video.** The LinkedIn node can post text, images and article links; it doesn't support video right now.
- **Posting as a company page** isn't part of this workflow. LinkedIn requires extra access (Community Management API) with an approval process.
- **Timing:** since the workflow checks every 15 minutes and then waits for your approval, a post planned for 09:00 goes out between 09:00 and the moment you tap ✅.

## Customizing

- **Post without approval:** connect `Mark Awaiting Approval` straight to `Has Image?` and delete `Ask for Approval` and `Approved?`. I don't recommend it.
- **Check more often:** lower the interval in `Every 15 Minutes` to 5 minutes.
- **Connections only:** set **Additional Fields → Visibility** to `Connections` in the LinkedIn nodes.
- **AI-written text:** writing only a topic in the sheet and having an LLM node write the text is possible (as in 02). I'm thinking of adding it as a separate workflow.

## Troubleshooting

| Symptom | Cause and fix |
|---|---|
| The workflow runs but nothing happens | No `bekliyor` row is due, the date can't be read, or the tab isn't named `Paylasimlar`. |
| The approval button doesn't open | n8n is running on localhost. See the "Important" box. |
| `unauthorized_scope_error` | **Organization Support** or **Legacy** is still on in the LinkedIn credential. [LinkedIn guide, step 4](../docs/en/linkedin-credentials.md#4-connect-in-n8n). |
| `401` / `Unauthorized` after 60 days | The LinkedIn token expired. [Renewing](../docs/en/linkedin-credentials.md#renewing-every-60-days). |
| `Content is a duplicate` | You've posted this exact text before. Change it. |
| Error on posts with an image | `image_url` isn't a direct image link (e.g. a Drive page). Opening it in a browser should show only the image. |
| Text too long warning | LinkedIn accepts at most 3000 characters. Shorten the text. |

## License

[MIT](../LICENSE)
