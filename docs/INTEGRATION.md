# Wire Grayplate into the marketing hub

This is the handoff for a coding agent that can edit the marketing-hub repo. Grayplate is a separate repo. The hub already talks to three bots: **Ad Scripter**, **Meta Ad Desk**, and **Ad Editor**. Those bots call Higgsfield and Seedance 2.5. They do not have Grayplate yet.

After this hookup, every bot calls Grayplate **before** Higgsfield or Seedance. Grayplate does not call Higgsfield. It returns the prompt, the reference order, and the draft settings. The bot then calls Higgsfield or Seedance with that text unchanged.

The three bots share one character and brand library. A plate saved by Ad Scripter is visible to Meta Ad Desk, Ad Editor, and the Grayplate UI.

## 1. Run Grayplate where the bots can reach it

In the Grayplate repo (this repo):

```bash
GRAYPLATE_TOKEN="<long random token>" HOST=127.0.0.1 PORT=8787 npm start
```

If the hub runs on another machine, set `HOST=0.0.0.0` and use a private network or HTTPS. Do not commit the token in either repo. Put it in the hub’s secret store as `GRAYPLATE_TOKEN` and `GRAYPLATE_BASE_URL` (no trailing slash), for example `http://127.0.0.1:8787`.

Two ways to call it. Use MCP if the bot runtime speaks MCP. Use the HTTP API otherwise. Both hit the same workspace file (`data/workspace.json`).

### MCP stdio (same machine)

Add this server to the hub’s MCP config. Replace the path with the absolute path of the Grayplate checkout. Stdio does not use the bearer token; it is a local process. It locks the same `data/workspace.json` as `npm start`.

```json
{
  "mcpServers": {
    "grayplate": {
      "command": "node",
      "args": ["/ABSOLUTE/PATH/grayplate/mcp/stdio.js"],
      "env": {
        "GRAYPLATE_DATA": "/ABSOLUTE/PATH/grayplate/data"
      }
    }
  }
}
```

The process speaks JSON-RPC on stdin/stdout. It accepts newline-delimited JSON and `Content-Length` framing, and it answers in the framing the client used. Do not write logs to that process’s stdout.

### MCP streamable HTTP

`POST {GRAYPLATE_BASE_URL}/mcp`

Headers:

```
Authorization: Bearer <GRAYPLATE_TOKEN>
Content-Type: application/json
Accept: application/json, text/event-stream
MCP-Protocol-Version: 2025-03-26
```

Body is one JSON-RPC 2.0 object. A stateless server is enough: send `initialize`, then `notifications/initialized`, then `tools/list` or `tools/call`. `GET /mcp` returns 405 on purpose.

Initialize result `serverInfo.name` is `grayplate`.

### HTTP API (bots that do not speak MCP)

Every `/api/v1` route requires:

```
Authorization: Bearer <GRAYPLATE_TOKEN>
Content-Type: application/json
```

A missing or wrong token is `401` with `{"error":"Unauthorized."}`. No route returns the token. `GET /api/session` returns the token only to a loopback client so the local UI can attach; do not call it from the hub.

| Action | Request |
|---|---|
| Prepare a prompt | `POST /api/v1/prepare-generation` |
| Plan shots | `POST /api/v1/plan-shots` |
| Make and save a sheet | `POST /api/v1/make-sheet` |
| Diagnose a failure | `POST /api/v1/diagnose-generation` |
| Search prompts | `POST /api/v1/search-prompts` |
| Read a guide | `GET /api/v1/guides?id=ad-and-ugc-formulas` |
| List guide ids | `GET /api/v1/guides` |
| Save a character | `POST /api/v1/characters` |
| List characters | `GET /api/v1/characters` |
| Save a brand asset | `POST /api/v1/brand-assets` |
| List brand assets | `GET /api/v1/brand-assets` |
| Any operation by name | `POST /api/v1/op` with `{"name":"prepare_generation","args":{...}}` |

Health check, no auth: `GET /api/health` → `{"ok":true,"service":"grayplate"}`.

## 2. Tool arguments

MCP tool names and HTTP bodies use the same fields.

### prepare_generation

Call this immediately before every Higgsfield or Seedance request.

```json
{
  "idea": "A creator holds up the tin and says the tea stays hot on the walk to the train.",
  "adFormat": "ugc-selfie",
  "characters": ["Nia Cole"],
  "brandAssetIds": [],
  "dialogue": "Nia: \"It is still hot at the station.\"",
  "rules": "",
  "firstFrame": "The tin is already in her hand, beside her face.",
  "constraints": "No rain. No extra people."
}
```

`adFormat` may be `ugc-selfie`, `meta-feed`, `meta-reels`, `meta-square`, or `meta-feed-still`. When `aspect`, `model`, `duration`, or `style` are omitted, the format fills them. An explicit value wins.

