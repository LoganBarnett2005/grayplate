/* Offline template builders. Original wording. Methods follow publicly
   described Higgsfield workflows (visible action, named cameras, texture,
   anchors, negatives, multi-view plates) without copying anyone's packed or
   published prompt text into the outputs. */

const STYLE_LINES = {
  photoreal: "Photoreal live-action look, natural skin and fabric texture, fine photographic grain, no plastic sheen, no CGI smoothness.",
  cinematic: "Cinematic live-action drama, motivated practical lighting, shallow-to-moderate depth of field, filmic contrast, natural grain.",
  documentary: "Observational documentary feel, available light, modest handheld instability only when named, no glossy commercial grade.",
  anime: "Premium 2D anime, crisp line art, controlled cel shading, consistent character design across every shot, no live-action photorealism.",
  cartoon: "Stylized 2D cartoon with a stable line weight and a limited palette, consistent character and prop design, no sudden style drift.",
  stopmotion: "Tactile stop-motion look, visible material craft (clay, wood, cloth, or paper as appropriate), slight handmade irregularity, no slick CGI.",
  product: "Clean commercial product photography/video, accurate materials, controlled studio or location light, logo and label only if explicitly requested."
};

const CAMERA_CYCLE = [
  ["WIDE ESTABLISHING", "static wide, camera locked off unless noted"],
  ["MEDIUM", "gentle push-in, keep the horizon level"],
  ["CLOSE-UP", "static close-up, eyes sharp, no snap-zoom"],
  ["TRACKING", "smooth lateral or follow track, no roll"],
  ["INSERT", "tight insert on the key object or hands, camera locked"],
  ["OVERHEAD", "high angle, almost top-down, slow and stable"],
  ["HANDHELD FOLLOW", "intentional handheld follow, natural micro-shake only"],
  ["PAN", "pure horizontal pan, no tilt and no zoom"]
];

function clean(s) {
  return String(s || "").replace(/\s+/g, " ").trim();
}

function lines(s) {
  return String(s || "").split(/\n+/).map((x) => x.trim()).filter(Boolean);
}

function parseRefs(s) {
  return clean(s)
    .split(/[,\s]+/)
    .map((t) => t.trim())
    .filter(Boolean)
    .map((t) => (t.startsWith("@") ? t : "@" + t.replace(/^@/, "")));
}

function splitIdeaIntoBeats(idea, n) {
  const text = clean(idea);
  const sentences = text.split(/(?<=[.!?])\s+/).filter(Boolean);
  if (sentences.length >= n) return sentences.slice(0, n);
  if (sentences.length === 1) {
    // Invent structural beats from one idea without inventing plot facts.
    const templates = [
      "Open on the place and the situation as described.",
      "Move closer to the main person or object and show what they are doing.",
      "Hold on the decisive action or change in the idea.",
      "React: a look, a decision, or a small consequence.",
      "Close on a clear ending image that still belongs to the same idea."
    ];
    const out = [];
    for (let i = 0; i < n; i++) {
      const extra = sentences[0] && i === Math.min(2, n - 1) ? " " + sentences[0] : "";
      out.push(templates[i % templates.length] + extra);
    }
    return out;
  }
  const out = [];
  for (let i = 0; i < n; i++) {
    out.push(sentences[i % sentences.length]);
  }
  return out;
}

function evenTimecodes(total, n) {
  const t = Number(total) || 10;
  const parts = [];
  let start = 0;
  const base = Math.floor(t / n);
  let rem = t - base * n;
  for (let i = 0; i < n; i++) {
    const len = base + (i < rem ? 1 : 0) || 1;
    const end = Math.min(t, start + len);
    parts.push({ start, end, len: end - start });
    start = end;
  }
  return parts;
}

function refBlock(refs) {
  if (!refs.length) return "";
  const numbered = refs.map((r, i) => `image ${i + 1} is ${r}`).join("; ");
  return `REFERENCES: Attach the plates in this exact order: ${refs.join(", ")}. In the prompt, ${numbered}. Give each reference exactly one job and call a location only in the shot that uses it. Also describe each reference briefly in words — the image shows the look, the words say what may not change. Faces, hair, glasses, outfits and product designs stay identical for the entire clip. Do not invent a different face, logo, or location.`;
}

function constraintLines(raw) {
  const t = clean(raw);
  if (!t) {
    return {
      anchor: "ANCHOR: Keep identity, wardrobe, key props, and location details consistent in every beat.",
      negative: "NEGATIVE: no on-screen text, no watermarks, no extra people, no logo or brand marks unless they were requested, no plastic skin, no unwanted camera objects in the frame, no jump cuts except where a cut is marked."
    };
  }
  return {
    anchor: `ANCHOR: ${t}. Also keep identity, wardrobe, and location consistent in every beat.`,
    negative: `NEGATIVE: ${t}. Also: no on-screen text, no watermarks, no plastic skin, no unrequested logos, no physical camera appearing in the scene unless it is a story prop.`
  };
}

