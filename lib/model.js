/* Pure workspace state. The browser, the HTTP API, and MCP all call these
   functions. Nothing here touches disk or the network. */

export const SCHEMA_VERSION = 1;

export function uid(prefix) {
  return prefix + "_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export function nowIso() {
  return new Date().toISOString();
}

export function emptyState() {
  const project = {
    id: uid("prj"),
    name: "Shared brand",
    style: "product",
    aspect: "9:16",
    model: "Seedance 2.5",
    notes: "Characters and brand assets the ad bots share.",
    createdAt: nowIso(),
    updatedAt: nowIso()
  };
  return {
    version: SCHEMA_VERSION,
    activeProjectId: project.id,
    projects: [project],
    plates: [],
    savedPrompts: [],
    favorites: []
  };
}

export function slugTag(name) {
  const s = String(name || "").trim().toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
  return "@" + (s || "subject");
}

function touchProject(state, projectId) {
  return {
    ...state,
    projects: state.projects.map((p) => p.id === projectId ? { ...p, updatedAt: nowIso() } : p)
  };
}

export function activeProject(state) {
  return state.projects.find((p) => p.id === state.activeProjectId) || state.projects[0] || null;
}

export function createProject(state, input = {}) {
  const project = {
    id: uid("prj"),
    name: String(input.name || "Untitled project").trim() || "Untitled project",
    style: input.style || "photoreal",
    aspect: input.aspect || "16:9",
    model: input.model || "Seedance 2.5",
    notes: String(input.notes || ""),
    createdAt: nowIso(),
    updatedAt: nowIso()
  };
  return {
    state: { ...state, projects: [...state.projects, project], activeProjectId: project.id },
    result: project
  };
}

export function updateProject(state, input) {
  const id = input.id || state.activeProjectId;
  const current = state.projects.find((p) => p.id === id);
  if (!current) return { state, error: "No project with that id." };
  const next = {
    ...current,
    name: input.name != null ? String(input.name).trim() || current.name : current.name,
    style: input.style || current.style,
    aspect: input.aspect || current.aspect,
    model: input.model || current.model,
    notes: input.notes != null ? String(input.notes) : current.notes,
    updatedAt: nowIso()
  };
  return {
    state: { ...state, projects: state.projects.map((p) => p.id === id ? next : p) },
    result: next
  };
}

export function setActiveProject(state, id) {
  if (!state.projects.some((p) => p.id === id)) return { state, error: "No project with that id." };
  return { state: { ...state, activeProjectId: id }, result: { activeProjectId: id } };
}

function plateFromInput(input, projectId, order) {
  const kind = input.kind || "character";
  const name = String(input.name || "").trim();
  return {
    id: input.id || uid("plt"),
    projectId,
    kind,
    name,
    tag: input.tag ? (String(input.tag).startsWith("@") ? String(input.tag) : slugTag(input.tag)) : slugTag(name),
    description: String(input.description || input.desc || ""),
    art: input.art || "photoreal",
    customStyle: String(input.customStyle || ""),
    headless: input.headless !== false && kind === "character",
    noText: input.noText !== false,
    openFloor: Boolean(input.openFloor),
    spelling: String(input.spelling || ""),
    states: String(input.states || ""),
    prompt: String(input.prompt || ""),
    order,
    createdAt: input.createdAt || nowIso(),
    updatedAt: nowIso()
  };
}

export function savePlate(state, input) {
  const projectId = input.projectId || state.activeProjectId;
  if (!state.projects.some((p) => p.id === projectId)) return { state, error: "Save the plate on a project that exists." };
  if (!String(input.name || "").trim()) return { state, error: "A plate needs a name." };
  const existing = input.id ? state.plates.find((p) => p.id === input.id) : null;
  const order = existing ? existing.order : (state.plates.reduce((m, p) => Math.max(m, p.order || 0), 0) + 1);
  const plate = plateFromInput({ ...existing, ...input, createdAt: existing && existing.createdAt }, projectId, order);
  const plates = existing
    ? state.plates.map((p) => p.id === plate.id ? plate : p)
    : [...state.plates, plate];
  return { state: touchProject({ ...state, plates }, projectId), result: plate };
}

