import { buildSheetPrompt, systemPromptFor } from "/lib/templates.js";
import { GRAYPLATE_LIBRARY } from "/lib/library.js";
import { AD_PRESETS } from "/lib/ad.js";
import { diagnose, planShots, prepareGeneration } from "/lib/service.js";
import { parsePlaybook } from "/lib/guides.js";
import {
  createProject,
  deletePlate,
  deletePromptRecord,
  emptyState,
  exportBundle,
  importBundle,
  movePlate,
  resolvePlates,
  savePlate,
  savePromptRecord,
  setActiveProject,
  slugTag,
  toggleFavorite,
  updateProject
} from "/lib/model.js";

const VIEWS = {
  studio: ["Project", "Save plates once, then carry them through prompts, shot plans, and the ad bots."],
  generator: ["Prompt Generator", "Turn a plain idea into a structured prompt. Checked plates lock identity and reference order."],
  sheet: ["Sheet Maker", "Build a character, prop, location, or brand plate and save it on this project."],
  filmmaker: ["AI Filmmaker", "Plan the film shot by shot. The same plates are named in every shot."],
  doctor: ["Generation Doctor", "Describe a bad result and get likely causes, fixes, and a tighter rewrite."],
  library: ["Prompt Library", "Original starter prompts, plus anything you save. Favorite the ones you reuse."],
  guides: ["Guides", "The Grayplate playbook: consistency, camera, prompt structure, credits, and fixes."],
  settings: ["Settings", "Optional API access. The tools work without a key."]
};

const LOCAL_KEY = "grayplate-db-v2";
const SETTINGS_KEY = "grayplate-settings-v1";

let state = emptyState();
let settings = loadSettings();
let serverToken = "";
let useServer = false;
let libraryFilter = "all";
let favoritesOnly = false;
let guidesReady = false;
let pendingImport = null;
let lastDraft = { kind: null, text: "", payload: null };
const checked = { generator: new Set(), filmmaker: new Set() };

function loadSettings() {
  const fallback = { baseUrl: "https://api.openai.com/v1", llmModel: "gpt-4o-mini", apiKey: "", remember: false };
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return fallback;
    return { ...fallback, ...JSON.parse(raw) };
  } catch {
    return fallback;
  }
}

function persistSettings() {
  const copy = { ...settings };
  if (!copy.remember) copy.apiKey = "";
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(copy));
}

function loadLocal() {
  try {
    const raw = localStorage.getItem(LOCAL_KEY);
    if (raw) return { ...emptyState(), ...JSON.parse(raw) };
  } catch { /* fresh state */ }
  let next = emptyState();
  try {
    const old = JSON.parse(localStorage.getItem("grayplate-saved-v1") || "[]");
    for (const item of old) {
      const saved = savePromptRecord(next, { ...item, sourceTool: "saved" });
      if (saved.state) next = saved.state;
    }
  } catch { /* ignore */ }
  return next;
}

function persistLocal() {
  localStorage.setItem(LOCAL_KEY, JSON.stringify(state));
}

function hasKey() {
  return Boolean(settings.apiKey && settings.baseUrl);
}

function toast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toast._t);
  toast._t = setTimeout(() => { el.hidden = true; }, 2400);
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function showView(name) {
  document.querySelectorAll(".view").forEach((v) => v.classList.remove("is-visible"));
  document.getElementById("view-" + name).classList.add("is-visible");
  document.querySelectorAll(".nav-btn").forEach((b) => b.classList.toggle("is-active", b.dataset.view === name));
  document.getElementById("view-title").textContent = VIEWS[name][0];
  document.getElementById("view-lede").textContent = VIEWS[name][1];
  if (name === "library") renderLibrary();
  if (name === "guides") renderGuides();
  if (name === "studio") renderStudio();
  if (name === "generator" || name === "filmmaker" || name === "sheet") renderPickers();
}

