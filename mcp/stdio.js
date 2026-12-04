/* Local MCP server on stdin/stdout.
   Accepts newline JSON and Content-Length framing. Replies in the framing
   the client used. Logs go to stderr only. */

import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createFileWorkspace } from "../lib/workspace.js";
import { parsePlaybook } from "../lib/guides.js";
import { handleMcpMessage } from "../lib/mcp.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DATA = process.env.GRAYPLATE_DATA || path.join(ROOT, "data");
const workspace = createFileWorkspace(path.join(DATA, "workspace.json"));
const playbook = parsePlaybook(readFileSync(path.join(ROOT, "docs", "playbook.md"), "utf8"));
const ctx = { workspace, playbook };

let buf = Buffer.alloc(0);
let framing = "content-length";

process.stdin.on("data", (chunk) => {
  buf = Buffer.concat([buf, chunk]);
  pump().catch((err) => {
    console.error("grayplate mcp: " + (err && err.message));
  });
});

let pumping = false;
async function pump() {
  if (pumping) return;
  pumping = true;
  try {
    while (buf.length) {
      if (buf[0] === 0x7b) {
        const nl = buf.indexOf(0x0a);
        if (nl < 0) break;
        const line = buf.slice(0, nl).toString("utf8").trim();
        buf = buf.slice(nl + 1);
        framing = "newline";
        if (line) await emit(JSON.parse(line));
        continue;
      }
      const sep = buf.indexOf("\r\n\r\n");
      if (sep < 0) break;
      const header = buf.slice(0, sep).toString("utf8");
      const match = header.match(/Content-Length:\s*(\d+)/i);
      if (!match) {
        buf = buf.slice(sep + 4);
        continue;
      }
      const len = Number(match[1]);
      const start = sep + 4;
      if (buf.length < start + len) break;
      const json = buf.slice(start, start + len).toString("utf8");
      buf = buf.slice(start + len);
      framing = "content-length";
      await emit(JSON.parse(json));
    }
  } finally {
    pumping = false;
  }
}

async function emit(message) {
  const reply = await handleMcpMessage(message, ctx);
  if (!reply) return;
  const json = JSON.stringify(reply);
  if (framing === "newline") {
    process.stdout.write(json + "\n");
    return;
  }
  const len = Buffer.byteLength(json);
  process.stdout.write("Content-Length: " + len + "\r\n\r\n" + json);
}

process.stdin.on("end", () => process.exit(0));
