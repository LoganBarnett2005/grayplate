# Deploy

Nothing in this document has been deployed. Pick one host and follow it yourself.

Do not put an OpenAI key or `GRAYPLATE_TOKEN` in a public env file that gets committed. The image/video key is typed in the browser. The bot token is a server secret.

## Recommended: run the Node server

The shared character library, the HTTP API, and MCP need a process with a disk. A small VM, a container, or a long-running Node host is the right place.

```bash
GRAYPLATE_TOKEN=choose-a-long-random-token HOST=0.0.0.0 PORT=8787 npm start
```

Keep `data/` on persistent disk. Point the marketing-hub bots at `http://that-host:8787` and the same token. See [INTEGRATION.md](INTEGRATION.md).

Put a reverse proxy with HTTPS in front if the bots are not on a private network. Forward `/`, `/api/`, and `/mcp` to the Node process. Do not log request bodies; they can contain an API key when someone clicks Enhance.

## Vercel (UI and chat proxy only)

Vercel can serve `public/` and the serverless function in `api/chat.js`. That function only forwards chat completions. It does not keep the shared plate library, and it does not speak MCP. Serverless disks are ephemeral, so do not expect saved characters to survive there.

1. Import this repo in Vercel.
2. Framework preset: Other. Install command empty. Build command empty.
3. Do not add the OpenAI key as an environment variable.
4. Deploy.

Template mode works on that URL. Enhance works through `/api/chat` on the same origin. For the three ad bots, still run `npm start` somewhere with a disk and point them at that process.

`vercel.json` only raises the chat function timeout. It does not deploy anything by itself.

## GitHub Pages (template UI only)

GitHub Pages can publish the `public/` folder, but the browser loads modules from `/lib/`, which lives outside `public/`. Pages will not run the API or MCP. Use the Node server or the Vercel setup instead of Pages if you want Enhance, guides, or the shared library.

If you only want to read the static shell, the supported path is still `npm start`.