function audioLine(style, dialogue, duration) {
  const bits = [];
  if (dialogue) bits.push("spoken lines exactly as quoted, with lip sync matching the speaker, no extra voices and no burned-in subtitles");
  if (style === "documentary") bits.push("room tone and practical location sound, no score unless requested");
  else if (style === "product") bits.push("clean, quiet bed; product handling sounds only if visible");
  else bits.push("diegetic sound that matches what is on screen");
  bits.push("no music unless the idea names it");
  return `AUDIO (${duration}s): ${bits.join("; ")}.`;
}


// ---- v2: techniques learned from the public channel research (see channel-research/playbook.md) ----
const MODEL_TIPS = {
  "Seedance 2.5": "Seedance 2.5: strongest realism + lip sync, up to 30 s, many references, can pin a last frame. Most expensive per second, so test the prompt on Seedance 2.5 Draft (480p) first and upscale the keeper. It always generates audio, so the AUDIO block matters.",
  "Seedance 2.5 Draft": "Draft tier (480p): judge timing and motion only, not texture. Re-run until the beats land, then render the final or upscale.",
  "Seedance 2.0": "Seedance 2.0: good multi-shot from one prompt; fewer reference slots than 2.5. Draft cheaply first.",
  "Kling 4.0": "Kling 4.0: strong for stylized, anime and 3D up to 30 s; keyframes (up to 10) and omni-reference (up to 15). Weaker on realistic people and fast realistic action (plastic look). Test at 720p before 1080p. Failed renders are refunded; wrong-but-finished ones are not.",
  "Kling 3.0": "Kling 3.0: test at the lowest resolution first; add texture and lighting detail if the render looks plastic.",
  "Wan 3.0 Prime": "Wan 3.0 Prime: anime and fast action, good value for ads at about half Seedance's price. Watch for skipped beats and brief glitches.",
  "Wan 3.0": "Wan 3.0: anime and fast action. Watch for skipped beats.",
  "MiniMax H3": "MiniMax H3: cheap and sharp on small details, but capped at 15 s, so keep the beat count low.",
  "Cinema Studio": "Cinema Studio: set genre / era / tempo, camera body, lens, aperture, lighting preset, palette and per-character emotion as settings instead of prose. Learn them by changing one at a time; place timed camera-move tags at the line where the move starts.",
  "GPT Image 2": "GPT Image 2.x: best for photoreal sheets, readable text and big group scenes; slower and pricier than Nano Banana. Zoom in on small text before using it.",
  "GPT Image 2.5": "GPT Image 2.x Sunburst: best for photoreal sheets, readable text and big group scenes; slower and pricier than Nano Banana. Zoom in on small text.",
  "GPT Image 2.6 Sunburst": "GPT Image 2.6 Sunburst at max quality is worth it for character sheets — the one image you reuse everywhere.",
  "Nano Banana Pro": "Nano Banana: cheap, fast, and the safest choice for edits where nothing else may change. Textures can look plastic, so check the skin.",
  "Nano Banana 2.1": "Nano Banana 2.1: cheap, fast all-rounder; check skin for a plastic look.",
  "Seedream 5.0 Pro": "Seedream 5.0 Pro: stylized images that follow the prompt closely.",
  "Soul 2.0": "Soul 2.0: a trained Soul ID only works on Soul models; everywhere else use a character sheet."
};

function modelTip(model) {
  return MODEL_TIPS[model] || "Check the live credit cost on the Generate button, draft at the lowest resolution, and only pay for the length the story needs.";
}

function aspectStaging(aspect) {
  if (aspect === "21:9") return "STAGING FOR 21:9: write movement ACROSS the frame (enter from the far left or right, effects spanning the full width) and prefer lateral tracking over push-ins, or the extra width ends up empty.";
  if (aspect === "9:16") return "STAGING FOR 9:16: keep the subject's head and hands inside the vertical frame, stack action top-to-bottom, and leave the top or bottom third clear if captions or an end card will be added.";
  if (aspect === "4:5") return "STAGING FOR 4:5: Meta feed portrait. Keep the face and product in the center, and leave the top fifth empty for a headline that will be added in the editor, not generated.";
  if (aspect === "1:1") return "STAGING FOR 1:1: center the subject. One clear action. Do not generate on-screen text; add the offer in the editor.";
  if (aspect === "4:3") return "STAGING FOR 4:3: compose like classic TV — centered subjects, simple backgrounds.";
  return "";
}

function crowdLine(idea) {
  return /crowd|street|market|station|party|concert|club|mall|festival|people|bystander|audience|restaurant|caf[eé]/i.test(idea)
    ? "BACKGROUND PEOPLE: show them as backs, shoulders and profiles going about their business; bystanders looking into the lens: zero."
    : "";
}

