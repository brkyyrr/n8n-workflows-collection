# 02 · Auto Short Video Factory

[🇹🇷 Türkçe](README.md) · 🇬🇧 English

A lot of people want to post short videos regularly but don't have the time, so I built this workflow for exactly that. You write video ideas into a Google Sheet. Every morning the workflow takes the next one: AI writes a 15-second script, a matching background clip is found, a vertical (9:16) video is rendered, and Telegram **asks you**. If you tap "Publish", the video goes up on **YouTube Shorts** and **Instagram Reels**, and the links are written back to the sheet.

![Workflow preview](preview.png)

## What it does

| Before | After |
|---|---|
| Thinking up a script, editing, writing a title and hashtags for every video | Typing one line into a sheet |
| Uploading the video to YouTube and Instagram separately | Tapping one button in Telegram |
| Keeping track of what was published where | The sheet updates itself: status, links, date |

> **Why did I add an approval step?** AI sometimes writes an odd sentence or picks an unrelated background. Since it posts on your account, under your name, I wanted you to have the final say. You can remove the step later if you want (see Customizing).

## Before you start

> **New to n8n?** I'd suggest reading the [Getting Started from Zero guide](../docs/en/getting-started.md) first. It takes about 20 minutes; then come back here.

This workflow connects to more services than 01. Setup can take **1–2 hours** the first time; the Instagram connection is the longest part. Take your time: every step is spelled out below.

What you need:

