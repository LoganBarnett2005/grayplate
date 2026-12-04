# Grayplate

A small static web app that helps you write structured prompts for Higgsfield-style image and video work. It runs in the browser. There is no server and no account.

This is an original rebuild of the *kinds* of tools in Youri van Hofwegen’s public Higgsfield Bonus Package demos (prompt generator, character sheet maker, shot planner, failure diagnosis, and a prompt library). It does not include his private Prompt Vault, his hidden tool templates, or any leaked files. The starter library is original writing. His published prompts were used only as a style reference while researching, and they are not copied into this app.

Research notes live one folder up, in `../research.md`.

## What’s in here

- **Prompt Generator** — Plain idea, plus model, style, aspect ratio, duration, optional reference tags and dialogue. Out comes a paste-ready image or video prompt with a style line, shot list or single moment, quoted dialogue, audio, anchor, and negatives.
- **Sheet Maker** — Character (three views), prop (three views), or location (two views). Optional headless front panel for characters, so the face is locked in the close-up. Reminds you to save the result as a Higgsfield Element and tag it later.
- **AI Filmmaker** — Idea to a shot plan with a separate prompt per shot, staging notes, and a “draft cheap first” reminder.
- **Generation Doctor** — You describe what you asked for and what you got. It lists likely causes (identity drift, missing props, plastic skin, unwanted text, baked lighting, credit habits, and similar) and a rewrite.
- **Prompt Library** — Eighteen original starter prompts, searchable and filterable. Anything you generate can be saved here in this browser (localStorage).

Template mode works with no internet API. In Settings you can optionally add an OpenAI-compatible base URL, model, and API key. Each tool then shows **Enhance with API**, which sends the draft to that API from the browser. The key is stored only if you check “Remember key.” Some API hosts block browser calls with CORS; if Enhance fails, paste the template into Claude or ChatGPT instead.

## How to run it

Any of these:

```bash
# From this folder
python3 -m http.server 8765
```

Then open http://localhost:8765 in a browser.

Or open `index.html` directly from disk. Copy and local save still work. A few browsers restrict clipboard access on `file://` pages; if Copy fails, select the prompt and copy it yourself.

There is nothing to install and nothing to build.

## How to use it with Higgsfield

1. Build the prompt here.
2. Paste it into the matching Higgsfield tool (image for sheets, video for shot prompts).
3. Attach or tag character, prop, and location plates in the order the prompt names.
4. Check the credit cost on Higgsfield’s submit screen. Draft at a cheaper setting, then rerender keepers.

Grayplate does not call Higgsfield for you. Official Higgsfield MCP and an official prompt generator already exist on Higgsfield’s site if you want generation inside Claude or the platform itself.

## Files

- `index.html` — shell and forms
- `styles.css` — layout
- `templates.js` — offline prompt builders
- `library.js` — original starter prompts
- `app.js` — navigation, copy/save, optional API

## Not for GitHub yet

Do not push this until the owner asks. When you do, start a new repo and add a proper license if you want others to use it.

## Research notes

Public-source research used to design these tools is in `docs/research.md`. It is reference material only; the starter prompt library in this app is original.
