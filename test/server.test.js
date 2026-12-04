import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawn } from "node:child_process";
import { createApp } from "../lib/app-server.js";
import { createFileWorkspace } from "../lib/workspace.js";
import { parsePlaybook } from "../lib/guides.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

async function listen(server) {
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  return "http://127.0.0.1:" + address.port;
}

test("HTTP API requires the token, shares plates, and serves the app", async () => {
  const dir = await mkdtemp(path.join(tmpdir(), "grayplate-"));
  const playbook = parsePlaybook(await readFile(path.join(root, "docs", "playbook.md"), "utf8"));
  const workspace = createFileWorkspace(path.join(dir, "workspace.json"));
  const token = "test-token-not-a-secret";
  const server = createApp({ token, workspace, playbook });
  const base = await listen(server);
  try {
    const health = await fetch(base + "/api/health");
    assert.equal((await health.json()).ok, true);
    const denied = await fetch(base + "/api/v1/characters");
    assert.equal(denied.status, 401);
    const saved = await fetch(base + "/api/v1/characters", {
      method: "POST",
      headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Ada Moss", description: "A florist with a chipped tooth and a green apron." })
    });
    assert.equal(saved.status, 200);
    const savedBody = await saved.json();
    assert.match(savedBody.prompt, /CHARACTER REFERENCE SHEET/);
    assert.equal(savedBody.plate.tag, "@ada_moss");
    const listed = await fetch(base + "/api/v1/characters", { headers: { Authorization: "Bearer " + token } });
    const listBody = await listed.json();
    assert.equal(listBody.characters.length, 1);
    const prep = await fetch(base + "/api/v1/prepare-generation", {
      method: "POST",
      headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
      body: JSON.stringify({ idea: "Ada locks the shop.", adFormat: "ugc-selfie", characters: ["Ada Moss"] })
    });
    const prepBody = await prep.json();
    assert.match(prepBody.prompt, /@ada_moss/);
    assert.match(prepBody.handoff.pastePrompt, /9:16|STAGING FOR 9:16/);
    assert.equal(JSON.stringify(prepBody).includes(token), false);
    const page = await fetch(base + "/");
    assert.match(await page.text(), /Grayplate/);
    const guide = await fetch(base + "/api/v1/guides?id=pipeline-in-order", { headers: { Authorization: "Bearer " + token } });
    const guideBody = await guide.json();
    assert.match(guideBody.markdown, /Draft at low resolution/);
    const mcp = await fetch(base + "/mcp", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + token,
        "Content-Type": "application/json",
        Accept: "application/json"
      },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list" })
    });
    const tools = await mcp.json();
    const names = tools.result.tools.map((t) => t.name);
    for (const name of ["prepare_generation", "plan_shots", "make_sheet", "diagnose_generation", "search_prompts", "get_guide", "save_character", "list_characters", "save_brand_asset", "list_brand_assets"]) {
      assert.ok(names.includes(name), name);
    }
    const call = await fetch(base + "/mcp", {
      method: "POST",
      headers: { Authorization: "Bearer " + token, "Content-Type": "application/json", Accept: "application/json, text/event-stream" },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 2,
        method: "tools/call",
        params: { name: "list_brand_assets", arguments: {} }
      })
    });
    const callBody = await call.json();
    assert.equal(callBody.result.isError, false);
    assert.match(callBody.result.content[0].text, /brandAssets/);
  } finally {
    server.close();
    await rm(dir, { recursive: true, force: true });
  }
});

test("stdio MCP answers a newline JSON-RPC tools/call", async () => {
  const dir = await mkdtemp(path.join(tmpdir(), "grayplate-mcp-"));
  const child = spawn(process.execPath, [path.join(root, "mcp", "stdio.js")], {
    cwd: dir,
    env: { ...process.env, GRAYPLATE_DATA: dir },
    stdio: ["pipe", "pipe", "pipe"]
  });
  const request = JSON.stringify({
    jsonrpc: "2.0",
    id: 7,
    method: "tools/call",
    params: {
      name: "prepare_generation",
      arguments: { idea: "A square product still of a ceramic mug.", output: "image", adFormat: "meta-feed-still" }
    }
  });
  const reply = await new Promise((resolve, reject) => {
    let buf = "";
    const timer = setTimeout(() => reject(new Error("stdio timed out: " + buf)), 8000);
    child.stdout.on("data", (chunk) => {
      buf += chunk.toString();
      const line = buf.split("\n").find((l) => l.trim().startsWith("{"));
      if (!line) return;
      clearTimeout(timer);
      resolve(JSON.parse(line));
    });
    child.on("exit", (code) => reject(new Error("mcp exited " + code)));
    child.stdin.write(request + "\n");
  });
  child.kill();
  assert.equal(reply.id, 7);
  assert.equal(reply.result.isError, false);
  const payload = JSON.parse(reply.result.content[0].text);
  assert.match(payload.prompt, /IMAGE PROMPT/);
  assert.match(payload.handoff.model, /GPT Image/);
  await rm(dir, { recursive: true, force: true });
});
