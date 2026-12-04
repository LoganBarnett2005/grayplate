
/* Original starter prompts for the Grayplate library.
   Written for this app. They follow public prompt-craft habits
   (one visible moment, named camera, texture, anchors, negatives)
   but do not copy Youri van Hofwegen's published Google Doc or pack. */

window.GRAYPLATE_LIBRARY = [
  {
    id: "sheet-botanist",
    title: "Greenhouse botanist character sheet",
    category: "Character sheet",
    tags: ["photoreal", "three-panel", "identity"],
    prompt: `CHARACTER REFERENCE SHEET for "Anika Voss". One image, three equal panels, side by side, same woman in all three.

STYLE: Photoreal studio reference photography, even soft frontal light, natural skin texture, no stylized illustration.

IDENTITY AND WARDROBE: Mid-40s woman, tall and slightly stooped from years of close work, ash-brown hair pinned in a loose knot with a few escaped strands, pale skin with sun freckles across the nose and cheeks, gray-green eyes, a faint soil stain on the side of her left index finger. She wears a moss-green utility vest over a faded chambray shirt, rolled sleeves, dark canvas trousers, rubber clogs, a cloth tape measure hanging from one pocket.

LEFT PANEL: full-body front view, head and neck removed at the collar line on purpose. This panel is only for body, proportion, and wardrobe. Do not invent a second face here.

CENTER PANEL: full-body back view of the same body and outfit, head attached, showing the hair knot from behind and how the vest sits on her shoulders.

RIGHT PANEL: tight face close-up, looking into the camera. This is the identity lock. Eyes, hairline, freckles, and skin texture must be sharp.

Seamless flat mid-gray background in every panel. Even, shadowless soft light. No environment, no plants, no rim light, no typography, no labels, no watermarks.

The same person, proportions, and wardrobe in every panel.`
  },
  {
    id: "sheet-courier",
    title: "Cargo-bike courier character sheet",
    category: "Character sheet",
    tags: ["photoreal", "three-panel"],
    prompt: `CHARACTER REFERENCE SHEET for "Leo Okoye". One image, three equal panels, same man in all three.

STYLE: Photoreal studio reference, even soft light, real skin and fabric detail, no plastic sheen.

IDENTITY AND WARDROBE: Late 20s, athletic compact build, dark brown skin, short cropped hair, a thin mustache, a small silver stud in the left ear, a healed scrape on the right knee visible if shorts are shown. He wears a mustard-yellow windbreaker, black cycling shorts, white socks, scuffed silver sneakers, a compact backpack worn high.

LEFT PANEL: full-body front, head removed at the collar, wardrobe and proportions only.
CENTER PANEL: full-body back, head attached, backpack straps readable.
RIGHT PANEL: tight chest-up identity close-up, eyes to camera, skin pores visible.

Flat mid-gray background, no shadows, no set dressing, no text or logos of any kind (plain unlettered jacket). Identical design in every panel.`
  },
  {
    id: "sheet-prop-radio",
    title: "Shortwave radio prop sheet",
    category: "Prop sheet",
    tags: ["prop", "three-panel", "no-text"],
    prompt: `PROP REFERENCE SHEET for a portable shortwave radio. One image, three equal panels.

STYLE: Photoreal product reference, even soft light, accurate materials.

OBJECT: A battered olive-green metal field radio, about the size of a loaf of bread, with a telescoping antenna, two large unmarked knobs, a cloth carry strap, chipped paint at the corners, and a slightly cloudy speaker grille. No brand marks and no readable typography anywhere — replace any dial writing with plain tick marks only.

LEFT: full front three-quarter, entire object in frame.
CENTER: full rear view, same scale, showing the strap hardware.
RIGHT: tight close-up of the knobs, grille texture, and chipped paint.

Flat mid-gray background, no shadows, no table styling, no scale rulers, no labels.`
  },
  {
    id: "sheet-location-bakery",
    title: "Night bakery interior, two views",
    category: "Location sheet",
    tags: ["location", "two-panel", "open-floor"],
    prompt: `LOCATION REFERENCE SHEET for "Midnight Bakery". One image, two equal panels of the same shop.

STYLE: Photoreal location photography, available practical light only, no people.

PLACE: A narrow neighborhood bakery after closing, pale tile floor, a wooden counter on the right, dark metal baking racks on the left, a fogged front window at the far end with one warm pendant lamp still on, trays of cooling bread on the racks, a broom leaning near the door.

LEFT PANEL: wide straight-on view down the length of the shop.
RIGHT PANEL: opposite angle from the window looking back toward the rear work door.

Leave a clear, empty stretch of tile down the center of both views so a character can be placed there later. No customers, no text on signage (blank or out-of-focus labels only), no watermarks. Keep the layout identical in both panels.`
  },
  {
    id: "env-ferry",
    title: "Dawn on a commuter ferry deck",
    category: "Environment",
    tags: ["photoreal", "establishing"],
    prompt: `Wide still photograph, 16:9. A nearly empty commuter ferry deck at first light, wet benches, a coiled rope, gulls off the port rail, a low chalky sky, the far bank just a dark strip. Cool color, no golden-hour glow. Motivated overcast daylight only. Photographed on a 35mm lens, horizon level, tack-sharp midground, natural grain. No people in the foreground, no readable signage, no watermarks.`
  },
  {
    id: "env-radio-tower",
    title: "Desert radio tower at noon",
    category: "Environment",
    tags: ["photoreal", "establishing"],
    prompt: `Wide still, 16:9. A lonely steel radio tower standing in pale alkali flats under a hard noon sun, a small unlocked equipment shed at its base, heat shimmer on the horizon, almost no clouds. High, clean sunlight, short shadows, slightly bleached color. 24mm lens, lots of sky, the tower fully in frame. No vehicles, no people, no logos, no added text.`
  },
  {
    id: "tex-remaster",
    title: "Texture remaster (generic)",
    category: "Texture / lighting",
    tags: ["edit", "texture"],
    prompt: `Remaster this exact image. Keep composition, identity, pose, wardrobe, and environment unchanged. Increase tactile sharpness: real skin or material micro-detail, cleaner edges, natural grain, richer but still plausible contrast. Do not restyle, do not change lens, do not add objects, do not beautify or smooth skin, do not add typography, and do not introduce upscale swirl or plastic sheen.`
  },
  {
    id: "light-window",
    title: "Add one window key light",
    category: "Texture / lighting",
    tags: ["edit", "lighting"],
    prompt: `Edit this exact image. Preserve composition, identity, pose, wardrobe, and setting. Relight with a single soft window source from camera left, cool daylight, a gentle falloff across the face or subject, and a barely visible bounce from the opposite wall. Remove any unmotivated rim or colored gel. Keep texture honest. No new props, no typography, no beauty retouching.`
  },
  {
    id: "vid-static-wait",
    title: "Static wait at a bus shelter",
    category: "Video — camera",
    tags: ["video", "static", "photoreal"],
    prompt: `VIDEO, 16:9, 8 seconds. Photoreal, natural grain, overcast late afternoon.

STYLE AND STORY: A woman in a rust-colored coat stands alone under a glass bus shelter, watching the road, a paper bag of groceries at her feet.

SHOT: STATIC, camera locked, medium-wide, her body in the right third, the empty road occupying the left. She shifts her weight once, glances up the street, and stays. One action only.

AUDIO: distant traffic, light wind in the shelter, no music, no speech, no subtitles.

ANCHOR: Keep the rust coat, the grocery bag, and her identity consistent if a reference is attached.
NEGATIVE: no on-screen text, no extra people, no bus actually arriving unless specified, no plastic skin, no camera body in the frame.`
  },
  {
    id: "vid-pan-kitchen",
    title: "Horizontal pan across a ship galley",
    category: "Video — camera",
    tags: ["video", "pan"],
    prompt: `VIDEO, 16:9, 8 seconds. Photoreal, warm practical tungsten.

PAN SHOT, purely horizontal, no tilt, no zoom, no roll. Start on a pot simmering on a cargo-ship galley stove, then pan right across battered steel counters, a swinging rail, stacked tin cups, and end on a cook in a white undershirt tasting from a wooden spoon, then looking up as if someone entered.

AUDIO: pot simmer, distant engine hum, one brief clink of metal, no music, no dialogue.
NEGATIVE: no on-screen text, no logos on tins, no camera shake, no extra crew walking through.`
  },
  {
    id: "vid-handheld",
    title: "Handheld follow down a stairwell",
    category: "Video — camera",
    tags: ["video", "handheld"],
    prompt: `VIDEO, 16:9, 10 seconds. Documentary feel, available light.

HANDHELD FOLLOW SHOT, natural micro-shake and drift, no whip pans. From behind, follow a teenager in a green hoodie descending a scuffed concrete stairwell two steps at a time, one hand on the rail, daylight growing as they near a ground-floor door. They push the door open at the end and we almost catch up.

AUDIO: footsteps, breath, hollow stairwell echo, door bar, no music, no speech.
NEGATIVE: no on-screen text, no extra people, no horror jump beats, no camera operator reflection.`
  },
  {
    id: "vid-overhead",
    title: "Overhead of a ceramic wheel",
    category: "Video — camera",
    tags: ["video", "overhead"],
    prompt: `VIDEO, 16:9, 8 seconds. Photoreal, soft north-window daylight.

BIRD'S-EYE SHOT, camera almost directly above a kick wheel in a small pottery studio. A pair of wet clay-covered hands centers a lump of clay, then opens it into a low bowl. Slow, stable, no orbit unless tiny. The wooden bat, water bowl, and a cut-off wire stay in their places.

AUDIO: wheel motor or kick rhythm, wet clay sounds, quiet room, no music.
NEGATIVE: no face unless a hand-and-forearm crop naturally includes one, no typography, no logo tools, no time-lapse jump.`
  },
  {
    id: "vid-dialogue",
    title: "Two-shot with one quoted line",
    category: "Video — dialogue",
    tags: ["video", "dialogue"],
    prompt: `VIDEO, 16:9, 8 seconds. Cinematic, modest depth of field, practical cafe lighting.

MEDIUM TWO-SHOT, camera nearly static with a very slow push. Two people sit across a small wobbly table by a rain-spotted window. The person on the left (tag a character sheet if you have one) listens, then the person on the right says, exactly:

"I already bought the tickets. You can still say no."

A short pause. The listener looks down at their cup, then back up. Do not add any other spoken lines. Lip sync only the quoted sentence. No burned-in subtitles and no extra voices.

AUDIO: quiet cafe murmur under the line, rain on the window, no music.
ANCHOR: Keep both identities consistent with any attached sheets; do not merge their faces.
NEGATIVE: no on-screen text, no extra diners sharp in the foreground, no plastic skin.`
  },
  {
    id: "seq-fifteen",
    title: "15-second cake courier sequence",
    category: "Multi-shot sequence",
    tags: ["video", "sequence", "drama"],
    prompt: `VIDEO PROMPT for Seedance 2.5, 16:9, 15 seconds. Photoreal, wet-street daylight, natural grain.

STYLE AND STORY: A courier on a cargo bicycle races a boxed wedding cake across a flooded downtown block and arrives in time.

REFERENCES: If sheets are attached, use them in listed order for the courier, the cake box, and the street. Do not invent a different face or a different box.

SHOT LIST:
Shot 1 (0-3s): WIDE ESTABLISHING, static. Flooded intersection, the cargo bike entering from the left, water up to the crank.
Shot 2 (3-6s): TRACKING, camera beside the front wheel, spray coming off the tire, the white cake box strapped down and visibly rattling but staying shut.
Shot 3 (6-9s): MEDIUM, a bus bows a wave toward him; he plants a foot, waits, then pedals through the calmer water. The box does not fall.
Shot 4 (9-12s): CLOSE-UP of his face, rain on his lashes, a quick determined breath, then he looks ahead.
Shot 5 (12-15s): WIDE, he rolls up onto a dry curb in front of a small brick chapel, plants the bike, and puts a hand on the box to check it. End held.

AUDIO: rain, tire spray, one bus hiss, breath, no music, no dialogue, no subtitles.
ANCHOR: Mustard windbreaker, the white cake box, and the courier's face stay consistent in every shot.
NEGATIVE: no on-screen text, no logos, no cake disaster, no injury, no extra riders, no jump cuts except at the marked shot changes.`
  },
  {
    id: "seq-anime",
    title: "30-second anime courtyard duel (staged)",
    category: "Multi-shot sequence",
    tags: ["video", "anime", "staging"],
    prompt: `VIDEO, 16:9, 30 seconds. Premium 2D anime, crisp line art, consistent character sheets if attached.

STAGING: The hero remains on screen left and the opponent remains on screen right in every shot. Do not let them swap sides during camera moves.

SPINE: Two students face each other in a quiet school courtyard at dusk, wooden practice swords, the first clash, a pause, a second clash, then the opponent yields.

Ask the model for one continuous 30-second generation with internal cuts, or generate these as separate shots:
0-5s WIDE, static, falling gingko leaves, both in ready stance.
5-10s FAST TRACK inward as they close the distance, swords still in hand.
10-16s IMPACT CLOSE-UP, blades crossed at center frame, sparks of dust, neither weapon leaves a hand.
16-22s REACTION, hero's face, breath, eyes still on the opponent, who is still on screen right.
22-30s WIDE again, opponent lowers the sword and bows, hero holds left side of frame, leaves still falling.

AUDIO: wind in leaves, wood clack on the two clashes, breath, no music, no extra voices.
NEGATIVE: no live-action photorealism, no on-screen text, no disappearing weapons, no side swapping, no extra fighters.`
  },
  {
    id: "product-ugc",
    title: "20-second unscripted-style mug review",
    category: "Product / UGC",
    tags: ["video", "product", "ugc"],
    prompt: `VIDEO, 9:16 or 16:9, 20 seconds. Natural indoor daylight, handheld but calm, photoreal.

The person in the character sheet sits at a kitchen table and reviews a plain matte stoneware mug from the prop sheet. No brand names. They turn the mug so we see front and handle, take a sip, and say exactly:

"This stays warm long enough that I actually finish the tea."

Then they set it down and give a small unimpressed-but-pleased shrug. One speaker only, lip sync the quoted line, no subtitles, no extra chatter.

Insert a 2-second tight shot of steam and the mug lip in the middle if the model supports multi-shot prompts.

AUDIO: quiet kitchen, cup-on-table click, the spoken line, no music.
NEGATIVE: no logos, no fake product labels, no typography, no extra people, no beautifying filter look.`
  },
  {
    id: "cartoon-shop",
    title: "Short cartoon flower-shop closer",
    category: "Stylized",
    tags: ["video", "cartoon"],
    prompt: `VIDEO, 4:3, 12 seconds. Stable 2D cartoon, limited palette, consistent line weight, no sudden 3D or photoreal turns. Keep the entire clip in this style.

A florist in a red apron closes a narrow shop during a thunderstorm. She locks the glass door, notices one paper lantern still lit in the window, hesitates, and leaves it burning. One line, quoted exactly, assigned to her:

"Leave it. Someone might still need the light."

SHOTS:
0-4s MEDIUM, rain streaks on the glass, she turns the key.
4-8s CLOSE-UP, she looks at the lantern, then at the wet street.
8-12s WIDE, she walks out of frame, the lantern stays lit, thunder in the distance.

AUDIO: rain, lock click, thunder, the spoken line, no music, no subtitles.
NEGATIVE: no style drift, no extra customers, no on-screen text, no color shift off the limited palette.`
  },
  {
    id: "soul-neutral",
    title: "Neutral head-and-shoulders training views",
    category: "Character sheet",
    tags: ["photoreal", "soul-id", "neutral-light"],
    prompt: `Create six separate but matching photoreal portraits of the same person, changing only the angle: front, three-quarter left, three-quarter right, profile left, profile right, and one tight close-up on skin texture.

Use boring, useful light: one large frontal soft source, no hard shadows, no rim, no color gel, no beauty dish drama. Plain mid-gray or mid-beige background. 85mm-style portrait framing, head and shoulders centered, eyes sharp, natural skin texture, relaxed mouth, no smile unless the person already has one in the reference.

If a photo is attached, preserve exact identity. These frames are for later relighting, so do not bake in cinematic lighting. No typography, no jewelry that was not in the reference, no retouching.`
  }
];
