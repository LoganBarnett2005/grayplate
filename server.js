import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createApp } from "./lib/app-server.js";
import { createFileWorkspace } from "./lib/workspace.js";
import { parsePlaybook } from "./lib/guides.js";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const DATA = path.join(ROOT, "data");

function loadToken() {
  const fromEnv = String(process.env.GRAYPLATE_TOKEN || "").trim();
  if (fromEnv) return fromEnv;
  mkdirSync(DATA, { recursive: true });
  const file = path.join(DATA, "token");
  if (existsSync(file)) return readFileSync(file, "utf8").trim();
  const token = randomBytes(24).toString("hex");
  writeFileSync(file, token + "\n", { mode: 0o600 });
  return token;
}

const token = loadToken();
const playbook = parsePlaybook(readFileSync(path.join(ROOT, "docs", "playbook.md"), "utf8"));
const workspace = createFileWorkspace(path.join(DATA, "workspace.json"));
const port = Number(process.env.PORT) || 8787;
const host = process.env.HOST || "127.0.0.1";

const server = createApp({ token, workspace, playbook });
server.listen(port, host, () => {
  console.log("Grayplate is running at http://" + (host === "0.0.0.0" ? "127.0.0.1" : host) + ":" + port);
  console.log("Bot token (send as Authorization: Bearer …): " + token);
  console.log("HTTP API base: http://127.0.0.1:" + port + "/api/v1");
  console.log("MCP HTTP: POST http://127.0.0.1:" + port + "/mcp");
  console.log("MCP stdio: npm run start:mcp");
});