function refreshModePill() {
  const pill = document.getElementById("mode-pill");
  const on = hasKey();
  pill.textContent = on ? "Template + API ready" : "Template mode";
  pill.classList.toggle("on", on);
  ["gen-enhance", "sheet-enhance", "film-enhance", "doc-enhance"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.hidden = !on;
  });
}

function formToObject(form) {
  const data = {};
  new FormData(form).forEach((v, k) => { data[k] = v; });
  form.querySelectorAll('input[type="checkbox"]').forEach((c) => { data[c.name] = c.checked; });
  return data;
}

function projectPlates() {
  return state.plates
    .filter((p) => p.projectId === state.activeProjectId)
    .slice()
    .sort((a, b) => a.order - b.order);
}

function selectedPlates(which) {
  const ids = checked[which] || new Set();
  return resolvePlates(state, { plateIds: [...ids] });
}

async function commit(out, okMessage) {
  if (out && out.error) {
    toast(out.error);
    return null;
  }
  if (useServer) return null;
  if (out && out.state) state = out.state;
  persistLocal();
  renderChrome();
  if (okMessage) toast(okMessage);
  return out && out.result;
}

async function serverOp(name, args) {
  const res = await fetch("/api/v1/op", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + serverToken
    },
    body: JSON.stringify({ name, args })
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "The server rejected that.");
  if (data.workspace) {
    state = { ...emptyState(), ...data.workspace };
    persistLocal();
  }
  return data;
}

async function mutate(name, args, okMessage) {
  if (useServer) {
    try {
      const data = await serverOp(name, args);
      renderChrome();
      if (okMessage) toast(okMessage);
      return data;
    } catch (err) {
      toast(err.message || "Could not reach the shared library.");
      return null;
    }
  }
  const table = {
    create_project: () => createProject(state, args),
    update_project: () => updateProject(state, args),
    set_active_project: () => setActiveProject(state, args.id),
    save_plate: () => savePlate(state, args),
    delete_plate: () => deletePlate(state, args.id),
    move_plate: () => movePlate(state, args.id, args.direction),
    save_prompt: () => savePromptRecord(state, args),
    delete_prompt: () => deletePromptRecord(state, args.id),
    toggle_favorite: () => toggleFavorite(state, args.id),
    import_workspace: () => importBundle(state, args.bundle, args.mode)
  };
  const fn = table[name];
  if (!fn) {
    toast("Unknown action.");
    return null;
  }
  return commit(fn(), okMessage);
}

function renderChrome() {
  const select = document.getElementById("project-select");
  select.innerHTML = "";
  state.projects.forEach((p) => {
    const opt = document.createElement("option");
    opt.value = p.id;
    opt.textContent = p.name;
    opt.selected = p.id === state.activeProjectId;
    select.appendChild(opt);
  });
  const banner = document.getElementById("sync-banner");
  banner.textContent = useServer
    ? "Shared library is on. Plates you save here are the same ones Ad Scripter, Meta Ad Desk, and Ad Editor see."
    : "This browser is keeping the project locally. Run npm start and open that address to share plates with the bots.";
  renderStudio();
  renderPickers();
}

function renderStudio() {
  const list = document.getElementById("studio-plates");
  if (!list) return;
  const plates = projectPlates();
  list.innerHTML = "";
  if (!plates.length) {
    list.innerHTML = '<p class="hint">No plates yet. Make a character, product, place, or brand mark in Sheet Maker and save it.</p>';
    return;
  }
  plates.forEach((p) => {
    const row = document.createElement("div");
    row.className = "plate-row";
    row.innerHTML = `<div><span class="badge">${escapeHtml(p.kind)}</span> <strong>${escapeHtml(p.name)}</strong><div class="meta">${escapeHtml(p.tag)}</div></div>`;
    const actions = document.createElement("div");
    actions.className = "card-actions";
    const edit = button("Edit", () => editPlate(p));
    const up = button("Up", () => mutate("move_plate", { id: p.id, direction: -1 }));
    const down = button("Down", () => mutate("move_plate", { id: p.id, direction: 1 }));
    const del = button("Delete", () => mutate("delete_plate", { id: p.id }, "Plate removed"));
    del.classList.add("ghost");
    actions.append(edit, up, down, del);
    row.appendChild(actions);
    list.appendChild(row);
  });
}