| What | Why | Cost |
|---|---|---|
| A running n8n | To run the workflow. **The approval buttons need your n8n to be reachable from the internet** (see the "Important" box below). | n8n Cloud is paid, self-hosting is free |
| A Google account | The idea sheet (Sheets) and your YouTube channel | Free |
| An OpenAI API account | To write the script | Pay as you go; very little per video |
| A [Pexels](https://www.pexels.com/api/) API key | Free background clips | Free |
| A [Creatomate](https://creatomate.com) account | To render (edit) the video | Paid service; see their site for current pricing and trial terms |
| An Instagram **professional** account + a linked Facebook Page | To post Reels | Free |
| Telegram | For approval messages | Free |

> ⚠️ **Important: approval buttons and localhost**
> The "✅ Publish" button in Telegram opens a link to your n8n's internet address. If you run n8n on your own computer (`localhost`), that link **won't open from your phone**. Two fixes:
> - use n8n Cloud or a server reachable from the internet (recommended), or
> - open Telegram on the same computer (Telegram Desktop) and tap the button there.

## In plain words: what the workflow does, step by step

1. **Wakes up every morning at 10:00** and looks at the `Fikirler` tab: it takes the first row whose status is `bekliyor` (waiting).
2. **Marks that row `hazırlanıyor` (in progress).** That way, while it waits for your approval, the same idea isn't picked again the next day.
3. **Writes the script.** It gives the topic to the AI and gets back: an attention-grabbing opening line, 3 short scenes, a "follow" line, a title, a caption, hashtags and a search word for the background.
4. **Finds a background.** It searches Pexels for a vertical stock clip with that word (e.g. "coffee morning").
5. **Plans the video.** It works out how many seconds each line stays on screen, based on its length. The whole video ends up 12–20 seconds.
6. **Renders the video.** It sends the plan to Creatomate and asks "done yet?" every 20 seconds. When the video is ready, it gets a download link.
7. **Asks you.** It sends the title, caption and video link to Telegram with two buttons and waits: **✅ Publish** / **❌ Skip**.
8. **If you tap Publish, it does two things at once:**
   - Downloads the video and uploads it to YouTube as a Short.
   - Tells Instagram "prepare this video as a Reel", checks every 30 seconds, publishes it when ready and gets its link.
9. **Records and tells you.** It sets the row to `yayınlandı` (published), writes the YouTube and Instagram links and the date, and sends you "✅ Published" in Telegram.
10. **If you tap Skip,** it sets the row to `reddedildi` (skipped). To try the idea again, just set the status back to `bekliyor`.

> The status words are Turkish because the workflow uses them as-is: `bekliyor` = waiting, `hazırlanıyor` = in progress, `yayınlandı` = published, `reddedildi` = skipped.

## Technical flow

```
Daily 10:00 ─► Get waiting ideas ─► Pick one ─► Mark in progress ─► Write script (+ OpenAI, + format)
   ─► Find background on Pexels ─► Build video plan ─► Send to Creatomate ─► [wait 20 s ─► status?] ─┬─ ready ─► Telegram approval
                                                                                       ├─ failed ─► Error alert
                                                                                       └─ wait ──► (wait again)
Telegram approval ─► Approved? ─┬─ yes ─┬─► Download video ─► Upload to YouTube ─────────────────────────────┐
                                │       └─► Create Reel ─► [wait 30 s ─► status?] ─► Publish ─► Get link ─────┴─► Merge ─► Update sheet ─► "Published" message
                                └─ no ──► Mark skipped
```

| Node | Type | Role |
|---|---|---|
| Every Day at 10:00 | `scheduleTrigger` | Starts the workflow daily at 10:00 |
| Get Waiting Ideas | `googleSheets` (read) | Reads rows where `status = bekliyor` |
| Pick One Idea | `limit` | Passes only the first row: one video a day |
| Mark In Progress | `googleSheets` (update) | Sets the row to `hazırlanıyor` |
| Write Video Script | `chainLlm` | Writes the script |
| OpenAI Chat Model | `lmChatOpenAi` | The model writing it (`gpt-4o-mini`) |
| Script Format | `outputParserStructured` | Makes sure the answer always comes back with the same fields |
| Find Background Video | `httpRequest` → Pexels | Searches for a vertical stock clip |
| Build Video Plan | `code` | Works out scene timing, builds the video recipe Creatomate understands (RenderScript), adds hashtags and the Pexels credit to the caption |
| Render Video | `httpRequest` → Creatomate | Starts rendering |
| Wait for Render / Check Render / Render Status | `wait`, `httpRequest`, `switch` | Checks every 20 seconds until the video is done |
| Render Failed Alert | `telegram` | Tells you if rendering fails |
| Ask for Approval | `telegram` (send and wait) | Sends the message with buttons and waits for your answer |
| Approved? | `if` | Picks the path based on your answer |
| Download Video / Upload to YouTube | `httpRequest`, `youTube` | Downloads the video and uploads it as a Short |
| Create Instagram Reel / Wait / Check / Reel Status | `facebookGraphApi`, `wait`, `switch` | Waits for Instagram to process the video |
| Publish Reel / Get Reel Link | `facebookGraphApi` | Publishes the Reel and gets its link |
| Instagram Error Alert | `telegram` | Tells you if Instagram rejects the video |
| Merge → Mark Published → Published Alert | `merge`, `googleSheets`, `telegram` | Once both platforms are done, updates the sheet and tells you |
| Mark Skipped | `googleSheets` | Sets the row to `reddedildi` if you tap Skip |

## Setup

### 1. Import

Download `workflow.json`. In n8n click **Create Workflow**, then choose **Import from File...** from the **⋯** menu at the top right. Full walkthrough: [getting-started guide, step 4](../docs/en/getting-started.md#4-import-a-workflow-from-this-repo).

Red warnings are normal: the file contains no passwords or keys.

### 2. Prepare the idea sheet

1. Open a new sheet with [sheets.new](https://sheets.new).
2. Right-click the **Sheet1** tab at the bottom → **Rename** → `Fikirler`.
3. Click cell **A1** and paste this line (it's tab-separated, so each header lands in its own column):

```
topic	language	status	video_url	youtube_url	instagram_url	published_at
```

4. Add a few ideas below it. **You only fill the first three columns**; the workflow writes the rest:

| topic | language | status |
|---|---|---|
| 3 tips to focus while working from home | en | bekliyor |
| The best time of day to drink coffee | en | bekliyor |
| Kahve içmek için en doğru saat | tr | bekliyor |

- `topic`: what the video is about. The clearer you write it, the better the script.
- `language`: `tr` or `en`. On-screen text, title and caption will be in this language.
- `status`: type `bekliyor` for new ideas. The workflow moves it to `hazırlanıyor` → `yayınlandı` (or `reddedildi`).

5. Copy the part of the sheet's address between `/d/` and `/edit`. Paste it in place of `YOUR_SHEET_ID` in the **Document** field of all **four** Sheets nodes (`Get Waiting Ideas`, `Mark In Progress`, `Mark Skipped`, `Mark Published`).

> Type `bekliyor` exactly as written; it's the only word the workflow looks for.

### 3. Connect credentials

There are 7 connections. You don't have to do them all at once: connecting 1–5 first and watching a video get rendered, then moving on to YouTube and Instagram, is much less tiring.

| # | Node(s) | Credential type | How to get it |
|---|---|---|---|
| 1 | 4 Sheets nodes | **Google Sheets OAuth2 API** | [Google credentials guide](../docs/en/google-credentials.md) |
| 2 | OpenAI Chat Model | **OpenAI API** | [platform.openai.com/api-keys](https://platform.openai.com/api-keys). The account needs credit. |
| 3 | Find Background Video | **Header Auth** | Below: *Pexels key* |
| 4 | Render Video, Check Render | **Header Auth** (a separate one) | Below: *Creatomate key* |
| 5 | 4 Telegram nodes | **Telegram API** | @BotFather → `/newbot` → token. Details: [01's README, step 3](../01-akilli-fatura-ayristirici/README.en.md#3-replace-the-placeholders) |
| 6 | Upload to YouTube | **YouTube OAuth2 API** | [Google credentials guide, YouTube section](../docs/en/google-credentials.md#extra-steps-for-youtube) |
| 7 | 4 Instagram nodes | **Facebook Graph API** | [Instagram credentials guide](../docs/en/instagram-credentials.md) |

**Pexels key** (free)
1. Go to [pexels.com/api](https://www.pexels.com/api/), sign up and copy your key from **Your API Key**.
2. In n8n open `Find Background Video` → **Credential for Header Auth** → **Create new credential**.
3. **Name:** `Authorization` · **Value:** your key (nothing in front of it). **Save**.

**Creatomate key**
1. Sign up at [creatomate.com](https://creatomate.com). Find and copy your API key on the **Project Settings** page.
2. In n8n open `Render Video` → **Credential for Header Auth** → **Create new credential**.
3. **Name:** `Authorization` · **Value:** `Bearer ` + your key. That is: type `Bearer`, a space, then paste the key. **Save**.
4. In `Check Render`, pick the same credential from the list.

> You'll create two separate Header Auth credentials: one for Pexels, one for Creatomate. Give them names (e.g. "Pexels" and "Creatomate") so they don't get mixed up.

### 4. Replace the remaining placeholders

| Where | What to type |
|---|---|
| 4 Telegram nodes → **Chat ID** | Your chat ID in place of `YOUR_TELEGRAM_CHAT_ID` ([how to find it](../01-akilli-fatura-ayristirici/README.en.md#3-replace-the-placeholders)) |
| `Create Instagram Reel` and `Publish Reel` → **Node** | Your Instagram account ID in place of `YOUR_IG_USER_ID` ([Instagram guide, step 5](../docs/en/instagram-credentials.md#5-find-your-instagram-account-id)) |

### 5. Test step by step

1. Add a test idea to the sheet (`status = bekliyor`).
2. Click **Test workflow** under the canvas. The nodes turn green one by one, and `Wait for Render` may go around a few times. That's normal: the video is rendering.
3. Within a few minutes an approval message arrives in Telegram. **On the first try, tap ❌ Skip.** That way you see the video without posting anywhere: click the link in the message and watch it. If you don't like it, change the topic or the settings under Customizing.
4. Set that row's status back to `bekliyor` in the sheet and test again. This time tap **✅ Publish**.
5. Check the video in YouTube Studio and on Instagram. The sheet should show the links and `yayınlandı`, and Telegram should say "✅ Published".
6. If all is well, flip the switch at the top right to make the workflow **Active**. From now on it prepares a video every morning at 10:00 and asks you.

> If a node turns red, double-click it, read the error and check the **Troubleshooting** table below.

## Good to know

- **YouTube "private" lock:** Google automatically makes videos **private** when they're uploaded from new API projects that haven't been audited. The workflow uploads as `public`, but YouTube may switch it to private. Fix: make it public with one click in YouTube Studio, or request a YouTube API audit from Google (free, but it can take a few weeks).
- **YouTube quota:** the YouTube API has a free daily quota and uploads use a large share of it. One or two videos a day is fine.
- **Instagram limit:** up to 100 posts per 24 hours via the API; plenty for this workflow.
- **Instagram token lifetime:** if you skip the "never-expiring Page token" step in the Instagram guide, the connection drops after 60 days.
- **Creatomate links last 30 days.** The `video_url` in the sheet stops working after a month. The YouTube copy is permanent; you can also add a Drive upload (see Customizing).
- **Pexels credit:** Pexels clips are free. The workflow credits the creator under the video and in the caption, which Pexels asks for.
- **Why no TikTok or LinkedIn?** TikTok's video-posting API requires an app review, and n8n's LinkedIn node doesn't support video posts right now. If you want both, multi-platform posting services (such as Upload-Post, Blotato or Ayrshare) can be connected with an HTTP Request node. They're paid third-party services and I haven't tested them yet.

## Customizing

- **Remove the approval step:** connect `Render Status`'s `ready` output straight to `Download Video` and `Create Instagram Reel`, and delete `Ask for Approval` and `Approved?`. I don't recommend it at first: approve videos for the first few weeks until you trust the quality.
- **Change the time:** edit **Trigger at Hour** in `Every Day at 10:00`. Add a second rule for two videos a day.
- **Video look:** in the `Build Video Plan` code, play with `font_size`, `background_color` (the box behind the text), `fill_color` (used when no background clip is found) and `secondsFor` (scene length).
- **Add music:** add `{ type: 'audio', track: 4, source: 'https://...mp3', duration: total, volume: '30%', audio_fade_out: 2 }` to the `elements` list. Use royalty-free music.
- **Voice-over:** turning the script into speech with OpenAI or ElevenLabs and adding it as `audio` is possible; I plan to share it as a separate workflow.
- **Another model:** swap `OpenAI Chat Model` for an Anthropic, Gemini or Ollama chat model.

## Troubleshooting

| Symptom | Cause and fix |
|---|---|
| The workflow runs but nothing happens | No row has `status = bekliyor`, or the tab isn't named `Fikirler`. |
| 401 from Pexels | In Header Auth, **Name** must be exactly `Authorization` and Value only the key. |
| 401 from Creatomate | Value must be `Bearer YOURKEY`, with one space between "Bearer" and the key. |
| 402 from Creatomate | Your Creatomate account is out of credits. |
| The video has a plain background | Pexels found no suitable vertical clip, so the workflow continued with a solid colour. Change the topic or the `search_keyword` rule. |
| Tapping the approval button opens nothing | n8n is running on localhost. See the "Important" box under Before you start. |
| Instagram `(#10) ... permission` error | The token is missing `instagram_content_publish`. [Instagram guide](../docs/en/instagram-credentials.md), step 3. |
| You got an Instagram Error Alert | Instagram couldn't process the video. Look up the error code in the [Instagram guide](../docs/en/instagram-credentials.md#troubleshooting). |

## License

[MIT](../LICENSE)