function buildGeneratorPrompt(data) {
  const idea = clean(data.idea);
  const style = STYLE_LINES[data.style] || STYLE_LINES.photoreal;
  const model = data.model || "unspecified model";
  const aspect = data.aspect || "16:9";
  const duration = Number(data.duration) || 10;
  const refs = parseRefs(data.refs);
  const dialogue = lines(data.dialogue);
  const { anchor, negative } = constraintLines(data.constraints);

  if (data.output === "image") {
    return [
      `IMAGE PROMPT for ${model}, ${aspect}.`,
      data.style === "photoreal" || data.style === "cinematic" || data.style === "documentary" ? "Lead with: a realistic photograph (not a design or illustration), then give focal length, depth of field, and the aspect ratio." : "",
      `STYLE: ${style}`,
      `ONE MOMENT ONLY: Describe a single still instant, not a sequence. ${idea}`,
      `Pin the pose, eyeline, and what is happening at this exact beat. Do not ask for a montage or a before-and-after in one frame unless the idea is a reference sheet.`,
      refs.length ? refBlock(refs) : "If a reference image is attached, match identity and materials exactly.",
      `LIGHT AND LENS: Motivated light that fits the scene. Name the direction and quality of the key light. Choose a plausible lens (35mm, 50mm, or 85mm) and keep the subject sharp where it matters.`,
      `TEXTURE: Real material detail (skin pores or stylized equivalent, fabric weave, weathered surfaces). No airbrushing.`,
      `TEXT: If any words must appear, put each one in quotes and say exactly where it goes; spell brand names letter by letter, then state that nothing else is printed. Don't name a platform ("for Instagram") — set the aspect ratio instead, or the model may draw a fake app screen.`,
      `If this is a START FRAME for video: pin one exact moment (the action already under way), so any later problem is in the motion prompt, not the composition.`,
      dialogue.length ? `If text or speech is relevant to a still, do not paint fake subtitles. Spoken intent, if any: ${dialogue.join(" / ")}` : "",
      anchor,
      negative
    ].filter(Boolean).join("\n\n");
  }

  const shotCount = duration <= 8 ? 3 : duration <= 15 ? 4 : duration <= 20 ? 5 : 6;
  const beats = splitIdeaIntoBeats(idea, shotCount);
  const times = evenTimecodes(duration, shotCount);
  const shotLines = beats.map((beat, i) => {
    const cam = CAMERA_CYCLE[i % CAMERA_CYCLE.length];
    const t = times[i];
    return `Shot ${i + 1} (${t.start}-${t.end}s): ${cam[0]}. Camera: ${cam[1]}. Action: ${beat} Keep this shot to one clear action.`;
  });

  const dlg = dialogue.length
    ? `DIALOGUE (repeat every line here in spoken order; name the speaker, language/accent and delivery, e.g. "short, shouted" or "casual, unscripted"):\n${dialogue.map((d, i) => { const t = d.replace(/^[-*]\s*/, ""); const m = t.match(/^([^:"]{1,30}):\s*(.+)$/); return m ? `${i + 1}. ${m[1].trim()}: "${m[2].replace(/^"|"$/g, "")}"` : `${i + 1}. "${t}"`; }).join("\n")}\nPut each line inside the shot where it is spoken as well. Nothing is spoken outside these quoted lines. Keep hands and products beside the face, never covering the mouth, so lip sync holds. Leave about a one-second tail after the last line.`
    : "DIALOGUE: none unless a speaker is visible and a line is specified above. No extra chatter.";

  return [
    `VIDEO PROMPT for ${model}, ${aspect}, ${duration} seconds.`,
    `STYLE AND STORY: ${style} ${idea}${clean(data.constraints) ? " Hard exclusions: " + clean(data.constraints) + "." : ""}`,
    clean(data.rules) ? `WORLD RULES (how this world works — the model must obey these in every shot): ${clean(data.rules)}` : "WORLD RULES: if anything in this world works differently from real life (vehicles fly, time is frozen, gravity is low), state it here, or the model falls back to normal defaults.",
    clean(data.firstFrame) ? `FIRST FRAME: ${clean(data.firstFrame)}` : "",
    refBlock(refs),
    `SHOT LIST (play in order; cuts only where marked):`,
    shotLines.join("\n"),
    dlg,
    audioLine(data.style, dialogue.length, duration),
    "SOUND CUES: give each important sound an in-point and an out-point (e.g. engine in at 4s, fades out by 11s). For music, describe MUSIC (tempo, instruments, lyrics written in the language they're sung in) separately from SOUND CHARACTER (room size, reverb, crowd, mic distance).",
    crowdLine(idea),
    aspectStaging(aspect),
    "CAMERA NOTES: name shot type, angle, movement and lens for each shot; give moves a speed and distance when it matters (e.g. rises at 0.5 m/s for about 3 m); for fast action prefer slower, deliberate camera moves.",
    anchor,
    negative,
    `CONSISTENCY: If a character, prop, or place was tagged, describe only the scene, camera, and action — do not rewrite their appearance. Prefer a cheap low-resolution draft of this prompt before spending on a hero render.`,
    `MODEL NOTE (not part of the prompt): ${modelTip(model)}`
  ].filter(Boolean).join("\n\n");
}