function button(label, onClick) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "btn small";
  b.textContent = label;
  b.addEventListener("click", onClick);
  return b;
}

function renderPickers() {
  fillPicker("gen-plates", "generator");
  fillPicker("film-plates", "filmmaker");
}

function fillPicker(id, which) {
  const host = document.getElementById(id);
  if (!host) return;
  host.innerHTML = "";
  const plates = projectPlates();
  if (!plates.length) {
    host.innerHTML = '<p class="hint">No saved plates in this project yet.</p>';
    return;
  }
  plates.forEach((p) => {
    const label = document.createElement("label");
    label.className = "check";
    const input = document.createElement("input");
    input.type = "checkbox";
    input.checked = checked[which].has(p.id);
    input.addEventListener("change", () => {
      if (input.checked) checked[which].add(p.id);
      else checked[which].delete(p.id);
    });
    label.append(input, document.createTextNode(" " + p.tag + " · " + p.name + " (" + p.kind + ")"));
    host.appendChild(label);
  });
}

function editPlate(p) {
  showView("sheet");
  const form = document.getElementById("form-sheet");
  form.kind.value = p.kind;
  form.name.value = p.name;
  form.desc.value = p.description || "";
  form.art.value = p.art || "photoreal";
  form.customStyle.value = p.customStyle || "";
  form.headless.checked = p.headless !== false;
  form.noText.checked = p.noText !== false;
  form.openFloor.checked = Boolean(p.openFloor);
  form.states.value = p.states || "";
  form.spelling.value = p.spelling || "";
  form.plateId.value = p.id;
  document.querySelector(".custom-style-field").hidden = form.art.value !== "custom";
  if (p.prompt) document.getElementById("out-sheet").textContent = p.prompt;
}

function setOutput(id, text) {
  document.getElementById(id).textContent = text;
}

async function copyText(id) {
  const text = document.getElementById(id).textContent;
  try {
    await navigator.clipboard.writeText(text);
    toast("Copied");
  } catch {
    toast("Select the text and copy it manually.");
  }
}

function placeholder(text) {
  return !text || text.startsWith("Fill in") || text.startsWith("Describe") || text.startsWith("Calling");
}

async function saveOutput(fromId, sourceTool) {
  const text = document.getElementById(fromId).textContent.trim();
  if (placeholder(text)) {
    toast("Nothing to save yet");
    return;
  }
  const title = text.split("\n")[0].slice(0, 80);
  await mutate("save_prompt", { prompt: text, title, sourceTool, category: "Saved", tags: ["saved"] }, "Saved to library");
  renderLibrary();
}

