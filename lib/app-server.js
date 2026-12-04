/* HTTP app: static UI, authenticated bot API, chat proxy, and streamable MCP. */

import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { handleChat } from "./proxy.js";
import { dispatch, publicWorkspace } from "./service.js";
import { handleMcpMessage } from "./mcp.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PUBLIC = path.join(ROOT, "public");
const LIB = path.join(ROOT, "lib");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".svg": "image/svg+xml"
};

const READS = new Set([
  "prepare_generation", "plan_shots", "diagnose_generation", "search_prompts",
  "get_guide", "list_guides", "list_ad_presets", "list_characters",
  "list_brand_assets", "list_plates", "list_projects", "export_workspace", "get_workspace"
]);

const ROUTES = {
  "GET /api/v1/characters": ["list_characters", "get"],
  "POST /api/v1/characters": ["save_character", "post"],
  "GET /api/v1/brand-assets": ["list_brand_assets", "get"],
  "POST /api/v1/brand-assets": ["save_brand_asset", "post"],
  "GET /api/v1/plates": ["list_plates", "get"],
  "GET /api/v1/projects": ["list_projects", "get"],
  "POST /api/v1/projects": ["create_project", "post"],
  "GET /api/v1/guides": ["list_guides", "get"],
  "GET /api/v1/workspace": ["get_workspace", "get"],
  "GET /api/v1/export": ["export_workspace", "get"],
  "POST /api/v1/prepare-generation": ["prepare_generation", "post"],
  "POST /api/v1/plan-shots": ["plan_shots", "post"],
  "POST /api/v1/make-sheet": ["make_sheet", "post"],
  "POST /api/v1/diagnose-generation": ["diagnose_generation", "post"],
  "POST /api/v1/search-prompts": ["search_prompts", "post"],
  "POST /api/v1/import": ["import_workspace", "post"],
  "POST /api/v1/op": ["__op", "post"]
};

export function createApp(options) {
  const token = options.token;
  const workspace = options.workspace;
  const playbook = options.playbook;
  const fetchImpl = options.fetchImpl;
  const allowLoopbackChat = options.allowLoopbackChat !== false;

  return createServer(async (req, res) => {
    try {
      await route(req, res);
    } catch (err) {
      sendJson(res, 500, { error: "Grayplate hit an unexpected error." });
      if (options.log) options.log("error " + (err && err.message));
    }
  });

  async function route(req, res) {
    setCors(res);
    if (req.method === "OPTIONS") {
      res.statusCode = 204;
      res.end();
      return;
    }
    const url = new URL(req.url || "/", "http://localhost");
    const pathname = decodeURIComponent(url.pathname);

    if (req.method === "GET" && (pathname === "/api/health" || pathname === "/health")) {
      sendJson(res, 200, { ok: true, service: "grayplate" });
      return;
    }
    if (req.method === "GET" && pathname === "/api/session") {
      if (!isLoopback(req)) {
        sendJson(res, 404, { error: "Not found." });
        return;
      }
      sendJson(res, 200, { token, shared: true });
      return;
    }
    if (req.method === "GET" && pathname === "/playbook.md") {
      sendFile(res, path.join(ROOT, "docs", "playbook.md"));
      return;
    }
    if (pathname === "/mcp") {
      await handleMcp(req, res);
      return;
    }
    if (pathname === "/api/chat" && req.method === "POST") {
      if (!authorized(req) && !(allowLoopbackChat && isLoopback(req))) {
        sendJson(res, 401, { error: "Unauthorized." });
        return;
      }
      const body = await readJson(req);
      const out = await handleChat(body, { fetchImpl });
      sendJson(res, out.status, out.body);
      return;
    }
    if (pathname === "/api/v1/guides" && req.method === "GET" && url.searchParams.get("id")) {
      if (!authorized(req)) return sendJson(res, 401, { error: "Unauthorized." });
      const out = await run("get_guide", { id: url.searchParams.get("id"), query: url.searchParams.get("q") || "" });
      return finish(res, out);
    }
    const routeKey = req.method + " " + pathname;
    if (ROUTES[routeKey]) {
      if (!authorized(req)) return sendJson(res, 401, { error: "Unauthorized." });
      const [name] = ROUTES[routeKey];
      const body = req.method === "GET" ? Object.fromEntries(url.searchParams.entries()) : await readJson(req);
      if (name === "__op") return finish(res, await run(body.name, body.args || {}));
      if (name === "import_workspace") return finish(res, await run(name, body));
      return finish(res, await run(name, body));
    }
    if (req.method === "GET") {
      const file = safeFile(pathname);
      if (!file) return sendJson(res, 404, { error: "Not found." });
      return sendFile(res, file);
    }
    sendJson(res, 404, { error: "Not found." });
  }

  function authorized(req) {
    const header = String(req.headers.authorization || "");
    const got = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
    return Boolean(token) && got === token;
  }

  async function run(name, args) {
    if (!name || typeof name !== "string") return { error: "Missing operation name." };
    const known = READS.has(name) || name === "make_sheet" || name === "save_character" || name === "save_brand_asset"
      || name === "save_prompt" || name === "delete_prompt" || name === "delete_plate" || name === "move_plate"
      || name === "toggle_favorite" || name === "create_project" || name === "update_project"
      || name === "set_active_project" || name === "import_workspace";
    if (!known && !READS.has(name)) {
      const probe = dispatch(await workspace.get(), name, args, playbook);
      if (probe.error && String(probe.error).startsWith("Unknown")) return probe;
    }
    if (READS.has(name) || (name === "make_sheet" && args && args.save === false)) {
      return dispatch(await workspace.get(), name, args || {}, playbook);
    }
    return workspace.update((state) => dispatch(state, name, args || {}, playbook));
  }

  async function handleMcp(req, res) {
    if (req.method === "GET" || req.method === "DELETE") {
      sendJson(res, 405, { error: "This Grayplate MCP endpoint is stateless. POST a JSON-RPC message." });
      return;
    }
    if (req.method !== "POST") {
      sendJson(res, 405, { error: "Use POST." });
      return;
    }
    if (!authorized(req)) return sendJson(res, 401, { error: "Unauthorized." });
    const body = await readJson(req);
    const messages = Array.isArray(body) ? body : [body];
    const ctx = { workspace, playbook };
    const replies = [];
    for (const message of messages) replies.push(await handleMcpMessage(message, ctx));
    const out = replies.filter(Boolean);
    if (!out.length) {
      res.statusCode = 202;
      res.end();
      return;
    }
    const payload = Array.isArray(body) ? out : out[0];
    const accept = String(req.headers.accept || "");
    if (accept.includes("text/event-stream") && !accept.includes("application/json")) {
      res.statusCode = 200;
      res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
      res.setHeader("Cache-Control", "no-cache");
      const list = Array.isArray(payload) ? payload : [payload];
      for (const item of list) res.write("event: message\ndata: " + JSON.stringify(item) + "\n\n");
      res.end();
      return;
    }
    sendJson(res, 200, payload);
  }
}

