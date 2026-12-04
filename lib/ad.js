/* Ad-focused defaults for Meta placements and UGC.
   Original notes for the marketing-hub bots. Not a copy of anyone's prompts. */

export const AD_PRESETS = {
  "ugc-selfie": {
    label: "UGC selfie",
    output: "video",
    model: "Seedance 2.5",
    style: "documentary",
    aspect: "9:16",
    duration: 30,
    genre: "Ad / commercial",
    hook: "Open mid-sentence, like a front-phone camera at arm's length. Product stays beside the face and never covers the mouth. Casual quoted lines only, with a one-second tail after the last line. Nothing is spoken outside those quotes. Leave a 4-second end card with empty space; add the offer in the editor."
  },
  "meta-feed": {
    label: "Meta feed",
    output: "video",
    model: "Seedance 2.5",
    style: "product",
    aspect: "4:5",
    duration: 15,
    genre: "Ad / commercial",
    hook: "Meta feed 4:5. Hook in the first 2 seconds. Product readable by 3 seconds. Do not name Instagram or draw an app screen; the aspect ratio is enough. Leave the top fifth empty for a headline added in the editor."
  },
  "meta-reels": {
    label: "Meta Reels or Stories",
    output: "video",
    model: "Seedance 2.5",
    style: "product",
    aspect: "9:16",
    duration: 15,
    genre: "Ad / commercial",
    hook: "Meta Reels or Stories, 9:16. Hook in the first second. Keep the face and product inside the center safe area. Captions are added after the cut, not generated in the pixels."
  },
  "meta-square": {
    label: "Meta square",
    output: "video",
    model: "Seedance 2.5",
    style: "product",
    aspect: "1:1",
    duration: 15,
    genre: "Ad / commercial",
    hook: "Meta square 1:1. Center the product. One clear action. No on-screen text in the generation."
  },
  "meta-feed-still": {
    label: "Meta feed still",
    output: "image",
    model: "GPT Image 2.5",
    style: "product",
    aspect: "4:5",
    duration: 0,
    genre: "Ad / commercial",
    hook: "Single still for a Meta feed. One exact moment, product sharp, no fake interface, no extra slogans. Spell any required words letter by letter."
  }
};

export function listAdPresets() {
  return Object.entries(AD_PRESETS).map(([id, p]) => ({
    id,
    label: p.label,
    aspect: p.aspect,
    duration: p.duration || null,
    output: p.output,
    model: p.model
  }));
}

export function applyAdPreset(input) {
  const id = input && (input.adFormat || input.preset);
  const preset = id ? AD_PRESETS[id] : null;
  if (!preset) return { ...input };
  const out = { ...input };
  out.adNote = preset.hook;
  for (const key of ["output", "model", "style", "aspect", "duration", "genre"]) {
    if (out[key] == null || out[key] === "") out[key] = preset[key];
  }
  out.adFormat = id;
  return out;
}