function artStyleLine(art, custom) {
  const map = {
    photoreal: "Photoreal studio reference photography, even soft light, natural skin or material texture, no stylized illustration.",
    anime: "Consistent 2D anime model-sheet style, clean line art, controlled cel shading, identical design in every panel.",
    cartoon: "Consistent 2D cartoon model-sheet style, stable outlines, flat or simply shaded color, identical design in every panel.",
    comic: "Black-ink comic model sheet, confident line weights, limited hatching, identical design in every panel.",
    clay: "Sculpted stop-motion puppet turnaround, visible clay or fabric craft, identical sculpt in every panel.",
    custom: clean(custom) || "A consistent custom art style, identical in every panel."
  };
  return map[art] || map.photoreal;
}

function buildSheetPrompt(data) {
  const kind = data.kind || "character";
  const name = clean(data.name) || "Unnamed";
  const desc = clean(data.desc);
  const style = artStyleLine(data.art, data.customStyle);
  const noText = data.noText !== false;
  const headless = Boolean(data.headless) && kind === "character";
  const openFloor = Boolean(data.openFloor) && kind === "location";

  const bg = "Seamless flat mid-gray studio background in every panel. Even, shadowless soft light from the front. No environment, no props that are not part of the subject, no floor shadows, no colored gels, no rim light. The sheet must not bake dramatic lighting into later video.";
  const lock = "The same subject, proportions, materials, and colors in every panel. Do not change design between views.";
  const textRule = noText
    ? "No typography, no name labels, no arrows, no measurement or scale marks, no logos, no watermarks."
    : "";

  if (kind === "brand") {
    return [
      `BRAND PLATE for "${name}". One image, two panels.`,
      `STYLE: ${style}`,
      `BRAND: ${desc}`,
      clean(data.spelling)
        ? `SPELLING: the only readable words are spelled letter by letter as ${clean(data.spelling)}. Nothing else is printed.`
        : "If a name must be readable, spell it letter by letter and state that nothing else is printed.",
      "LEFT PANEL: the mark on a flat mid-gray ground, full mark in frame.",
      "RIGHT PANEL: the same mark in a single ink color, identical shapes, no extra slogan, no barcode, no mock app screen.",
      bg,
      lock,
      textRule,
      `Save this as a brand element and tag @${slug(name)}. In later prompts, do not redraw the mark from memory.`
    ].filter(Boolean).join("\n\n");
  }

  if (kind === "location") {
    return [
      `LOCATION REFERENCE SHEET for "${name}". One image, two equal panels, side by side.`,
      `STYLE: ${style}`,
      `PLACE: ${desc}`,
      `LEFT PANEL: a wide, straight-on view of the space, full readable architecture and major set dressing.`,
      `RIGHT PANEL: a deeper or opposite-angle view of the same space so a video model can understand depth, exits, and layout.`,
      openFloor
        ? "Leave a clear, empty floor area in the center of both views so a character can be placed there later."
        : "Keep the space uncluttered enough that the layout is obvious.",
      bg,
      lock,
      "Write it as a real production still shot on location, as if the place truly exists. Keep it EMPTY of people — the only people in a scene should be the ones you tag later.",
      "LIGHT: for a cinematic plate, use two sources in different colors (e.g. cold window, warm lamp), and decide which practical lamps are ON — lighting presets may only use lights that exist in the plate. (Use flat light instead if this plate must be relit later.)",
      textRule,
      `After generating, save this as a Location element and tag it @${slug(name)} in video prompts.`
    ].filter(Boolean).join("\n\n");
  }

  if (kind === "prop") {
    return [
      `PROP REFERENCE SHEET for "${name}". One image, three equal panels, side by side.`,
      `STYLE: ${style}`,
      `OBJECT: ${desc}`,
      `LEFT PANEL: full object, front or three-quarter front, entirely in frame, no crop.`,
      `CENTER PANEL: full object from the back or opposite side, same scale.`,
      `RIGHT PANEL: a tight hero close-up of the most identifying details (material, closures, wear, any requested marks).`,
      clean(data.states)
        ? `STATES TO SHOW, one extra panel each: ${clean(data.states)}. If a video needs a state that is not on this sheet, the model will invent it.`
        : "STATES: if a video will show this object in another state (lid off, open, lit, pressed, poured, in a hand), add an extra panel for each state — otherwise the model invents it. Products may need 6–10 panels; choose the count the ad actually needs.",
      clean(data.spelling)
        ? `SPELLING: the only readable words are spelled letter by letter as ${clean(data.spelling)}. Nothing else is printed anywhere — no barcode, no nutrition panel, no second logo.`
        : "If specific words must be printed (a brand name), put them in quotes, spell them letter by letter, and add: nothing else is printed anywhere — no barcode, no nutrition panel, no second logo.",
      bg,
      lock,
      textRule + (noText ? " If the real object would have typography, replace it with plain unlettered surfaces unless the description requires specific readable text." : ""),
      `After generating, save this as an Element and tag it @${slug(name)} in later prompts.`
    ].filter(Boolean).join("\n\n");
  }

  const front = headless
    ? "LEFT PANEL: full-body front view, head and neck removed at the collar line on purpose. This panel is only for body, proportion, and wardrobe. Do not invent a second face here."
    : "LEFT PANEL: full-body front view, head to toe, face visible, neutral stance, eyes to camera.";

  const close = "RIGHT PANEL: tight chest-up or face close-up, looking into the camera. This is the identity lock. Eyes, hairline, skin or stylized equivalent, and all distinctive marks must be sharp and consistent with the description.";

  return [
    `CHARACTER REFERENCE SHEET for "${name}". One image, three equal panels, side by side, same person in all three.`,
    `STYLE: ${style}`,
    `IDENTITY AND WARDROBE (describe once, then hold it): ${desc}`,
    front,
    "CENTER PANEL: full-body back view of the same body and outfit, head attached, showing hair from behind and how the clothes sit on the back.",
    close,
    "SKIN AND MARKS: real texture — visible pores, fine lines, uneven tone, stray hairs (or the stylized equivalent); no retouching, no beauty filter. Keep one or two small marks you can spot at a glance (a mole, scar, ring, earring) sharp in the close-up; you'll check them in every scene.",
    bg,
    lock,
    textRule,
    "Variants later: attach this sheet as @image1 and change ONLY the outfit or the art style; save each variant as its own element. If two characters share scenes, make them clearly different in age, build, colors and outfit so they don't blend.",
    `After generating, save this as a Character element named ${name} and tag @${slug(name)} in video prompts. In those prompts, describe only the scene and action, not a new face.`
  ].filter(Boolean).join("\n\n");
}