| Format | Model | Aspect | Duration | Use |
|---|---|---|---|---|
| `ugc-selfie` | Seedance 2.5 | 9:16 | 30 | Front-phone UGC. Product beside the face, never over the mouth. |
| `meta-feed` | Seedance 2.5 | 4:5 | 15 | Meta feed. Hook in the first 2 seconds. |
| `meta-reels` | Seedance 2.5 | 9:16 | 15 | Reels and Stories. Hook in the first second. |
| `meta-square` | Seedance 2.5 | 1:1 | 15 | Square feed. One action, product centered. |
| `meta-feed-still` | GPT Image 2.5 | 4:5 | none | Single still. Spell any required words. |

You can also pass `model` yourself. Seedance 2.5 is the default video model. The returned prompt is already in the block shape Seedance and Higgsfield respond to: style and story, world rules, first frame, numbered image references, timestamped shots, a dialogue block that says nothing is spoken outside the quotes, audio and sound cues, aspect staging, an anchor, a negative line, and a consistency lock. A `MODEL NOTE` at the bottom is for the bot, not for the video model. Strip that paragraph if you paste into a host that would otherwise read it aloud or render it. The paste string to send is `handoff.pastePrompt` with the `MODEL NOTE` paragraph removed, or the whole `prompt` if the host ignores a trailing note. Prefer this cut:

- Copy `handoff.pastePrompt`.
- Delete from `MODEL NOTE (not part of the prompt):` to the end of that paragraph.
- Send the remainder as the Higgsfield / Seedance prompt.

Response shape (HTTP is the object; MCP `tools/call` returns that object as JSON inside `result.content[0].text`):

```json
{
  "mode": "template",
  "prompt": "AD FORMAT: ...\n\nVIDEO PROMPT for Seedance 2.5...",
  "consistencyNotes": "CONSISTENCY LOCK:\nimage 1 = @nia_cole ...",
  "plates": [{ "id": "plt_...", "tag": "@nia_cole", "kind": "character", "name": "Nia Cole" }],
  "modelNote": "Seedance 2.5: ...",
  "adFormat": "ugc-selfie",
  "handoff": {
    "platform": "higgsfield",
    "model": "Seedance 2.5",
    "output": "video",
    "pastePrompt": "...",
    "referenceOrder": [
      { "image": 1, "tag": "@nia_cole", "kind": "character", "name": "Nia Cole", "job": "identity and wardrobe only" }
    ],
    "suggestedSettings": {
      "aspectRatio": "9:16",
      "durationSeconds": 30,
      "draftFirst": true,
      "draftNote": "Run Seedance 2.5 Draft at 480p first...",
      "audio": "on, controlled by the AUDIO block"
    },
    "approval": "Do not call Higgsfield or Seedance until a person has approved this prompt and the credit estimate."
  }
}
```

Attach reference images in `referenceOrder`. Image 1 is the first entry. Do not reorder them. Do not rewrite the prompt. Do not describe the face again in your own words.

Draft with `suggestedSettings` before a full-price render. Seedance always generates audio, so keep the AUDIO block. Ask a person to approve the credit cost. Do not auto-regenerate.

### plan_shots

```json
{
  "idea": "Problem, product, payoff. The train is loud until she opens the tin.",
  "adFormat": "meta-reels",
  "shots": 5,
  "runtime": 15,
  "characters": ["Nia Cole"]
}
```

Use `result.plan` as the working document. Each shot’s `Prompt:` line is what you can send for that clip, still with the same tags. For one Seedance generation of the whole piece, prefer `prepare_generation` instead and keep the shot list inside one prompt.

### make_sheet, save_character, save_brand_asset

```json
{
  "kind": "character",
  "name": "Nia Cole",
  "description": "Early 30s, silver ear cuff, chipped front tooth, rust wool coat, green apron.",
  "art": "photoreal",
  "headless": true,
  "spelling": "",
  "states": ""
}
```

`save_character` forces `kind: "character"` and saves. `save_brand_asset` forces `kind: "brand"` and saves. `make_sheet` also accepts `prop` and `location`. `save: false` returns the prompt without storing it.

Brand assets should include `spelling` letter by letter (`N O R T H`) and a description of colors and what must not be printed. Product props should list `states` (`lid off, pouring, in a hand`).

List with `list_characters` and `list_brand_assets`. Match later calls by `characters: ["Nia Cole"]` or `characterIds: ["plt_..."]`.

### diagnose_generation

```json
{
  "asked": "The 15 second UGC prompt we just sent.",
  "got": "The label changed spelling and she covered her mouth with the tin.",
  "model": "Seedance 2.5",
  "sheet": "yes",
  "firstTry": "yes"
}
```

