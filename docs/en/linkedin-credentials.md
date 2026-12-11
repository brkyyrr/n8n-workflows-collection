# LinkedIn Credentials (to post as yourself)

[🇹🇷 Türkçe](../tr/linkedin-baglantisi.md) · 🇬🇧 English

For n8n to post on LinkedIn on your behalf, we'll create a small "developer app" on LinkedIn and connect it to n8n. Time: about 20 minutes. Free.

---

## What are we doing? (The big picture)

1. Create an app on LinkedIn's developer site. Think of it as n8n's identity on LinkedIn.
2. Add two products to the app: one for signing in, one for posting.
3. Get the app's username and password (Client ID and Client Secret).
4. Paste them into n8n, **switch off two settings** and connect.

---

## 1. Create the app

1. Go to [linkedin.com/developers/apps](https://www.linkedin.com/developers/apps), sign in with your LinkedIn account and click **Create app**.
2. Fill in the form:
   - **App name:** `n8n posting` (or any name)
   - **LinkedIn Page:** LinkedIn requires every app to be linked to a page. If you have a company or brand page, pick it. If not, the **Create a new LinkedIn Page** link under the box lets you make a simple one in a few minutes. Your posts will come from **your personal profile**, not from this page.
   - **App logo:** upload any square image.
3. Accept the terms and click **Create app**.

> If LinkedIn asks for the app to be verified by the page (**Settings → Verify**), open the link it gives you as the page's admin and approve it.

## 2. Add the products

1. Go to the app's **Products** tab.
2. Click **Request access** next to these two products and accept the terms:
   - **Share on LinkedIn**: for posting
   - **Sign In with LinkedIn using OpenID Connect**: so n8n can tell who you are
3. Both switch to **Added** within seconds.

## 3. Get the Client ID and Client Secret

1. Switch to n8n first: double-click one of the LinkedIn nodes (`Post Text Only`) → **Credential to connect with** → **Create new credential** → **LinkedIn OAuth2 API**.
2. The window shows an **OAuth Redirect URL**. Copy it with the button next to it.
3. Back on LinkedIn, go to the app's **Auth** tab.
4. Under **Authorized redirect URLs for your app**, click the pencil icon, then **Add redirect URL**, paste the address and click **Update**.
5. Copy the **Client ID** and the **Primary Client Secret** at the top of the same page (click the eye icon to reveal the secret).

> The Client Secret is a password. Don't share it, keep it out of screenshots and never put it on GitHub.

## 4. Connect in n8n

1. Go back to the credential window in n8n. Paste into **Client ID** and **Client Secret**.
2. Switch **Organization Support** **off**. If it stays on, LinkedIn asks for company-page permission and the connection fails.
3. Switch **Legacy** **off**. If it stays on, LinkedIn asks for old permissions it no longer offers and the connection fails.
4. Click **Connect my account**. In the LinkedIn window, sign in and click **Allow**.
5. When you see a green **Account connected**, click **Save**.
6. In both LinkedIn nodes (`Post with Image`, `Post Text Only`), pick this credential, make sure **Post As** is **Person**, and choose your own name from the **Person** list.

---

## Renewing every 60 days

LinkedIn gives personal apps like this a token that **lasts 60 days** and doesn't renew it automatically. After 60 days, posts fail with `401 Unauthorized`.

Renewing takes a minute:
1. In n8n, go to **Overview → Credentials** in the left menu and open the LinkedIn credential.
2. Click **Reconnect** (or **Connect my account**), click **Allow** on LinkedIn, then **Save**.

> I'd suggest putting a reminder in your calendar for 55 days from the day you connect: "Renew LinkedIn connection".

---

## Troubleshooting

| Error | Fix |
|---|---|
| `unauthorized_scope_error` mentioning `w_organization_social` | **Organization Support** is still on. Switch it off and connect again. |
| `unauthorized_scope_error` mentioning `r_liteprofile` or `r_emailaddress` | **Legacy** is still on. Switch it off and connect again. |
| `The redirect_uri does not match` | The address you added on LinkedIn in step 3 must match n8n's **OAuth Redirect URL** exactly. |
| The **Person** list is empty | The credential isn't connected, or the **Sign In with LinkedIn using OpenID Connect** product wasn't added (step 2). |
| `401 Unauthorized` | The token expired. Follow "Renewing every 60 days" above. |

[← Back to the getting-started guide](getting-started.md)
