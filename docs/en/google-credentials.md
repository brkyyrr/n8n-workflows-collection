# Google Credentials (Gmail, Drive, Sheets, YouTube)

[🇹🇷 Türkçe](../tr/google-baglantisi.md) · 🇬🇧 English

For n8n to read your Gmail, put files in Drive and write to Sheets, Google needs to give it permission. This is where beginners get stuck most, so I've written out every click. Time: about 15 minutes. You do this once and reuse it for every Google workflow in this repo.

> **On n8n Cloud** you can skip most of this page. In the credential window, click **Sign in with Google**, choose your account and allow access. Done. The steps below are for people running n8n on their own computer or server.

---

## What are we doing? (The big picture)

We'll tell Google "I have an app called n8n and I want to let it access my account". To do that we'll:

1. Create a free **project** in Google Cloud.
2. **Turn on** Gmail, Drive and Sheets in that project.
3. **Introduce** our app to Google (name, email).
4. Get a **Client ID** and **Client Secret**. Think of them as the app's username and password.
5. Paste them into n8n and click **Sign in with Google**.

No credit card is needed, and this use doesn't cost anything.

---

## 1. Create a project

1. Go to [console.cloud.google.com](https://console.cloud.google.com) and sign in with your Gmail account.
2. Click the project picker at the top left (it says "Select a project" the first time), then **New Project**.
3. Name it `n8n` and click **Create**. After a few seconds, make sure the project is selected.

## 2. Enable the APIs

1. Type **Gmail API** in the search bar at the top, click the result and click **Enable**.
2. Do the same for **Google Drive API** and **Google Sheets API**.

> If a workflow uses another Google service (Calendar, Docs), enable its API here too.

## 3. Introduce your app to Google (OAuth consent screen)

1. Search for **Google Auth Platform** and open it. In the older interface this section is called **OAuth consent screen**.
2. Click **Get started** and fill in:
   - **App name:** `n8n`
   - **User support email:** your email
   - **Audience:** **External**
   - **Contact information:** your email again
3. Accept the terms and click **Create**.
4. Go to **Audience** on the left. Under **Test users**, click **Add users** and add **your own Gmail address**.

> If you skip this step, you'll get "Access blocked" when signing in.

## 4. Get a Client ID and Client Secret

1. Switch to n8n first: double-click a node that uses Gmail → **Create new credential** → **Gmail OAuth2 API**.
2. The window shows an **OAuth Redirect URL**. Copy it with the button next to it. On your own computer it usually looks like:
   `http://localhost:5678/rest/oauth2-credential/callback`
3. Back in Google Cloud, go to **Clients** on the left (in the older interface: **Credentials → Create credentials → OAuth client ID**) and click **Create client**.
4. **Application type:** **Web application**
5. Under **Authorized redirect URIs**, click **Add URI** and paste the address you copied from n8n.
6. Click **Create**. Copy the **Client ID** and **Client secret** that appear.

> The client secret is a password. Don't share it, keep it out of screenshots and never put it on GitHub.

## 5. Connect in n8n

1. Go back to the credential window in n8n. Paste into the **Client ID** and **Client Secret** fields.
2. Click **Sign in with Google** and choose your account.
3. You'll see a "Google hasn't verified this app" warning. That's expected: the app is yours and hasn't been through Google's review. Click **Advanced** → **Go to n8n (unsafe)**.
4. Tick the requested permissions and click **Continue**.
5. When n8n shows a green **Account connected**, click **Save**.

## 6. Repeat for Drive and Sheets

On the Google Drive and Google Sheets nodes, click **Create new credential** and choose **Google Drive OAuth2 API** and **Google Sheets OAuth2 API** respectively. Paste **the same Client ID and Client Secret** and click **Sign in with Google** again. You don't need to create anything new in Google Cloud.

---

## Extra steps for YouTube

For workflows that upload to YouTube (e.g. [02 · Auto Short Video Factory](../../02-otomatik-video-fabrikasi/README.en.md)):

1. In the same Google Cloud project, find **YouTube Data API v3** as in step 2 and click **Enable**.
2. In n8n, on the YouTube node, choose **Create new credential** → **YouTube OAuth2 API**.
3. Paste **the same Client ID and Client Secret** and click **Sign in with Google**.
4. When choosing an account, pick the **YouTube channel** the videos should go to. If you have more than one (for example a brand account), make sure you pick the right one.

> **If videos upload as "private":** Google automatically makes videos private when they're uploaded from API projects that haven't been audited. You can make them public in YouTube Studio. For a permanent fix, fill in Google's [YouTube API audit form](https://support.google.com/youtube/contact/yt_api_form); it's free but can take a while.

---

## "The 7-day problem"

While your app is in **Testing** status in Google, the permission you granted **expires after 7 days**. The workflow runs for a week, then the Google nodes start failing.

Two fixes:
- **Quick:** open the credential in n8n and click **Sign in with Google** again. It works for another week.
- **Permanent:** Google Cloud → **Google Auth Platform → Audience** → **Publish app**. The app becomes "In production" and permissions no longer expire. Google doesn't need to verify the app; you'll still see the "unverified" warning when signing in, which is fine for an app only you use.

---

## Troubleshooting

| Error | Fix |
|---|---|
| `redirect_uri_mismatch` | The address you pasted into Google in step 4 must match n8n's **OAuth Redirect URL** exactly, including `http`/`https`, the port and the path at the end. |
| `Access blocked: n8n has not completed the Google verification process` | You didn't add your own email to **Test users** at the end of step 3. |
| `... API has not been used in project ... or it is disabled` | You didn't enable that service's API in step 2. Click the link in the error message and click **Enable**. |
| `invalid_grant` after a week | "The 7-day problem" above. |

[← Back to the getting-started guide](getting-started.md)