Read `diagnosis`. Then call `prepare_generation` again with a tighter `constraints` string. Change one variable. Draft cheap. Do not fire another full render from the diagnosis text alone.

### search_prompts and get_guide

`search_prompts` body: `{ "query": "ugc", "limit": 5 }`. Results include original library cards and prompts saved in the workspace. `technique` is a public video URL that taught the method. The prompt text is original. Do not replace a Grayplate prompt with text from that video.

`get_guide` body: `{ "id": "index" }` or `{ "id": "ad-and-ugc-formulas" }` or `{ "query": "lip sync" }`. Useful ids include `pipeline-in-order`, `consistency-system`, `prompt-structure-video`, `model-notes-as-stated-in-his-videos-these-change-fast`, `failure-modes-and-fixes`, `ad-and-ugc-formulas`. `GET /api/v1/guides` lists them.

## 3. System prompt rule for each bot

Paste this rule into each bot’s system prompt, above any instruction that calls Higgsfield or Seedance. Keep the bot’s existing job. Add the rule; do not replace the job.

### Ad Scripter

```
You write ad scripts. Before any Higgsfield or Seedance call, call Grayplate prepare_generation. Pass the idea, dialogue, adFormat, and the saved character and brand names. Default adFormat is ugc-selfie unless the brief names a Meta placement. Use handoff.pastePrompt as the generation prompt after deleting the MODEL NOTE paragraph. Attach images in handoff.referenceOrder and do not reorder them. Do not invent a different prompt and do not re-describe a saved face or logo. If the character or brand is not in list_characters or list_brand_assets, call save_character or save_brand_asset first, then prepare_generation. Draft at the settings in handoff.suggestedSettings. Stop for a person to approve the credit cost. Never regenerate on your own.
```

### Meta Ad Desk

```
You produce Meta ads. Before any Higgsfield or Seedance call, call Grayplate prepare_generation. Choose adFormat from the placement: meta-feed for Feed (4:5), meta-reels for Reels and Stories (9:16), meta-square for 1:1, meta-feed-still for a single Feed image. Pass saved characters and brand assets by name so the consistency lock is included. Use handoff.pastePrompt with the MODEL NOTE paragraph removed. Keep the hook inside the first two seconds for Feed and the first second for Reels. Do not write the words Instagram, Facebook, or TikTok in the prompt. Do not ask the model to draw an app screen, captions, or an end-card offer; those are added in the editor. Draft cheap, then wait for approval before the final.
```

### Ad Editor

```
You fix ads that already failed or need a cut. Before you ask Higgsfield or Seedance to rerender, call Grayplate diagnose_generation with what was asked, what came back, and the model. Then call prepare_generation with the same characters and brand assets plus one new constraint from the diagnosis. Do not rerender from the old prompt. Do not change more than one variable. Keep reference order identical to handoff.referenceOrder. If identity drifted, stop and confirm the character plate exists via list_characters before spending again. Draft at 480p or the lowest resolution. Ask for approval before a final render.
```

## 4. Suggested hub code shape

One client is enough for all three bots. Pseudocode the hub can adapt:

```js
async function grayplate(path, body) {
  const res = await fetch(process.env.GRAYPLATE_BASE_URL + path, {
    method: body ? "POST" : "GET",
    headers: {
      Authorization: "Bearer " + process.env.GRAYPLATE_TOKEN,
      "Content-Type": "application/json"
    },
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Grayplate failed");
  return data;
}

function promptForHiggsfield(prepared) {
  return prepared.handoff.pastePrompt.replace(/\n\nMODEL NOTE \(not part of the prompt\):[\s\S]*$/, "").trim();
}
```

Call `grayplate("/api/v1/prepare-generation", {...})`, then pass `promptForHiggsfield(data)`, `data.handoff.referenceOrder`, and `data.handoff.suggestedSettings` into the existing Higgsfield/Seedance caller. Do not send `GRAYPLATE_TOKEN` to Higgsfield.

## 5. Check the hookup

1. `GET /api/health` returns ok.
2. `POST /api/v1/characters` with a new name, then `GET /api/v1/characters` from a second bot, returns that name.
3. `POST /api/v1/prepare-generation` with that name and `"adFormat":"meta-feed"` returns a prompt that contains the character’s `@tag`, `CONSISTENCY LOCK`, `STAGING FOR 4:5`, and `handoff.model` of `Seedance 2.5`.
4. A request with no Authorization header returns 401.
5. The Higgsfield call uses the prepared prompt and the reference order, and it does not run if prepare_generation failed.

Template mode is the whole of this contract. Grayplate does not need an OpenAI key to prepare prompts. An optional key in the Grayplate Settings page only rewrites drafts inside the UI.