function slug(name) {
  return clean(name).toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "") || "subject";
}

const GENRE_CAMERA = {
  "Short drama": ["WIDE ESTABLISHING, static", "MEDIUM two-shot or single, slow push", "CLOSE-UP, static", "OVER-THE-SHOULDER, locked", "HANDHELD FOLLOW, light"],
  "Ad / commercial": ["HERO WIDE, locked glossy", "PRODUCT INSERT, macro-stable", "LIFESTYLE MEDIUM, gentle track", "BEAUTY CLOSE-UP, locked", "END FRAME, static pack shot"],
  "Cartoon": ["ESTABLISHING wide, simple staging", "MEDIUM acting shot", "CLOSE-UP hold for a line or gag", "ACTION TRACK, level horizon", "BUTTON close or wide"],
  "Anime action": ["WIDE staging, characters hold screen sides", "ACTION TRACKING, horizon level", "IMPACT CLOSE-UP", "REACTION CLOSE-UP", "WIDE settle"],
  "Documentary slice": ["OBSERVATIONAL WIDE", "HANDHELD MEDIUM", "DETAIL INSERT", "LISTEN CLOSE-UP", "EXIT WIDE"],
  "Product demo": ["PACK SHOT, locked", "HANDS-ON MEDIUM", "FEATURE INSERT", "USE-CASE MEDIUM", "FINAL HERO, locked"],
  "Comedy": ["WIDE for the situation", "MEDIUM for the setup", "CLOSE-UP for the reaction", "WIDER for the consequence", "BUTTON close"]
};

