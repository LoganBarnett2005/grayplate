import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  buildGeneratorPrompt,
  buildSheetPrompt,
  buildFilmmakerPlan,
  diagnoseGeneration
} from "../lib/templates.js";
import { GRAYPLATE_LIBRARY } from "../lib/library.js";
import { parsePlaybook, getGuide } from "../lib/guides.js";
import { applyAdPreset } from "../lib/ad.js";
import {
  emptyState,
  exportBundle,
  importBundle,
  savePlate,
  toggleFavorite
} from "../lib/model.js";
import { prepareGeneration, planShots, makeSheet, searchPrompts } from "../lib/service.js";
import { handleChat } from "../lib/proxy.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

test("generator carries world rules, first frame, dialogue lock, and aspect staging", () => {
  const text = buildGeneratorPrompt({
    idea: "A courier crosses a market.",
    output: "video",
    model: "Seedance 2.5",
    style: "photoreal",
    aspect: "9:16",
    duration: 15,
    rules: "Every stall umbrella is blue.",
    firstFrame: "She is already mid-stride.",
    dialogue: 'Nia: "Left at the fountain."',
    constraints: "No rain."
  });
  assert.match(text, /WORLD RULES/);
  assert.match(text, /Every stall umbrella is blue/);
  assert.match(text, /FIRST FRAME: She is already mid-stride/);
  assert.match(text, /Nothing is spoken outside these quoted lines/);
  assert.match(text, /STAGING FOR 9:16/);
  assert.match(text, /Seedance 2\.5/);
  assert.match(text, /MODEL NOTE/);
  assert.match(text, /No rain/);
});

test("sheet maker covers states, spelling, empty locations, and brand plates", () => {
  const prop = buildSheetPrompt({
    kind: "prop",
    name: "Linden tin",
    desc: "A square tea tin.",
    states: "lid off, tea pouring",
    spelling: "L I N D E N"
  });
  assert.match(prop, /STATES TO SHOW/);
  assert.match(prop, /lid off, tea pouring/);
  assert.match(prop, /L I N D E N/);
  const place = buildSheetPrompt({ kind: "location", name: "Night bakery", desc: "A narrow shop.", openFloor: true });
  assert.match(place, /EMPTY of people/);
  assert.match(place, /open floor|empty floor/i);
  const brand = buildSheetPrompt({ kind: "brand", name: "North Lamp", desc: "A simple lamp mark.", spelling: "N O R T H" });
  assert.match(brand, /BRAND PLATE/);
  assert.match(brand, /N O R T H/);
});

test("filmmaker plan chains parts and the doctor knows the newer failure modes", () => {
  const plan = buildFilmmakerPlan({
    idea: "A short ad for a tin of tea.",
    genre: "Ad / commercial",
    runtime: 15,
    shots: 4,
    aspect: "4:5",
    model: "Seedance 2.5"
  });
  assert.match(plan, /SHOT 1/);
  assert.match(plan, /SHOT 4/);
  assert.match(plan, /last frame/);
  assert.match(plan, /480p/);
  const diagnosis = diagnoseGeneration({
    asked: "A selfie review.",
    got: "She covers her mouth with the tin, a bystander looks into the camera, and the label is misspelled. It also drew an Instagram app screen.",
    model: "Kling 4.0",
    sheet: "no",
    firstTry: "yes"
  });
  assert.match(diagnosis, /mouth/);
  assert.match(diagnosis, /lens/);
  assert.match(diagnosis, /letter by letter|product/i);
  assert.match(diagnosis, /aspect ratio/);
  assert.match(diagnosis, /Kling/);
  assert.match(diagnosis, /text-only|sheet/i);
});

test("library is the original 66 and does not contain the public verbatim prompts", () => {
  assert.equal(GRAYPLATE_LIBRARY.length, 66);
  const ids = new Set(GRAYPLATE_LIBRARY.map((p) => p.id));
  assert.equal(ids.size, 66);
  const blob = JSON.stringify(GRAYPLATE_LIBRARY);
  for (const stolen of [
    "A single horizontal studio reference sheet",
    "MEDICAL CLINIC",
    "cherry red 1959",
    "Salt Crown",
    "sk-proj-"
  ]) {
    assert.equal(blob.includes(stolen), false, stolen);
  }
});