function renderLibrary() {
  const q = (document.getElementById("library-search").value || "").toLowerCase();
  const filters = document.getElementById("library-filters");
  filters.innerHTML = "";
  const saved = state.savedPrompts.map((p) => ({ ...p, saved: true }));
  const starters = GRAYPLATE_LIBRARY.map((p) => ({ ...p, favorite: state.favorites.includes(p.id) }));
  const all = [...saved, ...starters];
  const cats = ["all", "favorites", ...new Set(all.map((p) => p.category))];
  cats.forEach((cat) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "filter-btn" + ((cat === "favorites" ? favoritesOnly : libraryFilter === cat && !favoritesOnly) ? " is-active" : "");
    b.textContent = cat === "all" ? "All" : cat === "favorites" ? "Favorites" : cat;
    b.addEventListener("click", () => {
      if (cat === "favorites") { favoritesOnly = true; libraryFilter = "all"; }
      else { favoritesOnly = false; libraryFilter = cat; }
      renderLibrary();
    });
    filters.appendChild(b);
  });
  const list = document.getElementById("library-list");
  list.innerHTML = "";
  const items = all.filter((p) => {
    if (favoritesOnly && !p.favorite) return false;
    if (!favoritesOnly && libraryFilter !== "all" && p.category !== libraryFilter) return false;
    if (!q) return true;
    return (p.title + " " + p.category + " " + (p.tags || []).join(" ") + " " + p.prompt).toLowerCase().includes(q);
  });
  if (!items.length) {
    list.innerHTML = '<p class="hint">No prompts match that search.</p>';
    return;
  }
  items.forEach((p) => {
    const card = document.createElement("article");
    card.className = "card";
    const preId = "lib-" + p.id;
    card.innerHTML = `
      <h3>${escapeHtml(p.title)}</h3>
      <div class="meta">${escapeHtml(p.category)}${p.tags && p.tags.length ? " · " + p.tags.map(escapeHtml).join(", ") : ""}</div>
      ${p.technique ? `<div class="meta">Technique from <a href="${escapeHtml(p.technique)}" target="_blank" rel="noopener">this public video</a> · prompt text is original</div>` : ""}
      <pre id="${preId}">${escapeHtml(p.prompt)}</pre>`;
    const actions = document.createElement("div");
    actions.className = "card-actions";
    actions.append(button("Copy", () => copyText(preId)));
    actions.append(button(p.favorite ? "Favorited" : "Favorite", () => mutate("toggle_favorite", { id: p.id }).then(renderLibrary)));
    if (p.saved) actions.append(button("Delete", () => mutate("delete_prompt", { id: p.id }, "Removed").then(renderLibrary)));
    card.appendChild(actions);
    list.appendChild(card);
  });
}