function finish(res, out) {
  if (!out) return sendJson(res, 500, { error: "No result." });
  if (out.error) return sendJson(res, 400, { error: out.error });
  const body = out.result && out.state ? { ...out.result, workspace: publicWorkspace(out.state) } : (out.result || out);
  sendJson(res, 200, body);
}

function isLoopback(req) {
  const addr = req.socket && req.socket.remoteAddress || "";
  return addr === "127.0.0.1" || addr === "::1" || addr === "::ffff:127.0.0.1";
}

function setCors(res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "Authorization, Content-Type, Accept, MCP-Protocol-Version");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
}

function sendJson(res, status, body) {
  const payload = JSON.stringify(body);
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Content-Length", Buffer.byteLength(payload));
  res.end(payload);
}

async function readJson(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 1_000_000) {
      const err = new Error("too large");
      err.status = 413;
      throw err;
    }
    chunks.push(chunk);
  }
  if (!chunks.length) return {};
  try { return JSON.parse(Buffer.concat(chunks).toString("utf8")); }
  catch { return { error: "Invalid JSON." }; }
}

function safeFile(urlPath) {
  const rel = urlPath === "/" ? "/index.html" : urlPath;
  const root = rel.startsWith("/lib/") ? LIB : PUBLIC;
  const inside = rel.startsWith("/lib/") ? rel.slice(4) : rel;
  const full = path.resolve(root, "." + inside);
  if (full !== root && !full.startsWith(root + path.sep)) return null;
  if (full.includes(".env") || full.endsWith(".lock") || full.endsWith(".token")) return null;
  return full;
}

async function sendFile(res, file) {
  try {
    const data = await readFile(file);
    const ext = path.extname(file);
    res.statusCode = 200;
    res.setHeader("Content-Type", MIME[ext] || "application/octet-stream");
    res.setHeader("Content-Length", data.length);
    res.end(data);
  } catch {
    sendJson(res, 404, { error: "Not found." });
  }
}
