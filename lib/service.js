/* Operations shared by the UI's server, the HTTP API, and the MCP server. */

import { GRAYPLATE_LIBRARY } from "./library.js";
import {
  buildGeneratorPrompt,
  buildSheetPrompt,
  buildFilmmakerPlan,
  diagnoseGeneration,
  systemPromptFor,
  modelTip,
  parseRefs
} from "./templates.js";
import { applyAdPreset, listAdPresets } from "./ad.js";
import { getGuide } from "./guides.js";
import {
  activeProject,
  attachConsistency,
  consistencyLock,
  createProject,
  deletePlate,
  deletePromptRecord,
  exportBundle,
  importBundle,
  listPlates,
  movePlate,
  publicPlate,
  resolvePlates,
  savePlate,
  savePromptRecord,
  setActiveProject,
  slugTag,
  toggleFavorite,
  updateProject
} from "./model.js";

function refsFromPlates(plates, extra) {
  const tags = plates.map((p) => p.tag || slugTag(p.name));
  const more = parseRefs(extra).filter((t) => !tags.includes(t));
  return [...tags, ...more].join(", ");
}

export function higgsfieldHandoff({ model, aspect, duration, prompt, plates, output }) {
  const name = model || "Seedance 2.5";
  const seedance = /seedance/i.test(name);
  return {
    platform: "higgsfield",
    model: name,
    output: output || "video",
    pastePrompt: prompt,
    referenceOrder: plates.map((p, i) => ({
      image: i + 1,
      tag: p.tag || slugTag(p.name),
      kind: p.kind,
      name: p.name,
      job: p.kind === "character"
        ? "identity and wardrobe only"
        : p.kind === "location"
          ? "place only, and only in shots set there"
          : p.kind === "brand"
            ? "exact mark only"
            : "object identity only"
    })),
    suggestedSettings: {
      aspectRatio: aspect || "16:9",
      durationSeconds: output === "image" ? null : Number(duration) || null,
      draftFirst: true,
      draftNote: seedance
        ? "Run Seedance 2.5 Draft at 480p first. Judge motion, then rerender or upscale the keeper. Seedance always generates audio, so the AUDIO block is required."
        : "Draft at the lowest resolution. Check the credit cost before the final.",
      audio: seedance ? "on, controlled by the AUDIO block" : "only if the prompt has an AUDIO block"
    },
    approval: "Do not call Higgsfield or Seedance until a person has approved this prompt and the credit estimate."
  };
}

export function prepareGeneration(state, input = {}) {
  const data = applyAdPreset({ ...input });
  if (!data.output) data.output = "video";
  if (!data.model) data.model = "Seedance 2.5";
  if (!data.style) data.style = "photoreal";
  if (!data.aspect) data.aspect = "16:9";
  if (data.duration == null || data.duration === "") data.duration = 10;
  if (!String(data.idea || "").trim()) return { error: "prepare_generation needs an idea." };
  const plates = resolvePlates(state, input);
  data.refs = refsFromPlates(plates, data.refs || "");
  let prompt = buildGeneratorPrompt(data);
  if (data.adNote) prompt = "AD FORMAT: " + data.adNote + "\n\n" + prompt;
  prompt = attachConsistency(prompt, plates);
  return {
    result: {
      mode: "template",
      prompt,
      consistencyNotes: consistencyLock(plates),
      plates: plates.map(publicPlate),
      modelNote: modelTip(data.model),
      adFormat: data.adFormat || null,
      handoff: higgsfieldHandoff({
        model: data.model,
        aspect: data.aspect,
        duration: data.duration,
        prompt,
        plates,
        output: data.output
      }),
      systemPrompt: systemPromptFor("generator")
    }
  };
}

export function planShots(state, input = {}) {
  const data = applyAdPreset({ ...input });
  if (!data.genre) data.genre = "Ad / commercial";
  if (!data.model) data.model = "Seedance 2.5";
  if (!data.aspect) data.aspect = "9:16";
  data.runtime = Number(data.runtime || data.duration || 15);
  if (!data.shots) data.shots = 5;
  if (!String(data.idea || "").trim()) return { error: "plan_shots needs an idea." };
  const plates = resolvePlates(state, input);
  data.cast = refsFromPlates(plates, data.cast || data.refs || "");
  data.runtime = data.runtime || data.duration || 15;
  const plan = attachConsistency(buildFilmmakerPlan(data), plates);
  return {
    result: {
      mode: "template",
      plan,
      consistencyNotes: consistencyLock(plates),
      plates: plates.map(publicPlate),
      modelNote: modelTip(data.model),
      handoff: higgsfieldHandoff({
        model: data.model,
        aspect: data.aspect,
        duration: data.runtime,
        prompt: plan,
        plates,
        output: "video"
      })
    }
  };
}

