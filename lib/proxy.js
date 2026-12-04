/* OpenAI-compatible chat proxy. The browser key is forwarded and never stored.
   Errors are scrubbed so a key cannot leak back into a message or log. */

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "::1"]);

export function validateTarget(baseUrl) {
  let url;
  try { url = new URL(String(baseUrl || "")); }
  catch { return "Base URL is not a valid URL."; }
  const local = LOCAL_HOSTS.has(url.hostname);
  if (url.protocol === "http:" && local) return null;
  if (url.protocol === "https:") return null;
  return "Base URL must be https, or http on localhost.";
}

export function scrub(text, secret) {
  const raw = String(text || "");
  if (!secret) return raw;
  return raw.split(String(secret)).join("[redacted]");
}

export async function handleChat(body, { fetchImpl = globalThis.fetch, timeoutMs = 25000 } = {}) {
  if (!body || typeof body !== "object") return { status: 400, body: { error: "Expected a JSON object." } };
  const apiKey = String(body.apiKey || "").trim();
  const baseUrl = String(body.baseUrl || "").trim();
  const model = String(body.model || "").trim() || "gpt-4o-mini";
  const messages = body.messages;
  if (!apiKey) return { status: 400, body: { error: "Add an API key in Settings. Template mode still works without one." } };
  const urlError = validateTarget(baseUrl);
  if (urlError) return { status: 400, body: { error: urlError } };
  if (!Array.isArray(messages) || messages.length === 0) return { status: 400, body: { error: "Messages are required." } };
  const packed = JSON.stringify(messages);
  if (packed.length > 80000) return { status: 413, body: { error: "That request is too large." } };
  const endpoint = baseUrl.replace(/\/$/, "") + "/chat/completions";
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetchImpl(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + apiKey },
      body: JSON.stringify({
        model,
        temperature: typeof body.temperature === "number" ? body.temperature : 0.4,
        messages: messages.map((m) => ({
          role: m && m.role === "system" ? "system" : "user",
          content: String(m && m.content || "").slice(0, 30000)
        }))
      }),
      signal: controller.signal
    });
    const raw = scrub(await res.text(), apiKey);
    if (!res.ok) {
      return { status: 502, body: { error: "The model host returned " + res.status + ". " + raw.slice(0, 300) } };
    }
    let json;
    try { json = JSON.parse(raw); }
    catch { return { status: 502, body: { error: "The model host did not return JSON." } }; }
    const text = json && json.choices && json.choices[0] && json.choices[0].message && json.choices[0].message.content;
    if (!text) return { status: 502, body: { error: "The model host returned no text." } };
    return { status: 200, body: { text: String(text).trim() } };
  } catch (err) {
    const aborted = err && (err.name === "AbortError" || err.name === "TimeoutError");
    return { status: 502, body: { error: aborted ? "The model host took too long." : "Could not reach the model host." } };
  } finally {
    clearTimeout(timer);
  }
}