function buildFilmmakerPlan(data) {
  const idea = clean(data.idea);
  const genre = data.genre || "Short drama";
  const runtime = Number(data.runtime) || 15;
  const n = Number(data.shots) || 5;
  const aspect = data.aspect || "16:9";
  const model = data.model || "Seedance 2.5";
  const refs = parseRefs(data.cast);
  const beatsIn = lines(data.beats);
  const beats = splitIdeaIntoBeats(idea, n);
  const times = evenTimecodes(runtime, n);
  const cams = GENRE_CAMERA[genre] || GENRE_CAMERA["Short drama"];
  const staging =
    genre === "Anime action"
      ? "STAGING: Keep the hero on screen left and the opposition on screen right in every shot unless a shot explicitly reverses. Do not let them swap places during a fast camera move."
      : "STAGING: Keep screen direction consistent. If a person exits frame right, they enter the next shot from the left unless you mark a reverse.";

  const shotBlocks = beats.map((beat, i) => {
    const t = times[i];
    const cam = cams[i % cams.length];
    const must = beatsIn[i] ? ` Must include: ${beatsIn[i]}` : "";
    const prompt = [
      `${genre} shot for ${model}, ${aspect}, ${t.len}s (${t.start}-${t.end}s of a ${runtime}s piece).`,
      `CAMERA: ${cam}.`,
      `ACTION: ${beat}${must}`,
      refs.length ? refBlock(refs) : "",
      "One action only. End in a frame that can cut to the next shot.",
      "NEGATIVE: no on-screen text, no extra cast, no style drift, no unrequested logos."
    ].filter(Boolean).join(" ");
    return [
      `SHOT ${i + 1}  ${t.start}–${t.end}s  |  ${cam}`,
      `Purpose: ${beat}${must}`,
      `Prompt: ${prompt}`
    ].join("\n");
  });

  return [
    `FILM PLAN — ${genre}, ${runtime}s, ${aspect}, ${n} shots, aimed at ${model}.`,
    `SPINE: ${idea}`,
    refs.length ? `CAST / PLATES: ${refs.join(", ")}. Build or attach these sheets before spending credits on video.` : "If the same person appears in more than one shot, make a character sheet first and tag it in every prompt.",
    staging,
    "CREDIT HABIT: Generate a cheap 480p (or otherwise low-cost) draft of each shot, approve the action, then rerender only the keepers at final resolution. Check the credit cost on the Higgsfield submit screen before you run anything. If you use an agent, tell it to pause for your approval after every step and never regenerate on its own.",
    "STRUCTURE: size each story part to exactly one generation (30 s is the current max on Seedance 2.5 / Kling 4.0), open in the middle of the action, put a short breather between two big beats, and let the ending slow down — fast cuts first, then long calm shots. Keep hard things (crowds, stunts) in wide shots and give extra characters' lines off-screen.",
    "CONTINUITY: Generate parts one at a time — the next can't start until the last frame of the previous one exists. Check the first second of each new part; if it didn't start from the given frame, open it on a new close-up so it reads as a normal cut.",
    "CONTINUITY: For shot 2 onward, you can attach the last frame of the previous approved clip as a video or image reference so motion and position carry over.",
    "",
    shotBlocks.join("\n\n"),
    "",
    "ASSEMBLY: Edit the approved clips in order. Trim a few frames off the start and end of each clip so cuts feel smoother. Add voiceover, music and captions AFTER the cut (captions are timed to audio), and cover any jump cuts with B-roll. For ads, leave speech, music and on-screen text out of the generation and add them in the editor so they stay editable; plan empty space for the end card.",
    "ASSEMBLY (cont.): If the sheets were tagged consistently, you should not need to fix identity in the cut."
  ].join("\n");
}