export function deletePlate(state, id) {
  if (!state.plates.some((p) => p.id === id)) return { state, error: "No plate with that id." };
  return { state: { ...state, plates: state.plates.filter((p) => p.id !== id) }, result: { deleted: id } };
}

export function movePlate(state, id, direction) {
  const plate = state.plates.find((p) => p.id === id);
  if (!plate) return { state, error: "No plate with that id." };
  const siblings = state.plates
    .filter((p) => p.projectId === plate.projectId)
    .slice()
    .sort((a, b) => a.order - b.order);
  const index = siblings.findIndex((p) => p.id === id);
  const swapWith = siblings[index + (direction < 0 ? -1 : 1)];
  if (!swapWith) return { state, result: plate };
  const plates = state.plates.map((p) => {
    if (p.id === plate.id) return { ...p, order: swapWith.order };
    if (p.id === swapWith.id) return { ...p, order: plate.order };
    return p;
  });
  return { state: { ...state, plates }, result: { id, order: swapWith.order } };
}

export function listPlates(state, filter = {}) {
  const projectId = filter.projectId === "all" ? null : (filter.projectId || null);
  return state.plates
    .filter((p) => (projectId ? p.projectId === projectId : true))
    .filter((p) => (filter.kind ? p.kind === filter.kind : true))
    .slice()
    .sort((a, b) => a.order - b.order)
    .map(publicPlate);
}

export function publicPlate(p) {
  return {
    id: p.id,
    projectId: p.projectId,
    kind: p.kind,
    name: p.name,
    tag: p.tag,
    description: p.description,
    art: p.art,
    customStyle: p.customStyle || "",
    headless: p.headless !== false,
    noText: p.noText !== false,
    openFloor: Boolean(p.openFloor),
    spelling: p.spelling || "",
    states: p.states || "",
    prompt: p.prompt || "",
    order: p.order
  };
}

export function savePromptRecord(state, input) {
  const text = String(input.prompt || "").trim();
  if (!text) return { state, error: "Nothing to save." };
  const record = {
    id: uid("prm"),
    projectId: input.projectId || state.activeProjectId,
    title: String(input.title || "Saved prompt").slice(0, 140),
    category: input.category || "Saved",
    tags: Array.isArray(input.tags) ? input.tags.map(String) : ["saved"],
    prompt: text,
    sourceTool: input.sourceTool || "saved",
    favorite: Boolean(input.favorite),
    createdAt: nowIso()
  };
  return {
    state: { ...state, savedPrompts: [record, ...state.savedPrompts].slice(0, 200) },
    result: record
  };
}

export function deletePromptRecord(state, id) {
  if (!state.savedPrompts.some((p) => p.id === id)) return { state, error: "No saved prompt with that id." };
  return {
    state: { ...state, savedPrompts: state.savedPrompts.filter((p) => p.id !== id) },
    result: { deleted: id }
  };
}

export function toggleFavorite(state, id) {
  const saved = state.savedPrompts.find((p) => p.id === id);
  if (saved) {
    const next = { ...saved, favorite: !saved.favorite };
    return {
      state: { ...state, savedPrompts: state.savedPrompts.map((p) => p.id === id ? next : p) },
      result: { id, favorite: next.favorite }
    };
  }
  const favorites = state.favorites.includes(id)
    ? state.favorites.filter((x) => x !== id)
    : [...state.favorites, id];
  return { state: { ...state, favorites }, result: { id, favorite: favorites.includes(id) } };
}

export function exportBundle(state, { projectId } = {}) {
  const projects = projectId ? state.projects.filter((p) => p.id === projectId) : state.projects;
  const ids = new Set(projects.map((p) => p.id));
  return {
    app: "grayplate",
    version: SCHEMA_VERSION,
    exportedAt: nowIso(),
    projects,
    plates: state.plates.filter((p) => !projectId || ids.has(p.projectId)),
    savedPrompts: state.savedPrompts.filter((p) => !projectId || ids.has(p.projectId)),
    favorites: state.favorites
  };
}

