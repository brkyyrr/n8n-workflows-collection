# Getting Started with n8n from Zero

[🇹🇷 Türkçe](../tr/baslangic.md) · 🇬🇧 English

I wrote this guide for someone who has never opened n8n. By the end you'll have n8n running and be able to import and run any workflow from this repo. Time: about 20 minutes.

---

## 1. What is n8n?

n8n is an **automation tool** that connects apps and does repetitive work for you. Instead of writing code, you place boxes (nodes) on a canvas and draw arrows between them.

An example: "When an invoice arrives in Gmail, write its total into Google Sheets." Normally you'd do that by hand every time. In n8n you set it up once, and from then on it does it for every invoice.

Two things set n8n apart from tools like Zapier or Make:
- **You can run it for free on your own computer or server.** Your data stays with you.
- **AI nodes are built in.** OpenAI, Claude, Gemini or models running on your own machine (Ollama) plug straight into a workflow.

---

## 2. Key ideas (a 5-word glossary)

| Term | What it means | Everyday analogy |
|---|---|---|
| **Workflow** | A whole automation from start to finish | A recipe |
| **Node** | One step in the workflow: "read the email", "write to the sheet" | One step in the recipe: "chop the onion" |
| **Trigger** | The first node, which starts the workflow: "when a new email arrives", "every morning at 9:00" | "Start cooking when the guests arrive" |
| **Credential** | The permission or key you give n8n so it can act in Gmail, OpenAI, etc. on your behalf | Leaving your house key with a neighbour |
| **Item** | One piece of data flowing between nodes: an email, a row, an invoice | A single parcel on a conveyor belt |

You'll also see **expressions**: text in curly braces like `{{ $json.total }}` inside node settings means "put the value from the previous step here".

---

## 3. Install n8n

There are three ways. **If it's your first time, option A is the easiest.**

### A) n8n Cloud: nothing to install, runs in the browser

1. Go to [n8n.io](https://n8n.io), click **Get started** and sign up.
2. It's free during the trial, then a paid subscription.
3. Google connections are much easier here: usually a single "Sign in with Google" click.

### B) On your own computer, with Node.js

You need [Node.js](https://nodejs.org) (the LTS version) installed. Then type this in a terminal (PowerShell on Windows):

```bash
npx n8n
```

The first run downloads for a few minutes. When you see `Editor is now accessible via: http://localhost:5678`, open **http://localhost:5678** in your browser and create a user.

> Closing the terminal window also stops n8n. Run the same command to start it again; your workflows are kept.

### C) With Docker (if you want to put it on a server)

If you have [Docker Desktop](https://www.docker.com/products/docker-desktop/):

```bash
docker volume create n8n_data
docker run -it --rm --name n8n -p 5678:5678 -v n8n_data:/home/node/.n8n docker.n8n.io/n8nio/n8n
```

Then open **http://localhost:5678**.

---

## 4. Import a workflow from this repo

1. Open the folder of the workflow you want (for example `01-akilli-fatura-ayristirici`).
2. Click `workflow.json` and save it with the **Download raw file** icon at the top right.
3. In n8n, go to **Overview** in the left menu and click **Create Workflow** at the top right.
4. On the empty canvas, open the **⋯** menu at the top right, choose **Import from File...** and pick the file you downloaded.

> Shortcut: copying the contents of `workflow.json` and pressing **Ctrl+V** on an empty canvas works too.

The nodes will appear on the canvas. It's normal for some of them to show a **red warning**: for safety, the files in this repo contain no passwords or keys. You'll connect those in the next step.

---

## 5. Connect credentials

Double-click a node with a red warning. At the top there's a **Credential to connect with** box:

1. Click it and choose **Create new credential**.
2. n8n tells you what it needs: an API key, a token, or a "Sign in with Google" button.
3. Enter it and click **Save**. If you see a green "Connection tested successfully", you're done.

Once you've created a credential, other nodes that use the same service can simply pick it from the list.

For the services used most often:
- **Gmail, Google Drive, Google Sheets:** [Google credentials guide](google-credentials.md)
- **OpenAI:** at [platform.openai.com/api-keys](https://platform.openai.com/api-keys) click **Create new secret key**. ⚠️ A ChatGPT Plus subscription does not include the API. You also need to add a few dollars of credit on the [Billing](https://platform.openai.com/settings/organization/billing) page.
- **Telegram:** talk to **@BotFather** in Telegram, send `/newbot` and give your bot a name. Paste the long code it gives you (the token) into n8n.

---

## 6. Run and test

- The **Test workflow** button under the canvas runs the workflow once.
- Nodes that ran turn **green**; nodes that failed turn **red**.
- Double-click any node to see the data coming in on the left (**INPUT**) and going out on the right (**OUTPUT**). This is the first place to look when something goes wrong.
- When everything works, flip the **Inactive** switch at the top right to **Active**. Now the workflow runs even when you're not watching.

> If you run n8n on your own computer (option B or C), workflows only run while the computer is on and n8n is running. For 24/7 you need n8n Cloud or a server.

---

## 7. Common problems

| Symptom | Cause and fix |
|---|---|
| "Credentials not set" on a node | You haven't picked a credential for it yet. Go back to step 5. |
| "Unknown node type" | Your n8n is out of date. Update it (`npx n8n@latest`, or pull the Docker image again). |
| OpenAI: "You exceeded your current quota" | Your API account has no credit. Add some on the Billing page. |
| Google: "Access blocked" / "redirect_uri_mismatch" | [Google credentials guide](google-credentials.md), steps 4 and 5. |
| Google connection breaks after a week | Your Google app is in "Testing" mode. See "The 7-day problem" in that guide. |
| The workflow never triggers | It isn't **Active**, or the trigger condition (label, search) doesn't match. |

If you get stuck, open an **Issue** in this repo and I'll help as best I can: describe what you tried and add a screenshot of the error (with passwords and keys blacked out).

---

**Next step:** [Back to the workflow list](../../README.md) to pick your first workflow.