test("playbook sections are readable by id and search", () => {
  const parsed = parsePlaybook(readFileSync(path.join(root, "docs", "playbook.md"), "utf8"));
  assert.ok(parsed.sections.length >= 8);
  const ads = getGuide(parsed, "ad-and-ugc-formulas");
  assert.match(ads.markdown, /UGC selfie/);
  assert.match(ads.markdown, /Meta|end card|voiceover/i);
  const found = getGuide(parsed, "lip sync");
  assert.ok(found.sections ? found.sections.length >= 1 : /lip sync/i.test(found.markdown));
});

test("prepare_generation locks saved characters and uses Meta defaults", () => {
  let state = emptyState();
  const saved = savePlate(state, {
    kind: "character",
    name: "Nia Cole",
    description: "Early 30s, silver ear cuff, rust coat.",
    prompt: "sheet"
  });
  state = saved.state;
  const preset = applyAdPreset({ idea: "She recommends the tea.", adFormat: "meta-feed" });
  assert.equal(preset.aspect, "4:5");
  assert.equal(preset.model, "Seedance 2.5");
  const out = prepareGeneration(state, {
    idea: "She recommends the tea.",
    adFormat: "meta-feed",
    characterIds: [saved.result.id]
  });
  assert.equal(out.result.mode, "template");
  assert.match(out.result.prompt, /@nia_cole/);
  assert.match(out.result.prompt, /CONSISTENCY LOCK/);
  assert.match(out.result.prompt, /Do not re-describe/);
  assert.equal(out.result.handoff.platform, "higgsfield");
  assert.equal(out.result.handoff.referenceOrder[0].image, 1);
  assert.match(out.result.handoff.suggestedSettings.draftNote, /480p/);
  assert.match(out.result.handoff.pastePrompt, /4:5|STAGING FOR 4:5/);
});

test("plan, sheet save, search, and export omit secrets", () => {
  let state = emptyState();
  const sheet = makeSheet(state, { kind: "brand", name: "North Lamp", description: "A lamp in a circle.", spelling: "N O R T H" });
  state = sheet.state;
  assert.equal(sheet.result.plate.kind, "brand");
  const plan = planShots(state, { idea: "Show the lamp turning on.", characters: ["North Lamp"], shots: 3, runtime: 12 });
  assert.match(plan.result.plan, /@north_lamp/);
  assert.match(plan.result.plan, /CONSISTENCY LOCK/);
  const found = searchPrompts(state, { query: "botanist" });
  assert.ok(found.result.prompts.some((p) => p.id === "sheet-botanist"));
  const fav = toggleFavorite(state, "sheet-botanist");
  const bundle = exportBundle(fav.state);
  assert.equal(JSON.stringify(bundle).includes("apiKey"), false);
  assert.equal(bundle.app, "grayplate");
  const merged = importBundle(emptyState(), bundle, "replace");
  assert.equal(merged.state.plates.length, 1);
  assert.equal(merged.state.favorites.includes("sheet-botanist"), true);
});

test("chat proxy rejects a missing key and scrubs a leaked key", async () => {
  const missing = await handleChat({ baseUrl: "https://example.com/v1", messages: [{ role: "user", content: "hi" }] });
  assert.equal(missing.status, 400);
  const secret = "sk-test-secret-value";
  const leaked = await handleChat({
    baseUrl: "https://example.com/v1",
    apiKey: secret,
    model: "gpt-4o-mini",
    messages: [{ role: "user", content: "hi" }]
  }, {
    fetchImpl: async () => ({
      ok: false,
      status: 401,
      text: async () => "bad key " + secret
    })
  });
  assert.equal(leaked.status, 502);
  assert.equal(JSON.stringify(leaked).includes(secret), false);
  const local = await handleChat({
    baseUrl: "http://169.254.1.1/v1",
    apiKey: secret,
    messages: [{ role: "user", content: "hi" }]
  });
  assert.equal(local.status, 400);
});