export function makeSheet(state, input = {}) {
  const kind = input.kind || "character";
  const data = {
    kind,
    name: input.name,
    desc: input.description || input.desc,
    art: input.art || (kind === "brand" ? "product" : "photoreal"),
    customStyle: input.customStyle || "",
    headless: input.headless !== false,
    noText: input.noText !== false,
    openFloor: Boolean(input.openFloor) || kind === "location",
    spelling: input.spelling || "",
    states: input.states || ""
  };
  if (!String(data.name || "").trim() || !String(data.desc || "").trim()) {
    return { error: "make_sheet needs a name and a description." };
  }
  const prompt = buildSheetPrompt(data);
  const save = input.save !== false;
  if (!save) {
    return { result: { mode: "template", prompt, saved: false, tag: slugTag(data.name) } };
  }
  const saved = savePlate(state, { ...input, kind, description: data.desc, prompt, tag: slugTag(data.name) });
  if (saved.error) return saved;
  return {
    state: saved.state,
    result: {
      mode: "template",
      prompt,
      saved: true,
      plate: publicPlate(saved.result),
      handoff: higgsfieldHandoff({
        model: input.model || "GPT Image 2.5",
        aspect: "16:9",
        prompt,
        plates: [saved.result],
        output: "image"
      })
    }
  };
}

export function diagnose(input = {}) {
  if (!String(input.asked || "").trim() || !String(input.got || "").trim()) {
    return { error: "diagnose_generation needs asked and got." };
  }
  const text = diagnoseGeneration(input);
  return {
    result: {
      mode: "template",
      diagnosis: text,
      handoff: {
        platform: "higgsfield",
        nextStep: "Change one variable, draft cheaply, and call prepare_generation again before spending on a final."
      }
    }
  };
}

export function searchPrompts(state, input = {}) {
  const q = String(input.query || input.q || "").trim().toLowerCase();
  const category = String(input.category || "").trim().toLowerCase();
  const favoritesOnly = Boolean(input.favoritesOnly || input.favorites);
  const saved = state.savedPrompts.map((p) => ({ ...p, saved: true, favorite: Boolean(p.favorite) }));
  const starters = GRAYPLATE_LIBRARY.map((p) => ({
    ...p,
    saved: false,
    favorite: state.favorites.includes(p.id)
  }));
  const items = [...saved, ...starters].filter((p) => {
    if (category && String(p.category).toLowerCase() !== category) return false;
    if (favoritesOnly && !p.favorite) return false;
    if (!q) return true;
    return (p.title + " " + p.category + " " + (p.tags || []).join(" ") + " " + p.prompt).toLowerCase().includes(q);
  });
  const limit = Math.min(Number(input.limit) || 20, 50);
  return {
    result: {
      count: items.length,
      prompts: items.slice(0, limit).map((p) => ({
        id: p.id,
        title: p.title,
        category: p.category,
        tags: p.tags || [],
        favorite: Boolean(p.favorite),
        saved: Boolean(p.saved),
        technique: p.technique || null,
        prompt: p.prompt
      }))
    }
  };
}

export function guidesIndex(parsed) {
  return {
    result: {
      title: "Grayplate playbook",
      intro: parsed.intro,
      sections: parsed.sections.map((s) => ({ id: s.id, title: s.title }))
    }
  };
}

export function readGuide(parsed, input = {}) {
  const q = input.id || input.query || input.section || "index";
  return { result: getGuide(parsed, q) };
}

export function dispatch(state, name, args = {}, parsedPlaybook) {
  switch (name) {
    case "prepare_generation":
      return prepareGeneration(state, args);
    case "plan_shots":
      return planShots(state, args);
    case "make_sheet":
      return makeSheet(state, args);
    case "diagnose_generation":
      return diagnose(args);
    case "search_prompts":
      return searchPrompts(state, args);
    case "get_guide":
      return readGuide(parsedPlaybook, args);
    case "list_guides":
      return guidesIndex(parsedPlaybook);
    case "list_ad_presets":
      return { result: { presets: listAdPresets() } };
    case "save_plate":
      return savePlate(state, args);
    case "save_character":
      return makeSheet(state, { ...args, kind: "character", save: true });
    case "list_characters":
      return { result: { characters: listPlates(state, { ...args, kind: "character", projectId: args.projectId || "all" }) } };
    case "save_brand_asset":
      return makeSheet(state, { ...args, kind: "brand", save: true });
    case "list_brand_assets":
      return { result: { brandAssets: listPlates(state, { ...args, kind: "brand", projectId: args.projectId || "all" }) } };
    case "list_plates":
      return { result: { plates: listPlates(state, { projectId: args.projectId || "all", kind: args.kind }) } };
    case "delete_plate":
      return deletePlate(state, args.id);
    case "move_plate":
      return movePlate(state, args.id, args.direction);
    case "save_prompt":
      return savePromptRecord(state, args);
    case "delete_prompt":
      return deletePromptRecord(state, args.id);
    case "toggle_favorite":
      return toggleFavorite(state, args.id);
    case "create_project":
      return createProject(state, args);
    case "update_project":
      return updateProject(state, args);
    case "set_active_project":
      return setActiveProject(state, args.id);
    case "list_projects":
      return {
        result: {
          activeProjectId: state.activeProjectId,
          projects: state.projects,
          active: activeProject(state)
        }
      };
    case "export_workspace":
      return { result: exportBundle(state, { projectId: args.projectId }) };
    case "import_workspace":
      return importBundle(state, args.bundle || args, args.mode || "merge");
    case "get_workspace":
      return { result: publicWorkspace(state) };
    default:
      return { error: "Unknown operation: " + name };
  }
}

