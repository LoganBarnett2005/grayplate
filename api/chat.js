/* Vercel serverless entry for the chat proxy only.
   The shared character store and MCP server run via `npm start`, which has a disk. */

import { handleChat } from "../lib/proxy.js";

export default async function handler(req, res) {
  if (req.method === "OPTIONS") {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Headers", "Authorization, Content-Type");
    res.statusCode = 204;
    res.end();
    return;
  }
  if (req.method !== "POST") {
    res.statusCode = 405;
    res.end(JSON.stringify({ error: "Use POST." }));
    return;
  }
  const out = await handleChat(req.body || {});
  res.statusCode = out.status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(out.body));
}
