# Setup

Grayplate is a Node program. You do not install packages and you do not build a bundle.

## 1. Start it

Install Node.js 18 or newer from https://nodejs.org if `node -v` fails. Then, in this folder:

```bash
npm start
```

Open http://127.0.0.1:8787

`npm start` serves the app, the bot API, and the MCP HTTP endpoint on port 8787. Set `PORT` to use another port. It listens on `127.0.0.1` only. Set `HOST=0.0.0.0` only if the ad bots run on another machine, and keep the bot token private.

## 2. Use the five tools as one workflow

1. Open **Project**. The first project is named Shared brand.
2. Open **Sheet Maker**. Describe a person, product, place, or brand mark. Build the prompt, then **Save plate to project**.
3. Open **Prompt Generator**. Check the plates you want. Their tags are attached in a stable order (characters, brand, props, places) and a consistency lock is written into the prompt. Pick an ad format if this is a Meta or UGC ad.
4. Open **AI Filmmaker** and check the same plates. Each shot prompt repeats them.
5. If a render fails, paste what you asked and what you got into **Generation Doctor**.
6. Save any prompt into the **Prompt Library** and mark favorites. Search covers the 66 original starters and your saves.

**Export this project** downloads JSON. **Import** can merge or replace. The file has no API key and no bot token.

## 3. Template mode and optional AI rewrite

Every tool works with no key. The buttons say **Build prompt**, **Plan the film**, and **Diagnose**.

To rewrite a draft with your own model:

1. Open **Settings**.
2. Set an OpenAI-compatible base URL (the default is `https://api.openai.com/v1`) and a model name such as `gpt-4o-mini`.
3. Paste your key. Check **Remember key** only if you want this browser to keep it.
4. Build a template first, then click **Enhance with API**.

The browser sends the key to this app’s `/api/chat` proxy. The proxy forwards it to the host you named and does not write it to disk. If Enhance fails, the template text stays. Do not put the key in a prompt, an export, or git.

## 4. The bot token

The first `npm start` writes a random token to `data/token` and prints it. That folder is gitignored. You can set `GRAYPLATE_TOKEN` instead. The same value is what Ad Scripter, Meta Ad Desk, and Ad Editor send. See [INTEGRATION.md](INTEGRATION.md).

On this machine the page asks `GET /api/session` and then uses the shared library, so plates you save in the browser are the plates the bots see. If you open the HTML file directly, the page keeps the project in localStorage only and tells you to run `npm start`.

## 5. Tests

```bash
npm test
```

The tests cover the prompt builders, the 66-prompt library, the playbook, plate locking, ad presets, the chat proxy (including that a key is scrubbed from errors), the authenticated HTTP API, and stdio MCP.