export function publicWorkspace(state) {
  return {
    version: state.version,
    activeProjectId: state.activeProjectId,
    projects: state.projects,
    plates: state.plates.map(publicPlate),
    savedPrompts: state.savedPrompts,
    favorites: state.favorites
  };
}

export const TOOL_DEFS = [
  tool("prepare_generation", "Build a Higgsfield/Seedance prompt from an idea plus saved characters and brand assets. Call this before any Higgsfield or Seedance generation. Returns pastePrompt, reference order, consistency notes, and draft settings.", {
    idea: { type: "string", description: "Plain-language idea for the ad or shot." },
    model: { type: "string", description: "Target model. Default Seedance 2.5." },
    output: { type: "string", enum: ["video", "image"] },
    adFormat: { type: "string", description: "ugc-selfie, meta-feed, meta-reels, meta-square, or meta-feed-still." },
    style: { type: "string" },
    aspect: { type: "string", description: "16:9, 9:16, 4:5, 1:1, 4:3, 21:9." },
    duration: { type: "number" },
    dialogue: { type: "string", description: "One speaker line per line, as Name: words." },
    rules: { type: "string", description: "World rules the model must obey in every shot." },
    firstFrame: { type: "string" },
    constraints: { type: "string" },
    characterIds: { type: "array", items: { type: "string" } },
    brandAssetIds: { type: "array", items: { type: "string" } },
    characters: { type: "array", items: { type: "string" }, description: "Character or asset names to lock." },
    refs: { type: "string", description: "Extra @tags." }
  }, ["idea"]),
  tool("plan_shots", "Break an idea into a shot plan. Each shot carries the same character and brand consistency notes.", {
    idea: { type: "string" },
    genre: { type: "string" },
    runtime: { type: "number" },
    shots: { type: "number" },
    aspect: { type: "string" },
    model: { type: "string" },
    adFormat: { type: "string" },
    beats: { type: "string" },
    characterIds: { type: "array", items: { type: "string" } },
    characters: { type: "array", items: { type: "string" } }
  }, ["idea"]),
  tool("make_sheet", "Write a character, prop, location, or brand sheet prompt and save it for every bot.", {
    kind: { type: "string", enum: ["character", "prop", "location", "brand"] },
    name: { type: "string" },
    description: { type: "string" },
    art: { type: "string" },
    spelling: { type: "string" },
    states: { type: "string" },
    headless: { type: "boolean" },
    openFloor: { type: "boolean" },
    save: { type: "boolean" }
  }, ["kind", "name", "description"]),
  tool("diagnose_generation", "Explain a failed Higgsfield or Seedance result and rewrite the ask.", {
    asked: { type: "string" },
    got: { type: "string" },
    model: { type: "string" },
    sheet: { type: "string", enum: ["no", "yes", "soul"] },
    firstTry: { type: "string", enum: ["yes", "draft"] },
    settings: { type: "string" }
  }, ["asked", "got"]),
  tool("search_prompts", "Search the original prompt library and prompts saved in this workspace.", {
    query: { type: "string" },
    category: { type: "string" },
    favoritesOnly: { type: "boolean" },
    limit: { type: "number" }
  }, []),
  tool("get_guide", "Read a playbook section by id or search words. Use id 'index' to list sections.", {
    id: { type: "string" },
    query: { type: "string" }
  }, []),
  tool("save_character", "Save a shared character sheet the three ad bots can reuse.", {
    name: { type: "string" },
    description: { type: "string" },
    art: { type: "string" },
    spelling: { type: "string" }
  }, ["name", "description"]),
  tool("list_characters", "List shared characters.", { projectId: { type: "string" } }, []),
  tool("save_brand_asset", "Save a shared brand mark, spelling, and colors.", {
    name: { type: "string" },
    description: { type: "string" },
    spelling: { type: "string" }
  }, ["name", "description"]),
  tool("list_brand_assets", "List shared brand assets.", { projectId: { type: "string" } }, [])
];

function tool(name, description, properties, required) {
  return {
    name,
    description,
    inputSchema: { type: "object", properties, required, additionalProperties: true }
  };
}
