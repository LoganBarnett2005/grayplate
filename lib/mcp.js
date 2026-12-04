/* Model Context Protocol handler shared by stdio and streamable HTTP.
   Stateless JSON-RPC. Tools call the same dispatch as the HTTP API. */

import { TOOL_DEFS, dispatch, publicWorkspace } from "./service.js";

const PROTOCOL = "2025-03-26";

const READS = new Set([
  "prepare_generation", "plan_shots", "diagnose_generation", "search_prompts",
  "get_guide", "list_guides", "list_ad_presets", "list_characters",
  "list_brand_assets", "list_plates", "list_projects", "export_workspace", "get_workspace"
]);

export function toolCatalog() {
  return TOOL_DEFS;
}

export async function handleMcpMessage(message, ctx) {
  if (!message || message.jsonrpc !== "2.0" || !message.method) {
    return rpcError(message && message.id, -32600, "Invalid JSON-RPC message.");
  }
  const { id, method, params } = message;
  try {
    if (method === "initialize") {
      return rpcResult(id, {
        protocolVersion: PROTOCOL,
        capabilities: { tools: { listChanged: false } },
        serverInfo: { name: "grayplate", version: "1.0.0" },
        instructions: "Call prepare_generation before every Higgsfield or Seedance generation. Use the returned handoff.pastePrompt verbatim and attach references in handoff.referenceOrder. Characters and brand assets saved here are shared by Ad Scripter, Meta Ad Desk, and Ad Editor."
      });
    }
    if (method === "notifications/initialized" || method === "initialized") return null;
    if (method === "ping") return rpcResult(id, {});
    if (method === "tools/list") return rpcResult(id, { tools: TOOL_DEFS });
    if (method === "tools/call") {
      const name = params && params.name;
      const args = (params && params.arguments) || {};
      const known = TOOL_DEFS.some((t) => t.name === name);
      if (!known) {
        return rpcResult(id, { content: [{ type: "text", text: "Unknown tool: " + name }], isError: true });
      }
      const out = await runTool(ctx, name, args);
      if (out.error) {
        return rpcResult(id, { content: [{ type: "text", text: out.error }], isError: true });
      }
      return rpcResult(id, { content: [{ type: "text", text: JSON.stringify(out.result, null, 2) }], isError: false });
    }
    if (id == null) return null;
    return rpcError(id, -32601, "Method not found: " + method);
  } catch (err) {
    const msg = err && err.message ? err.message : "Tool failed.";
    if (id == null) return null;
    return rpcError(id, -32603, msg);
  }
}

async function runTool(ctx, name, args) {
  if (READS.has(name) || (name === "make_sheet" && args.save === false)) {
    const state = await ctx.workspace.get();
    return dispatch(state, name, args, ctx.playbook);
  }
  return ctx.workspace.update((state) => dispatch(state, name, args, ctx.playbook));
}

export function rpcResult(id, result) {
  if (id == null) return null;
  return { jsonrpc: "2.0", id, result };
}

export function rpcError(id, code, message) {
  if (id == null) return null;
  return { jsonrpc: "2.0", id, error: { code, message } };
}

export { publicWorkspace };