function diagnoseGeneration(data) {
  const asked = clean(data.asked);
  const got = clean(data.got).toLowerCase();
  const model = data.model || "the model";
  const findings = [];

  const tests = [
    [/face|identity|different person|beauty mark|jaw|drift|inconsistent|not the same/, "identity-drift", "The face or body is drifting between takes. A written description almost never locks identity. Build a three-view character sheet on a flat gray, shadowless background, save it as an Element, and tag it in the prompt instead of re-describing the person. If you are on Soul 2.0 or Soul Cinema, a trained Soul ID can hold the face — but only on those models. For Seedance, GPT Image, Cinema Studio, and similar, keep using the sheet."],
    [/sword|weapon|prop disappear|vanishes|goes missing|object gone/, "missing-prop", "A prop vanished because the prompt named a vibe, not a visible action. Say what the hands are doing with the object for the whole shot (\"blades stay crossed at center frame, neither sword leaves a hand\"). Put the prop on a three-view sheet and tag it."],
    [/plastic|waxy|airbrush|too smooth|cgi skin|doll/, "plastic-skin", "The skin looks plastic because the prompt did not demand texture, or the reference was over-lit and retouched. Ask for pores, real micro-variation, and no airbrushing. Keep sheet lighting flat and even so later shots can be relit."],
    [/logo|watermark|letters|text appear|writing on|subtitle/, "unwanted-text", "Models invent typography on close-ups. Restate in every shot: no logos, no labels, no on-screen text, no subtitles. Prop sheets should also be unlettered unless you need specific readable words, and then quote those words exactly."],
    [/camera in the frame|camera sitting|tripod visible|filming the scene/, "camera-as-object", "Naming a camera move is good; phrasing it like a physical camera in the room can make one appear. Write 'HANDHELD SHOT, the camera moves with natural shake' as direction, and add a negative: no camera body, no operator, no tripod in the frame."],
    [/stiff|mannequin|posed|does not move|frozen/, "stiff-pose", "A locked pose reads as a mannequin. Describe weight shifts, breath, eyeline changes, and what happens over time, not a single statue-like stance."],
    [/swap places|switch places|wrong side|screen direction/, "staging-swap", "People swapped sides mid-move. Add a staging rule (who holds screen left vs right) and avoid sudden whip-lifts when two tagged characters share the frame. Attach the previous shot's last frame for continuity."],
    [/lighting (is|was) wrong|always rim|same light|baked/, "baked-light", "Dramatic light in a character sheet or Soul ID training set gets reused everywhere. Remake the plate or training views with a single frontal soft source, no rim, no color cast, on a plain mid-gray background."],
    [/color (changed|shift)|turned red|not black and white|style drift|changes style/, "style-drift", "Style or color grade drifted mid-clip. Put a style sentence at the top and repeat the constraint (for example 'remain strictly monochrome for the entire duration') plus an anchor on the clothes and location."],
    [/lip sync|mouth|wrong words|mumble/, "lipsync", "Quote the dialogue exactly, name the speaker, forbid extra voices and burned-in subtitles, and keep the line short enough for the clip duration. Leave a little tail after speech so the line is not cut off."],
    [/made up (his |her |its |their )?(own )?(lines|dialogue)|own lines|extra (lines|dialogue|voice)|says things|talks over|ad-?lib|wrong (lines|words)/, "invented-dialogue", "The model wrote its own lines. Put every spoken line in quotes inside the beat where it's said, repeat them in a DIALOGUE block in spoken order, and add: 'Nothing is spoken outside these quoted lines.'"],
    [/cover(s|ed|ing)? (his|her|the) mouth|in front of (his|her) (face|mouth)|sync broke|dub broke/, "mouth-covered", "Lip sync breaks when a product or hand covers the mouth. Keep objects beside the face, never in front of it, on every beat that has dialogue."],
    [/look(s|ing|ed)? (at|into) (the )?(camera|lens)|stares? at (the )?camera/, "lens-stare", "Someone looked into the lens. Describe background people as backs, shoulders and profiles, and add a count: 'bystanders looking into the lens: zero.' If a lead keeps doing it, add 'never looks at the camera' to both the action line and the negative list."],
    [/rain|snow|fog|weather|storm/, "unwanted-weather", "Genre defaults crept in (a storm scene gets rain). Put the exclusion in the very first line AND in the negative list, e.g. 'no rain' in both places."],
    [/instagram|tiktok|app (ui|screen)|phone screen|interface/, "fake-ui", "Naming a platform makes some models draw a fake app screen. Remove the platform name and just set the aspect ratio (9:16 for stories and shorts)."],
    [/skipped|missing (a )?(beat|shot|moment)|left out|never happened|ignored (a|the|my) (shot|beat)/, "missing-beat", "A beat was skipped. Number the beats with timestamps and keep one action per beat; for important moments, make a storyboard or keyframe image first — catching a missing beat on a still costs one image, not a whole video. If the shot list was AI-written, read it before generating."],
    [/wrong time|too early|too late|timing|happened at the (start|end)/, "timing-drift", "Camera moves and events drift in time. Put a timestamp on each beat and a timed camera instruction where the move begins. Models don't always obey timing — check the real result and use the section that worked."],
    [/duplicat|two of (him|her|them)|clone|twin/, "duplicate", "A character duplicated for a moment. This happens with many references or fast motion: reduce references to the ones this shot needs, simplify the beat, or cut the frames out in the edit."],
    [/moved on its own|moving by itself|chair moved|object moved|floating object/, "object-drift", "Objects moved by themselves (often when someone sits or stands). Name what stays still ('the chair stays in place'), check the first second, and regenerate or hide it with a cut."],
    [/whole time|nonstop|constantly|the entire (clip|time)/, "over-handling", "The action never stops because nothing limits it. Cap it: 'she types in beat 3 only' or 'he holds the can up in beats 1 and 4 only.'"],
    [/pasted|cut ?out|green ?screen|composit/, "pasted-on", "A composited person reads as pasted on when light, camera motion or background blur don't match the plate. Match all three."],
    [/different (can|bottle|box|product|label|design)|label changed|wrong (text|ml|logo)|misspel/, "product-drift", "The product changed. Build a product sheet with every angle AND every state the video shows, spell the brand letter by letter, state that nothing else is printed, attach the sheet, and also describe the product in words with 'identical in every shot.'"],
    [/same (prompt|thing).*(different|changed)|every (run|time) (is )?different|random/, "loose-prompt", "If every run looks like a different video, the prompt is leaving the decisions to the model. Name the subject precisely, what they do the whole time, where the light comes from, and the shot type, angle, movement and lens."],
    [/expensive|credits?|cost|price/, "cost", "Cost check: the same short shot can vary ~7x with resolution and audio alone. Draft at 480p/720p to judge motion, pay only for the length the story needs, then render or upscale only the keeper. Failed renders are often refunded; finished wrong ones aren't."],
    [/blur|mush|soft|low detail/, "soft-detail", "Start with a sharp still or sheet. For video, approve motion cheaply, then raise resolution or run a dedicated upscaler on keepers rather than paying for a blurry 1080p first try."]
  ];

  for (const [re, id, text] of tests) {
    if (re.test(got) && !findings.some((f) => f.id === id)) findings.push({ id, text });
  }

  const modelLow = String(model).toLowerCase();
  if (/kling/.test(modelLow) && /people|person|actor|face|realistic|plastic/.test(got)) {
    findings.push({ id: "kling-people", text: "Model fit: in side-by-side product-ad tests, Kling 4.0 did well without people but fell apart once realistic actors appeared. For realistic people try Seedance 2.5 (best quality) or Wan 3.0 Prime (cheaper)." });
  }
  if (/minimax/.test(modelLow) && /short|cut off|missing|rushed|fast/.test(got)) {
    findings.push({ id: "minimax-cap", text: "Model fit: MiniMax H3 caps at 15 s, so long beat lists get rushed or dropped. Halve the beats or switch to a 30 s model." });
  }
  if (data.firstTry === "yes") {
    findings.push({ id: "no-draft", text: "This went straight to final quality. Next time draft the same prompt cheaply (480p/720p, audio off if allowed) and change one variable per reroll, so you know what fixed it." });
  }

  if (data.sheet === "no") {
    findings.push({
      id: "no-sheet",
      text: "This run was text-only. If the same character has to hold across shots, stop iterating on adjectives and make a sheet first."
    });
  }
  if (data.sheet === "soul") {
    findings.push({
      id: "soul-limit",
      text: "A Soul ID only applies to Soul 2.0 and Soul Cinema. If this generation used a different model, the Soul was ignored — attach a character sheet instead."
    });
  }
  if (data.firstTry === "yes") {
    findings.push({
      id: "credits",
      text: "This was a first try at final quality. Higgsfield shows the credit cost before you submit; resolution and audio can multiply the price on the same length. Draft cheap (for example 480p), then spend on the shot you already like."
    });
  }

  if (!findings.length) {
    findings.push({
      id: "generic",
      text: "No single textbook failure jumped out. Tighten the prompt around one visible action, name the camera move, lock identity with a sheet, and change only one variable per reroll so you can tell what fixed it."
    });
  }

  const rewrite = [
    `REWRITE aimed at ${model}:`,
    `Ask for this, visibly: ${asked}`,
    "Write one exact moment or a short shot list. Name the camera move. If hands use an object, say that the object stays in frame and in the hands.",
    data.sheet === "no"
      ? "Attach or tag a character/prop sheet rather than describing the face or object from scratch."
      : "Tag the existing sheet and do not re-describe the face.",
    "Add: real material texture, no plastic skin; AUDIO only if you need it; NEGATIVE: no on-screen text, no unrequested logos, no extra people, no camera body in the scene.",
    data.settings ? `Settings to revisit before you rerun: ${clean(data.settings)}. Check the credit estimate on the submit screen.` : "Check the credit estimate on the submit screen before you rerun."
  ].join("\n");

  return [
    "GENERATION DOCTOR",
    `Model: ${model}${data.settings ? " | Settings: " + clean(data.settings) : ""}`,
    "",
    "Likely causes and fixes:",
    ...findings.map((f, i) => `${i + 1}. ${f.text}`),
    "",
    rewrite
  ].join("\n");
}

function systemPromptFor(kind) {
  const shared = "You rewrite prompts for image and video models used in tools like Higgsfield (Seedance, GPT Image, Cinema Studio, Kling, and similar). Be concrete and visual. Name camera, light, texture, and sound. Never invent trademarks. Do not add on-screen text unless asked. Keep the user's idea, names, and facts. Output only the prompt or plan, no preamble.";
  if (kind === "generator") return shared + " Return a single paste-ready prompt.";
  if (kind === "sheet") return shared + " Return a single paste-ready multi-panel reference-sheet prompt.";
  if (kind === "filmmaker") return shared + " Return a shot plan with a paste-ready prompt per shot.";
  if (kind === "doctor") return shared + " Return a short diagnosis, then a rewritten prompt.";
  return shared;
}

export {
  buildGeneratorPrompt,
  buildSheetPrompt,
  buildFilmmakerPlan,
  diagnoseGeneration,
  systemPromptFor,
  parseRefs,
  slug,
  modelTip,
  clean
};
