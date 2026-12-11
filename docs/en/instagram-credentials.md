# Instagram Credentials (for posting Reels)

[🇹🇷 Türkçe](../tr/instagram-baglantisi.md) · 🇬🇧 English

For n8n to post Reels to Instagram on your behalf, we'll get an **access token** from Meta (Facebook's company). It may look like a lot of steps, but none of them is hard, I promise. Time: about 30 minutes. You do it once; done right, the token never expires.

---

## What are we doing? (The big picture)

Instagram only allows automated posting for **professional accounts** that are **linked to a Facebook Page**. So we'll:

1. Switch your Instagram account to a professional account (free, 1 minute).
2. Create a Facebook Page and link Instagram to it.
3. Create a small "app" on Meta's developer site. Think of it as n8n's identity.
4. Get a token for that app with posting permission, and make it never expire.
5. Find your Instagram account's ID number.
6. Paste the token into n8n.

You don't need Meta to review your app: as long as you use it on your own account, for yourself, "development mode" is enough.

---

## 1. Switch Instagram to a professional account

1. In the Instagram app, go to your profile → the **☰** menu at the top right → **Settings and privacy**.
2. **Account type and tools** → **Switch to professional account**.
3. Choose **Creator** or **Business** (either works), pick a category and finish.

> A professional account is free. Your followers see no difference; you get extra tools such as insights.

## 2. Create a Facebook Page and link Instagram

1. Create a Page at [facebook.com/pages/create](https://www.facebook.com/pages/create) (it can share your Instagram account's name). If you already have a Page, use it.
2. In the Page's **Settings**, go to **Linked accounts** → **Instagram** → **Connect account** and sign in to Instagram.

> Another way: in the Instagram app, **Edit profile** → **Page** → **Connect**.

## 3. Create a Meta developer app

1. Go to [developers.facebook.com](https://developers.facebook.com) and sign in with Facebook. If it's your first time, click **Get Started** and confirm your developer account.
2. At the top right: **My Apps** → **Create App**.
3. Name the app (e.g. `n8n posting`) and enter your email.
4. When asked for a use case, choose **Other**, pick **Business** as the app type and click **Create app**.

## 4. Get a token with posting permission

### 4a. Short-lived token

1. Open the [Graph API Explorer](https://developers.facebook.com/tools/explorer/).
2. In the **Meta App** box on the right, choose the app you just created.
3. In the **User or Page** box, choose **Get User Access Token**.
4. Under **Permissions**, add these one by one:
   - `pages_show_list`
   - `pages_read_engagement`
   - `instagram_basic`
   - `instagram_content_publish`
   - `business_management`
5. Click **Generate Access Token**. In the window that opens, select your Page and Instagram account and approve the permissions.
6. A long code appears in the **Access Token** box at the top. It's short-lived: it stops working after a few hours. Copy it for now.

### 4b. Turn it into a 60-day token

1. Open the [Access Token Debugger](https://developers.facebook.com/tools/debug/accesstoken/), paste the token and click **Debug**.
2. Click **Extend Access Token** at the bottom and confirm your Facebook password.
3. A new, longer token appears. This is your **60-day user token**. Copy it.

### 4c. Get the never-expiring Page token

1. Go back to the Graph API Explorer. Paste the 60-day token into the **Access Token** box.
2. Type `me/accounts` in the address box in the middle and click **Submit**.
3. Find your Page in the list. The `"access_token": "..."` value under it is your **Page token**. Copy what's inside the quotes.
4. Check: paste this token into the Access Token Debugger. The **Expires** line should say **Never**.

> This token is like a password. Don't share it, keep it out of screenshots and never put it on GitHub.

## 5. Find your Instagram account ID

1. In the `me/accounts` result, also copy your Page's `"id"` value (digits only).
2. Type this into the address box (replace the digits with your Page ID) and click **Submit**:
   `123456789012345?fields=instagram_business_account`
3. The number in `"instagram_business_account": { "id": "1784..." }` is your **Instagram account ID**.
4. Paste it in place of `YOUR_IG_USER_ID` in the workflow.

> If `instagram_business_account` doesn't appear, your Instagram account isn't linked to the Page or is still a personal account. Go back to steps 1 and 2.

## 6. Connect in n8n

1. In n8n, open one of the Instagram nodes (e.g. `Create Instagram Reel`).
2. **Credential to connect with** → **Create new credential** → **Facebook Graph API**.
3. Paste the **Page token** from 4c into **Access Token** and click **Save**.
4. In the other three Instagram nodes (`Check Reel Status`, `Publish Reel`, `Get Reel Link`), pick the same credential from the list.

---

## Troubleshooting

| Error | Fix |
|---|---|
| `(#10) Application does not have permission` | The token lacks `instagram_content_publish`. Add the permissions from 4a, generate the token again, and repeat 4b and 4c. |
| `Error validating access token` / `Session has expired` (code 190) | The token expired. You probably skipped 4c and used the short-lived or 60-day token. Get the Page token from 4c. |
| `(#100) ... does not exist` | You put the Page ID in place of `YOUR_IG_USER_ID`. Use the Instagram ID from step 5. |
| Reel status `ERROR` | Instagram couldn't process the video, usually because of its format or length. Reels must be longer than 3 seconds, MP4 and vertical. Videos from this workflow meet those rules; if you changed the Creatomate settings, revert them. |
| Reel status `EXPIRED` | The prepared Reel wasn't published within 24 hours. Run the workflow again. |

[← Back to the getting-started guide](getting-started.md)
