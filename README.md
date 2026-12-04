# Grayplate

Grayplate writes structured prompts for Higgsfield and Seedance, and it is the shared pre-generation layer for ad bots. The same core builds prompts for the browser app, the HTTP API, and the MCP server.

Template mode needs no API key. Characters, props, locations, and brand marks saved in a project carry into the prompt generator and the shot planner, and the three ad bots read that same library.

The starter prompts and the playbook are original. Public tutorials were used as a method reference. Their prompt text is not copied into this app.

## Run it

You need Node.js 18 or newer. There is no install step.

```bash
npm start
```

Open http://127.0.0.1:8787

The terminal prints a bot token. Leave that token out of git. Details are in [docs/SETUP.md](docs/SETUP.md).

```bash
npm test
```

## What you can do

1. **Sheet Maker** — build a character, prop, location, or brand plate and save it on the project.
2. **Prompt Generator** — check those plates. The prompt names them in order and locks identity. Ad formats cover UGC selfie, Meta feed (4:5), Reels/Stories (9:16), and square.
3. **AI Filmmaker** — a shot plan where every shot keeps the same plates, plus chaining and draft-first notes.
4. **Generation Doctor** — describe a failed render and get a cause and a rewrite.
5. **Prompt Library** — 66 original prompts. Search, save, and favorite.
6. **Guides** — the playbook in [docs/playbook.md](docs/playbook.md).

Export and import move projects, plates, and saved prompts. Exports do not include API keys or the bot token.

## Bots

Ad Scripter, Meta Ad Desk, and Ad Editor should call Grayplate before Higgsfield or Seedance. Wiring for another repo is in [docs/INTEGRATION.md](docs/INTEGRATION.md).

- HTTP API: `http://127.0.0.1:8787/api/v1`
- MCP over HTTP: `POST http://127.0.0.1:8787/mcp`
- MCP over stdio: `npm run start:mcp`

## Deploy

Documented, not set up from this repo: [docs/DEPLOY.md](docs/DEPLOY.md).

## Files

- `lib/` — shared prompt core, workspace, HTTP routes, MCP handler
- `public/` — the browser app
- `server.js` — one command that serves the app, the API, and MCP HTTP
- `mcp/stdio.js` — local MCP for agents on this machine
- `docs/playbook.md` — the guide the bots and the Guides tab read
- `docs/research.md` — earlier public-source notes
- `docs/research/transcript-notes.md` — short paraphrases of 17 public videos