export function importBundle(state, raw, mode = "merge") {
  if (!raw || typeof raw !== "object") return { state, error: "Import needs a JSON object." };
  if (raw.app && raw.app !== "grayplate") return { state, error: "That file is not a Grayplate export." };
  if (!Array.isArray(raw.projects) || !Array.isArray(raw.plates) || !Array.isArray(raw.savedPrompts)) {
    return { state, error: "Import is missing projects, plates, or savedPrompts." };
  }
  if (mode === "replace") {
    const base = emptyState();
    const next = {
      ...base,
      projects: raw.projects,
      plates: raw.plates,
      savedPrompts: raw.savedPrompts,
      favorites: Array.isArray(raw.favorites) ? raw.favorites : [],
      activeProjectId: raw.projects[0] ? raw.projects[0].id : base.activeProjectId
    };
    if (!next.projects.length) return { state, error: "Replace import needs at least one project." };
    return { state: next, result: { mode: "replace", projects: next.projects.length, plates: next.plates.length } };
  }
  const knownProjects = new Set(state.projects.map((p) => p.id));
  const knownPlates = new Set(state.plates.map((p) => p.id));
  const knownPrompts = new Set(state.savedPrompts.map((p) => p.id));
  const projects = [...state.projects, ...raw.projects.filter((p) => p && p.id && !knownProjects.has(p.id))];
  const plates = [...state.plates, ...raw.plates.filter((p) => p && p.id && !knownPlates.has(p.id))];
  const savedPrompts = [...raw.savedPrompts.filter((p) => p && p.id && !knownPrompts.has(p.id)), ...state.savedPrompts];
  const favorites = [...new Set([...state.favorites, ...(raw.favorites || [])])];
  return {
    state: { ...state, projects, plates, savedPrompts, favorites },
    result: { mode: "merge", projects: projects.length, plates: plates.length }
  };
}

export function resolvePlates(state, input = {}) {
  const wantedIds = new Set([...(input.characterIds || []), ...(input.plateIds || []), ...(input.brandAssetIds || [])]);
  const names = new Set((input.characters || input.names || []).map((n) => String(n).trim().toLowerCase()).filter(Boolean));
  const tagList = String(input.refs || input.tags || input.cast || "")
    .split(/[,\s]+/)
    .map((t) => t.trim())
    .filter(Boolean)
    .map((t) => t.startsWith("@") ? t.toLowerCase() : "@" + t.toLowerCase());
  const chosen = [];
  const push = (plate) => {
    if (plate && !chosen.some((p) => p.id === plate.id)) chosen.push(plate);
  };
  for (const id of wantedIds) push(state.plates.find((p) => p.id === id));
  for (const tag of tagList) {
    push(state.plates.find((p) => String(p.tag || "").toLowerCase() === tag));
  }
  if (names.size) {
    for (const plate of state.plates) {
      if (names.has(String(plate.name || "").trim().toLowerCase())) push(plate);
    }
  }
  const kindOrder = { character: 0, brand: 1, prop: 2, location: 3 };
  chosen.sort((a, b) => (kindOrder[a.kind] ?? 9) - (kindOrder[b.kind] ?? 9) || a.order - b.order);
  return chosen;
}

export function consistencyLock(plates) {
  if (!plates.length) return "";
  const lines = plates.map((p, i) => {
    const tag = p.tag || slugTag(p.name);
    const blurb = String(p.description || "").replace(/\s+/g, " ").trim().slice(0, 200);
    const image = `image ${i + 1} = ${tag}`;
    if (p.kind === "brand") {
      return `${image} is the brand mark "${p.name}". Use that exact mark. ${p.spelling ? "Spelling: " + p.spelling + "." : ""} Do not invent a second logo. ${blurb}`;
    }
    if (p.kind === "prop") {
      return `${image} is the prop "${p.name}". Materials, color, and silhouette stay identical. ${p.states ? "States on the sheet: " + p.states + "." : ""} ${blurb}`;
    }
    if (p.kind === "location") {
      return `${image} is the location "${p.name}". Architecture and set dressing stay identical. Call this plate only in shots that happen there. ${blurb}`;
    }
    return `${image} is the character "${p.name}". Match face, body, and wardrobe from that plate only. Do not re-describe or redesign the face. ${blurb}`;
  });
  return "CONSISTENCY LOCK:\n" + lines.join("\n");
}

export function attachConsistency(prompt, plates) {
  const lock = consistencyLock(plates);
  if (!lock) return prompt;
  if (prompt.includes("\nCONSISTENCY:")) return prompt.replace("\nCONSISTENCY:", "\n" + lock + "\n\nCONSISTENCY:");
  return prompt + "\n\n" + lock;
}