async function renderGuides() {
  if (guidesReady) return;
  const body = document.getElementById("guides-body");
  const toc = document.getElementById("guides-toc");
  try {
    const res = await fetch("/playbook.md");
    if (!res.ok) throw new Error("missing");
    const parsed = parsePlaybook(await res.text());
    toc.innerHTML = "<strong>Sections</strong>" + parsed.sections.map((s) => `<a href="#guide-${s.id}" data-guide="${s.id}">${escapeHtml(s.title)}</a>`).join("");
    body.innerHTML = (parsed.intro ? `<div class="guide-intro">${parsed.intro}</div>` : "") +
      parsed.sections.map((s) => `<section class="guide" id="guide-${s.id}"><h3>${escapeHtml(s.title)}</h3>${s.html}</section>`).join("");
    toc.querySelectorAll("a[data-guide]").forEach((link) => {
      link.addEventListener("click", (e) => {
        e.preventDefault();
        const el = document.getElementById("guide-" + link.dataset.guide);
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
    guidesReady = true;
  } catch {
    body.innerHTML = '<p class="hint">The playbook loads when you run <code>npm start</code> and open this page from that address.</p>';
  }
}

async function enhance(kind, draft, userPayload) {
  const res = await fetch("/api/chat", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(serverToken ? { Authorization: "Bearer " + serverToken } : {})
    },
    body: JSON.stringify({
      baseUrl: settings.baseUrl,
      apiKey: settings.apiKey,
      model: settings.llmModel || "gpt-4o-mini",
      temperature: 0.4,
      messages: [
        { role: "system", content: systemPromptFor(kind) },
        { role: "user", content: "Improve this draft. Keep the user's facts, names, and plate tags. Do not copy anyone else's published prompt.\n\nUSER INPUT:\n" + JSON.stringify(userPayload) + "\n\nDRAFT:\n" + draft }
      ]
    })
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "API call failed");
  return data.text;
}

function bindEnhance(btnId, outId, kind) {
  document.getElementById(btnId).addEventListener("click", async () => {
    if (lastDraft.kind !== kind || !lastDraft.text) {
      toast("Build a template prompt in this tool first");
      return;
    }
    const out = document.getElementById(outId);
    const prev = out.textContent;
    out.textContent = "Calling the API…";
    try {
      out.textContent = await enhance(kind, lastDraft.text, lastDraft.payload);
      toast("Enhanced");
    } catch (err) {
      out.textContent = prev;
      toast(err.message || "API call failed. The template draft is unchanged.");
    }
  });
}

function applyPresetToForm(form) {
  const preset = AD_PRESETS[form.adFormat.value];
  const hint = document.getElementById("ad-hint");
  if (!preset) {
    if (hint) hint.hidden = true;
    return;
  }
  if (form.output) form.output.value = preset.output;
  if (form.model && [...form.model.options].some((o) => o.value === preset.model || o.text === preset.model)) form.model.value = preset.model;
  if (form.style) form.style.value = preset.style;
  if (form.aspect) form.aspect.value = preset.aspect;
  if (form.duration && preset.duration) form.duration.value = String(preset.duration);
  if (hint) {
    hint.hidden = false;
    hint.textContent = preset.hook;
  }
}

document.querySelectorAll(".nav-btn").forEach((btn) => {
  btn.addEventListener("click", () => showView(btn.dataset.view));
});
document.body.addEventListener("click", (e) => {
  const goto = e.target.dataset && e.target.dataset.goto;
  if (goto) showView(goto);
  const copyId = e.target.dataset && e.target.dataset.copy;
  if (copyId) copyText(copyId);
  const saveId = e.target.dataset && e.target.dataset.save;
  if (saveId) saveOutput(saveId, saveId.replace("out-", ""));
});

document.getElementById("form-generator").addEventListener("submit", (e) => {
  e.preventDefault();
  const payload = formToObject(e.target);
  const plates = selectedPlates("generator");
  const out = prepareGeneration(state, { ...payload, plateIds: plates.map((p) => p.id) });
  if (out.error) { toast(out.error); return; }
  lastDraft = { kind: "generator", text: out.result.prompt, payload };
  setOutput("out-generator", out.result.prompt);
});

document.getElementById("form-generator").adFormat.addEventListener("change", (e) => applyPresetToForm(e.target.form));

document.getElementById("form-sheet").addEventListener("submit", (e) => {
  e.preventDefault();
  const payload = formToObject(e.target);
  const text = buildSheetPrompt(payload);
  lastDraft = { kind: "sheet", text, payload };
  setOutput("out-sheet", text);
});

document.getElementById("sheet-save").addEventListener("click", async () => {
  const form = document.getElementById("form-sheet");
  const payload = formToObject(form);
  if (!payload.name || !payload.desc) {
    toast("Name and description are required.");
    return;
  }
  const prompt = document.getElementById("out-sheet").textContent;
  const text = placeholder(prompt) ? buildSheetPrompt(payload) : prompt;
  setOutput("out-sheet", text);
  const result = await mutate("save_plate", {
    id: payload.plateId || undefined,
    kind: payload.kind,
    name: payload.name,
    description: payload.desc,
    art: payload.art,
    customStyle: payload.customStyle,
    headless: payload.headless,
    noText: payload.noText,
    openFloor: payload.openFloor,
    states: payload.states,
    spelling: payload.spelling,
    prompt: text,
    tag: slugTag(payload.name)
  }, "Plate saved");
  const plate = result && (result.plate || result.result || result);
  if (plate && plate.id) form.plateId.value = plate.id;
});

document.getElementById("form-filmmaker").addEventListener("submit", (e) => {
  e.preventDefault();
  const payload = formToObject(e.target);
  const plates = selectedPlates("filmmaker");
  const out = planShots(state, { ...payload, plateIds: plates.map((p) => p.id), runtime: payload.runtime });
  if (out.error) { toast(out.error); return; }
  lastDraft = { kind: "filmmaker", text: out.result.plan, payload };
  setOutput("out-filmmaker", out.result.plan);
});

document.getElementById("form-doctor").addEventListener("submit", (e) => {
  e.preventDefault();
  const payload = formToObject(e.target);
  const out = diagnose(payload);
  if (out.error) { toast(out.error); return; }
  lastDraft = { kind: "doctor", text: out.result.diagnosis, payload };
  setOutput("out-doctor", out.result.diagnosis);
});

document.querySelector('[name="art"]').addEventListener("change", (e) => {
  document.querySelector(".custom-style-field").hidden = e.target.value !== "custom";
});

bindEnhance("gen-enhance", "out-generator", "generator");
bindEnhance("sheet-enhance", "out-sheet", "sheet");
bindEnhance("film-enhance", "out-filmmaker", "filmmaker");
bindEnhance("doc-enhance", "out-doctor", "doctor");

document.getElementById("library-search").addEventListener("input", renderLibrary);
document.getElementById("project-select").addEventListener("change", (e) => {
  mutate("set_active_project", { id: e.target.value });
});
document.getElementById("project-new").addEventListener("click", async () => {
  const name = window.prompt("Project name");
  if (!name) return;
  await mutate("create_project", { name }, "Project created");
});
document.getElementById("project-rename").addEventListener("click", async () => {
  const current = state.projects.find((p) => p.id === state.activeProjectId);
  const name = window.prompt("Rename project", current ? current.name : "");
  if (!name) return;
  await mutate("update_project", { name }, "Renamed");
});

function download(filename, data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}

document.getElementById("export-project").addEventListener("click", () => {
  download("grayplate-project.json", exportBundle(state, { projectId: state.activeProjectId }));
  toast("Exported this project");
});
document.getElementById("export-all").addEventListener("click", () => {
  download("grayplate-library.json", exportBundle(state));
  toast("Exported everything");
});
document.getElementById("import-open").addEventListener("click", () => document.getElementById("import-file").click());
document.getElementById("import-file").addEventListener("change", async (e) => {
  const file = e.target.files && e.target.files[0];
  e.target.value = "";
  if (!file) return;
  try {
    pendingImport = JSON.parse(await file.text());
    document.getElementById("import-mode-wrap").hidden = false;
    toast("Choose merge or replace.");
  } catch {
    toast("That file is not JSON.");
  }
});
document.getElementById("import-merge").addEventListener("click", () => runImport("merge"));
document.getElementById("import-replace").addEventListener("click", () => runImport("replace"));

async function runImport(mode) {
  if (!pendingImport) return;
  await mutate("import_workspace", { bundle: pendingImport, mode }, mode === "replace" ? "Library replaced" : "Library merged");
  pendingImport = null;
  document.getElementById("import-mode-wrap").hidden = true;
  renderLibrary();
}

const settingsForm = document.getElementById("form-settings");
function fillSettingsForm() {
  settingsForm.baseUrl.value = settings.baseUrl || "";
  settingsForm.llmModel.value = settings.llmModel || "";
  settingsForm.apiKey.value = settings.apiKey || "";
  settingsForm.remember.checked = Boolean(settings.remember);
}
fillSettingsForm();
settingsForm.addEventListener("submit", (e) => {
  e.preventDefault();
  settings.baseUrl = settingsForm.baseUrl.value.trim() || "https://api.openai.com/v1";
  settings.llmModel = settingsForm.llmModel.value.trim() || "gpt-4o-mini";
  settings.apiKey = settingsForm.apiKey.value.trim();
  settings.remember = settingsForm.remember.checked;
  persistSettings();
  refreshModePill();
  document.getElementById("settings-status").textContent = hasKey()
    ? "Saved. Enhance is available. The key is not written into the project export."
    : "Saved. Still in template mode.";
});
document.getElementById("clear-settings").addEventListener("click", () => {
  settings.apiKey = "";
  settings.remember = false;
  settingsForm.apiKey.value = "";
  settingsForm.remember.checked = false;
  persistSettings();
  refreshModePill();
  document.getElementById("settings-status").textContent = "Key cleared.";
});

async function boot() {
  state = loadLocal();
  try {
    const session = await fetch("/api/session");
    if (session.ok) {
      const data = await session.json();
      serverToken = data.token || "";
      const res = await fetch("/api/v1/workspace", { headers: { Authorization: "Bearer " + serverToken } });
      if (res.ok) {
        state = { ...emptyState(), ...await res.json() };
        useServer = true;
        persistLocal();
      }
    }
  } catch { /* local only */ }
  refreshModePill();
  renderChrome();
  renderLibrary();
  showView("studio");
}

boot();
