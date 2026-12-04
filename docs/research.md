# Public research: Youri van Hofwegen’s Higgsfield Bonus Package

**Date researched:** December 4, 2026 (America/Denver)  
**Purpose:** Document what is *publicly* available so Logan can rebuild equivalent tools from public information.  
**Scope rule:** Official pages, YouTube videos and public transcripts, public reviews and write-ups, public Google Docs, and open-source repos. No leaked, pirated, or paywalled pack files were downloaded, linked, or used.

---

## 1. What the package is

The Higgsfield Bonus Package is a set of helper tools and a private community that Youri van Hofwegen (independent creator, not Higgsfield staff) offers free when someone starts a **paid** Higgsfield plan through his affiliate link. He states the pack is “normally $497.” Higgsfield pays him a referral commission; that is why the pack is free to the customer.

Access is delivered through a private Skool group after he matches the signup email (typically within 24 hours). Access ends if the Higgsfield plan is canceled or refunded. Existing paid accounts usually cannot be moved onto his referral.

**Primary sources**

- https://higgsbonuspackage.com/
- https://www.skool.com/higgsbonuspackage/about (private group; about page is public; ~179 members at fetch time)
- https://www.youtube.com/watch?v=hiCROpn8-EQ — “How to Get my Higgsfield AI Bonus Package for FREE!”
- Claim page referenced in earlier public materials: https://higgsbonuspackage.com/claim
- Contact listed on that claim flow: youri@higgsbonuspackage.com
- Partnerships email listed on Meta Movies pages: yvh (at) youripartnerships.com

The same claim site appears to be used by at least one other affiliate (Roboverse) at https://higgsbonuspackage.com/robo, with a similar feature list. That is a distribution note, not a second pack.

---

## 2. The six named components

Official marketing lists four tools plus a private group and “every future tool.” The Skool about page names six product pieces:

| Name | Official one-line description | Best public evidence of actual behavior |
|---|---|---|
| **Prompt Vault** | Hundreds of tested image/video prompts; most cards play the finished clip; search, copy, run | Described on the site and in the promo video. The library itself is not public. |
| **Prompt Generator** | Plain-English idea in; a prompt written the way the chosen model wants it out | UI and I/O shown in several tutorials (see §4). |
| **Character Sheet Maker / Sheet Maker / Character Sheet Generator** | Builds a multi-view character (or prop/location) reference from a short description so the face stays consistent | UI, inputs, and layout rules shown in detail in tutorials (see §4). |
| **AI Filmmaker** | One idea in; a shot sequence out that is meant to cut as a scene; “prompts & workflow to create films, ads, cartoons & more” | Behavior described; less UI detail than the two tools above. |
| **Generation Doctor** | “Diagnose failed generations & learn how to fix them” | Named only on the Skool about page. No public demo, inputs, or sample diagnoses found. |
| **AI Video Course** | “Learn our complete creation workflow” | Named only on the Skool about page. His public YouTube tutorials appear to be the open version of that teaching. |

The marketing site also includes a private creator group and a promise that new tools are added to the account for free.

---

## 3. How each tool works (from public demos)

### 3.1 Prompt Vault

**Inputs / outputs / behavior (public):** A searchable library of “hundreds” of prompts Youri has already used. Most entries show the resulting clip on the card so a user can judge the prompt before spending credits. The user searches, copies, and runs the prompt in Higgsfield.

**What is not public:** The vault contents (the prompts and clips). No public dump, GitHub mirror, or review that quotes a representative set of vault entries was found. In “I Tried Higgsfield AI So You Don't Have To” (https://www.youtube.com/watch?v=iz4xHAl9xRc) he says every prompt from *that* video is inside the bonus package — those on-screen prompts were not published as a standalone public text file in sources retrieved here.

### 3.2 Prompt Generator

**Public UI / inputs** (especially https://www.youtube.com/watch?v=QaG-biWIy3c and https://www.youtube.com/watch?v=dZBAJNdFxzo):

- A short idea in everyday language
- Target model (example used: Seedance 2.5)
- Type (examples used: Auto, cartoon animation)
- Aspect ratio (example: 16:9)
- Duration (examples: 19 seconds, and a 20-second cartoon generation in the first-video tutorial)
- Optional attached reference images (character sheets, props) via a “plus image” control

**Public outputs / behavior:**

- Expands a short idea into a long, structured prompt. In the first-video tutorial, a ~290-character idea became ~1,800 characters.
- He says the generated prompt already contains the structure he teaches by hand: a style line, numbered/shot-by-shot camera direction, quoted dialogue, and a closing sound line (Frontier Models summary of the same video: https://frontiermodels.cc/video/how-to-make-your-first-ai-video-with-higgsfield-ai/).
- In the vintage-cartoon demo, the generator also added a consistency instruction to keep everything strictly black and white so the red car would not colorize mid-clip.
- One spoken input example from the API video: “a weed harvest filmed in three shots,” model Seedance 2.5, type Auto, 16:9, 19 seconds; the tool “gives me the full prompt with each of the three shots written out in detail.” The generated text itself was not published in a public transcript.

**Demo idea he typed** (spoken, first-video tutorial): Rocky and Peggy floating in their car high in the night sky after a UFO lifts them off a drive-in, with one line from each of them.

### 3.3 Character Sheet Maker

**Public UI / inputs** (https://www.youtube.com/watch?v=QaG-biWIy3c, https://www.youtube.com/watch?v=lKJbWLqA8FM):

- What you are making: **character** or **prop** (three views) or **location** (two views)
- Quality: “max” for a sharper 4K render
- “Start from scratch” (a reference-image path is implied but not fully documented in public text)
- Art style, including a custom style pasted once and reused on every sheet in a project
- A short plain-language description. Example he used: Rocky, “a greaser in his early 20s with a big dark pompador and a black leather jacket,” about 190 characters, versus ~2,600 characters he says he wrote by hand for a character named Rosa. The description does **not** include panel layout; that is built into the tool.
- Prop example: “a cherry red 1959 convertible with big tail fins and the top down.”
- The November 2026 first-video tutorial says the sheet maker runs on the user’s own Higgsfield credits with **GPT Image 2.5 Sunburst**.

**Public output / layout rules he also teaches for hand-written sheets:**

- One image, three panels (characters/props): full-body front, full-body back, tight face (or hero-detail) close-up.
- In later tutorials (Oct–Nov 2026), the **front panel is deliberately headless** so the video model takes the face only from the close-up and does not morph it mid-clip. The back view keeps the head.
- Flat, shadowless, neutral gray background. He argues white or black backgrounds change exposure and that lighting in the sheet gets baked into later video.
- No printed numbers, scale markings, or brand text on prop sheets (those get distorted).
- For empty locations: leave a clear open floor in the center so the video model has space to place a character.
- Save the sheet as a Higgsfield **Element** (category: Character), then tag it in later prompts (example tag from a later video: `@glasshouse_woman`; example from the August consistency tutorial: `@Elias Row`).
- Attach up to several references in Seedance 2.5; **order matters** because it sets image numbers (logo = image 1, bottle = image 2, and so on in the pirate-ad demo). Prompts must say which image is which.

**Important public variation:** His September 25, 2026 public Google Doc (see §5) uses a three-panel sheet where the **left (front) panel still has the head visible**. The headless-front rule is taught in later videos. A rebuild should treat headless-front as the later published method, not as the only method he has ever used.

### 3.4 AI Filmmaker

**Public description:** Tell it your idea; it breaks the idea into shots that fit together. Plan the video first, then spend credits only on the shots you need. Skool copy: “get the prompts & workflow to create films, ads, cartoons & more.”

**What public tutorials show him doing instead of (or alongside) the pack tool:**

- Write the script and scene structure in Claude *before* generating visuals (anime workflow; credit-saving tutorials).
- Ask for story output in 30-second increments to match generator length limits.
- Use strict staging (hero holds screen-left, opponent holds screen-right across cuts).
- Feed the last frame of a clip back as a continuity reference for the next clip.
- Draft at 480p (he cites 15 credits vs 80 for the same shot at higher quality in one tutorial), then upscale keepers (he mentions Starlight Precise in a ReelStack write-up of the 13-minute credit video).
- When using an MCP agent, tell it to pause for approval after every step and never regenerate unless asked.

No public screenshot set was found that shows the Filmmaker tool’s full form fields or a complete sample output document from the pack itself.

### 3.5 Generation Doctor

Only the Skool one-liner is public. No UI, no sample “failed generation in / diagnosis out,” and no list of error classes from the tool itself were found.

Failure modes he *does* discuss in public tutorials, which are the only evidence for what a doctor-like tool would look at:

- Identity drift when a character is described in text only (beauty mark and jaw changing between scenes).
- Mood words (“epic,” “cinematic,” “high quality”) that do not pin down visible action; weapons or props vanish because the prompt never said how they are used.
- Naming a camera type in a way that accidentally renders a physical camera in the frame; fixed poses that look like mannequins (Frontier Models summary of the 17-minute video).
- Lighting and color baked into a Soul ID if training images are dramatically lit; he wants flat, neutral training frames.
- Hallucinated engraved text or logos on prop close-ups if “stay plain / no text” is not restated in every shot prompt.
- Two-handed physical interactions (e.g., shears cutting a stem) failing often; test cheap first.
- In-clip style morphs (live action into clay) failing; he prefers a hard cut.
- Characters swapping places during a sudden camera lift, even with reference sheets attached.
- Credit burn from starting at 1080p / long duration / audio on; Higgsfield shows the exact credit cost before submit, and he cites a 15 vs 110 credit swing on the same 5-second shot from resolution and audio alone (https://www.youtube.com/watch?v=M73BrFnVPA8).
- MCP agents looping and spending credits; require a pause-for-approval rule.

### 3.6 AI Video Course

No public syllabus, lesson list, or course video set beyond the YouTube channel itself. The public curriculum is effectively his Higgsfield tutorials (character consistency, credit-saving, first video, Cinema Studio, MCP, etc.).

A separate email lead magnet, “The Entire Consistency Workflow,” is gated behind a signup page at https://youri-van-hofwegen.kit.com/ffefe038fb. The form was not submitted; its files were not retrieved.

---

## 4. Key public videos and write-ups

| Video | URL | Date (as published) | Why it matters |
|---|---|---|---|
| How to Get my Higgsfield AI Bonus Package for FREE! | https://www.youtube.com/watch?v=hiCROpn8-EQ | — | Full spoken feature list and claim flow. On-screen UI described at https://www.vfxbreakdown.com.tr/article.php?id=1menjvd |
| STOP Wasting Credits & Master Higgsfield AI in 17/18 Minutes | https://www.youtube.com/watch?v=M73BrFnVPA8 | Sep 20, 2026 (Meta Movies lists 18:09) | Soul ID vs character sheet, cheap draft then spend, credit-cost check. Meta Movies: https://metamovies.ai/ai-movies/stop-wasting-credits-and-master-higgsfield-ai-in-18-minutes/ — Frontier Models: https://frontiermodels.cc/video/stop-wasting-credits-master-higgsfield-ai-in-17-minutes/ |
| Higgsfield MCP 2.0 Tutorial for Beginners (title also: “Higgsfield 2.0 is Here (Don’t Miss This)”) | https://www.youtube.com/watch?v=AYBn44tOLcE | Dec 2, 2026 | Connects Higgsfield to Claude; builds a three-panel sheet for a character named Jet on GPT Image 2.6; product references; 20s UGC review. Summary: https://frontiermodels.cc/video/higgsfield-2-0-is-here-dont-miss-this/ |
| Learn 97% of Higgsfield AI in 14 Minutes | https://www.youtube.com/watch?v=lKJbWLqA8FM | Oct 25, 2026 | Sheet maker + prompt generator shown in the product tour; Elements tagging; model comparison. https://frontiermodels.cc/video/learn-97-of-higgsfield-ai-in-14-minutes/ |
| How to Make Your First AI Video with Higgsfield AI! | https://www.youtube.com/watch?v=QaG-biWIy3c | Nov 9, 2026 | Best public demo of sheet maker + prompt generator I/O; prompt anatomy (style line, shots, dialogue, sound). https://frontiermodels.cc/video/how-to-make-your-first-ai-video-with-higgsfield-ai/ — https://metamovies.ai/ai-movies/how-to-make-your-first-ai-video-with-higgsfield-ai/ |
| How to Set Up & Use Higgsfield API in 2026 | https://www.youtube.com/watch?v=dZBAJNdFxzo | — | Prompt generator input/output example (weed harvest / three shots). |
| I Tried Higgsfield AI So You Don't Have To | https://www.youtube.com/watch?v=iz4xHAl9xRc | — | Panel-by-panel image prompting; he says those prompts live in the pack. |
| How to Make Consistent AI Characters in Higgsfield AI (Step by Step) | https://www.youtube.com/watch?v=ZsrhdgG0I1E | Aug 13, 2026 | Full public workflow for three-panel sheets, Elements, outfit and style variants. Transcript: https://ainotes.us/summary/how-to-make-consistent-ai-characters-in-higgsfield-ai-step-by-step |
| 9 FREE Prompts to Make AI Videos that Look Real (Cinematic AI) | https://www.youtube.com/watch?v=y8PJ3B38S2o | Sep 25, 2026 | Public Google Doc of 9 complete prompts (see §5). https://metamovies.ai/ai-movies/9-free-prompts-to-make-ai-videos-that-look-real-cinematic-ai/ |
| STOP Wasting Credits & Master Perfect AI Videos in 13 Minutes / Master Higgsfield AI in 13 Minutes | later 2026 uploads | Nov 24, 2026 for one version | Elements, 480p drafts, MCP pause rule, quoted on-screen text, Genjutsu. https://frontiermodels.cc/video/stop-wasting-credits-master-higgsfield-ai-in-13-minutes/ — ReelStack brief: https://reel-stack.com/learning/daily/2026-10-27 |
| EXACTLY How to Make an AI Short Film (Full Workflow) | https://www.youtube.com/watch?v=0v534yAyhwg | Jun 1, 2026 | Character / location / prop references, Cinema Studio, video-to-video continuity, CapCut assembly. Transcript: https://ainotes.us/summary/exactly-how-to-make-an-ai-short-film-full-workflow |
| How to Make VIRAL Anime Videos With AI (Full Workflow) | — (title confirmed on his channel / ReelStack) | ~Dec 1, 2026 brief | 30-second staged multi-shot anime prompting, screen-direction lock. https://reel-stack.com/learning/daily/2026-12-01 |

YouTube’s own caption API was blocked from this research environment (cloud IP). Transcripts and quotes above come from public third-party transcripts (AINotes), indexed captions in search results, official pages, Meta Movies, Frontier Models, ReelStack, and the public Google Doc — not from ripping the paid pack.

---

## 5. Collected public prompts (verbatim)

**Count:** 9 complete, author-published prompts, plus a handful of short spoken inputs and dialogue lines from tutorials. This is **not** the Prompt Vault. The vault is still private.

### 5.1 The 9 free cinematic prompts (complete, verbatim)

**Source (author-published, public):** Google Doc linked from the Meta Movies page for “9 FREE Prompts to Make AI Videos that Look Real (Cinematic AI)”  
https://docs.google.com/document/d/1ynZ6HD4o8zAeAjig8QbeRWA3U-BudmMMYfeRqAsbiFU/edit?usp=sharing  
Local copy: `sources/youri-9-free-cinematic-prompts.txt`  
Video: https://www.youtube.com/watch?v=y8PJ3B38S2o  
Retrieved December 4, 2026 via the document’s public text export.

The video itself describes seven prompting styles that these prompts demonstrate: image, texture, lighting, cinematic, negative, timestamp, cutscene, and anchor prompting, used with Claude + Higgsfield MCP, GPT Image 2, Nano Banana Pro, and Seedance 2.5.

**1. Character Sheet**

> A single horizontal studio reference sheet, three equal panels side by side, same man and same black zip sweater rendered identically across all three, seamless plain light-gray studio background, even soft studio lighting. Match his exact facial structure, eyes, nose, jaw, hairline, and hair texture precisely. LEFT PANEL: full-body front view, head and face fully visible, neutral expression, eyes to camera. CENTER PANEL: full-body rear view, head attached, showing natural hair fall and back construction. RIGHT PANEL: tight chest-up portrait, direct eye contact, the identity lock panel for close-up consistency. Texture fidelity throughout: real skin pore texture, visible stubble and follicle detail, natural skin micro-variation, real fabric weave, individual hair strand detail, subsurface scattering that reads as living biology. Zero airbrushing, zero plastic sheen, zero CG smoothness. Photographed on a 50mm prime lens, tack-sharp, natural film grain. Photographed not generated.

**2. Environment Base**

> Static half-body medium shot of the character, wearing the same black zip sweater, standing alone at the edge of a rain-slicked rooftop at night. City skyline and blurred building lights below, soft light rain falling, visible mist. Cool-neutral color grade with a faint cyan-blue night cast, no orange or amber warmth. Natural moody night lighting, practical light sources only. Photographed on a 35mm prime lens, tack-sharp, natural film grain, real skin and fabric texture.

**3. Texture Remaster**

> Remaster this exact image for maximum cinematic sharpness and texture fidelity, preserve the composition, the man's identity, pose, wardrobe, and the rooftop/city environment exactly as shown. Enhance: tack-sharp focus, real skin pore and fabric texture, crisp individual rain droplets, natural film grain, richer cool-neutral cinematic color grade, deeper contrast and cleaner blacks. Zero plastic sheen, zero softness, zero upscale artifacts.

**4. Lighting Revision**

> Edit this exact image, preserve composition, identity, pose, wardrobe, environment. Reduce and tighten the film grain, increase sharpness. Add a source of red light glowing in the background among the city lights, casting a subtle red rim/glow into the misty night air. Add a soft fill light hitting him from the side, separating him from the background with a visible highlight edge. Increase overall visual contrast, deeper blacks, cleaner separation, more dynamic range between the cool base grade and the new red accent light.

**5. Pan**

> PAN SHOT, the camera pans smoothly and horizontally across the scene, no tilt, no zoom, purely lateral movement. Starting framed on a man standing on a rooftop lounge terrace at night, several feet back from a waist-high glass railing, hands in pockets, confident relaxed stance. The camera pans right to reveal more of the blurred city skyline, a distinct red light source glowing among the distant buildings, and a soft side fill light modeling him against the cool-neutral cyan night base grade. Light rain falls throughout. NEGATIVE: no camera shake, no on-screen text, no leaning, no climbing.

**6. Handheld**

> HANDHELD SHOT, the camera is intentionally handheld throughout, natural shake and drift, a rawer documentary energy. A man stands alone at the edge of a rain-slicked rooftop at night, city lights blurred below, mist in the cool night air. He looks out at the skyline despite the unsteady camera. AUDIO: quiet ambient city hum, soft rain, no music.

**7. Bird's-Eye**

> BIRD'S-EYE SHOT, the camera is positioned directly overhead, top-down angle, cold and detached perspective. A man stands alone at the edge of a rain-slicked rooftop at night, seen from almost directly above, city lights and streets visible far below, his small isolated figure emphasized by the distant framing.

**8. Second Environment**

> Wide cinematic establishing shot of a small rural medical clinic, a modest single-story weatherboard building with a peaked corrugated roof and solar panels, a sign reading 'MEDICAL CLINIC', seen across a dusty gravel yard. A tall bare flagpole in the foreground, a wooden post-and-rail fence along the left edge, eucalyptus gum trees to the right. Dry golden grass, clear pale blue late-afternoon sky, warm low sun casting long soft shadows. Wide anamorphic aspect ratio composition, subtle letterbox framing feel, warm highlights with slightly desaturated cool shadows, naturalistic film color grade. Tack-sharp focus, fine photographic grain. Photographed on a cinema camera, not generated.

**9. 30-Second Master**

> Cinematic action sequence. The man in the reference image is the main character throughout, match his exact face, hair, and the black zip-up sweater in every beat. The setting is the rural clinic building and dusty gravel yard shown in the reference environment image, with its weatherboard walls, solar-panel roof, flagpole, wooden fence, and gum trees, keep this location consistent throughout. Warm late-afternoon light shifting to a dramatic overcast tone as the sequence escalates. ANCHOR: his black sweater and the clinic building's signage must stay visually consistent across every cut. 0-3s: STATIC SHOT focused on the upper section of the clinic roofline and solar panels, warm golden light. 3-6s: FAST PAN DOWN, camera whips downward to reveal the man just stepping out of the clinic's front door onto the gravel yard, he stops, alert. Cut to: 6-8s: CLOSE-UP on his face, he looks sharply to his right, curious. 8-10s: he then looks to his left, a clear two-second beat between the two glances. 10-12s: PAN SHOT, as he looks left the camera pans smoothly from his face to reveal a beautiful glossy red car parked nearby in the yard. 12-15s: TRACKING SHOT, he walks toward the car, reaching a hand out to admire it, warm reflected light on the paint. At exactly 15s: without warning a huge boulder crashes down from above and smashes directly onto the car, crushing it completely, dust and debris bursting outward, no people harmed. 15-18s: he recoils and stumbles back, then looks up sharply toward the sky in shock as multiple bright comets streak and fall across the sky in the distance. Cut to: 18-20s: CLOSE-UP of his face shot from a top-down bird's-eye angle, his expression shifts to alarm, he suddenly turns and starts running. Cut to: 20-30s: HANDHELD FOLLOW SHOT, camera chases him from behind at running pace, natural handheld shake, urgent documentary energy, the clinic and wrecked car blurring past as he sprints away, dust kicking up behind him. AUDIO: ambient wind and distress throughout, the boulder impact as a heavy crashing thud at 15s, distant rumbling as the comets fall, his running footsteps and breathing in the final beat, no music. Tack-sharp cinematic texture, natural film grain, real fabric and skin detail. NEGATIVE: no blood, no gore, no injury to the man, no on-screen text, no unintended jump cuts outside the marked cut points, no camera shake outside the final handheld beat.

### 5.2 Spoken inputs and lines from tutorials (not full packed prompts)

These were spoken in public videos. They are short user inputs or on-screen dialogue, not the long generated prompts.

**Sheet-maker / consistency tutorial inputs**

- Rocky: “a greaser in his early 20s with a big dark pompador and a black leather jacket.” Source: https://www.youtube.com/watch?v=QaG-biWIy3c (indexed captions / search snippets).
- Prop: “a cherry red 1959 convertible with big tail fins and the top down.” Same video.
- Prompt-generator idea: Rocky and Peggy floating in their car high in the night sky after a UFO lifts them off a drive-in, with one line from each of them (~290 characters). Same video. The ~1,800-character generated prompt was **not** recovered as public text.
- Prompt-generator idea: “a weed harvest filmed in three shots.” Source: https://www.youtube.com/watch?v=dZBAJNdFxzo. Generated shot list not recovered as public text.
- Character used in the August 13, 2026 consistency video: “Elias, a late-20s expedition cartographer,” with a detailed identity and outfit at the top of a three-panel sheet prompt. He says the exact woman-description prompt and “the whole workflow” are in that video’s YouTube description for free; that description text was not retrieved here (YouTube blocked, and the kit.com lead magnet was not opened). Source: https://ainotes.us/summary/how-to-make-consistent-ai-characters-in-higgsfield-ai-step-by-step and https://www.youtube.com/watch?v=ZsrhdgG0I1E.

**Soul ID training look** (spoken description of the prompt, not a clean copy-paste block) from https://www.youtube.com/watch?v=M73BrFnVPA8: six shots, changing only the angle — front, 3/4 left, 3/4 right, profile left, profile right, and one close-up on skin texture — with “soft, even light from one big frontal softbox with no hard shadows, no rim light, no color cast, a plain mid-grade background, and 85 mm portrait framing with my head and shoulders centered.”

**Dialogue he used inside scene prompts** (consistency video transcript):

- “Every chart of this valley is wrong. Good. Wrong means nobody’s been in it.”
- “All survey teams are ordered back below the pass. The route is closed.”
- “They’ll never print your name, Ro. The mountains don’t care who draws them.”
- “You drew this yourself. Men get buried over maps like this.”
- “Finally, I was looking for you. I want to talk to you about your maps.”

Outfit variants he prompted from the same base sheet (paraphrase of spoken results, not a verbatim prompt string): heavy winter wax jacket with shearling collar and beanie; white tee under a navy blazer; desert linen shirt and wide-brim hat; dark rain jacket, hood down; charcoal suit and white shirt. Style variants: anime, Pixar-like 3D, pixel art, heavy comic-book ink, claymation.

### 5.3 Prompts that were not collected (and must not be invented)

- The Prompt Vault’s “hundreds” of entries.
- The ~2,600-character hand-written Rosa prompt and the ~1,800-character generator output from the first-video tutorial (shown on screen, not found as public text).
- The exact first prompt of the consistency video (he points to the YouTube description / free workflow download).
- Any file from the private Skool group or the email-gated kit.com workflow.

---

## 6. Related public resources that are *not* the bonus package

Keep these separate. They are useful for a rebuild but are not Youri’s pack.

- **Higgsfield’s own AI Prompt Generator:** https://higgsfield.ai/ai-prompt-generator — official product; plain idea to a full prompt for named models.
- **Higgsfield official prompting guide:** https://higgsfield.ai/enterprise-help-center/platform/prompting — includes “write what is visible,” camera/light/sound examples, and official skills. Example contrast published there: weak “cool cinematic shot of a car, epic, fast, lots of movement” vs strong “low tracking shot alongside the car as it powers through a wet curve, headlights glowing, spray off the tyres, hard buffeting camera shake.”
- **Higgsfield MCP docs:** connector URL `https://mcp.higgsfield.ai/mcp`. Setup: https://higgsfield.ai/creator-hub/help-center/integrations/how-do-i-connect-higgsfield-to-ai-agent.md and https://higgsfield.ai/blog/Generate-AI-Videos-From-Claude-with-Higgsfield-MCP
- **Official skills repo** (third-party skill docs mention it): `higgsfield-ai/skills`, plus CLI `@higgsfield/cli`.
- **OSideMedia/higgsfield-ai-prompt-skill:** public third-party Claude skill for Higgsfield prompt construction and official-stack coexistence. Not Youri’s package. https://github.com/OSideMedia/higgsfield-ai-prompt-skill
- **AIcentury/claude-higgsfield-skill:** public repo described as turning ideas into character sheets, storyboards, and video prompts. Not Youri’s package. https://github.com/AIcentury/claude-higgsfield-skill
- **AriaCodez “Higgsfield Prompt Vault”:** a *different* creator’s public prompt page, not Youri’s vault. https://ariacodez.ai/resources/higgsfield-prompt-vault

No relevant Reddit threads or open-source *recreations of this specific bonus package* were found. No leaked-pack links are included here on purpose.

---

## 7. Gaps

1. The Prompt Vault corpus is private.
2. The Prompt Generator and Sheet Maker **system prompts / hidden templates** were never published; only inputs, outputs’ *shape*, and a few short user-side examples are public.
3. Generation Doctor has no public demo.
4. AI Filmmaker has a clear job description but almost no public UI or sample output from the pack tool itself.
5. AI Video Course content is not public as a course; YouTube is the stand-in.
6. Several long on-screen prompts were not recoverable as text because YouTube captions could not be fetched from this environment and no third-party transcript quoted them in full.
7. The August 2026 “free prompt in the description” / kit.com consistency download was not retrieved (signup wall).
8. Soul 2.0 / Soul Cinema are the only models a trained Soul ID works with, per the 17-minute video; a sheet is still needed for GPT Image, Cinema Studio, Seedream, Seedance, and others. That is platform behavior, not pack-tool behavior, but it matters for a rebuild.

---

## 8. Rebuild plan (public methods only)

A small static web app is enough. It does not need Higgsfield login. It should write prompts the user pastes into Higgsfield (or into Claude + MCP).

**Do not paste the nine Google Doc prompts into the app.** Use them only as a style reference: visible action, named camera moves, texture language, quoted dialogue, a sound line, an anchor line, and a negative line. Write original library entries.

Suggested modules (all implementable from public behavior):

1. **Prompt Generator** — Form: idea, image vs video, model, style, aspect ratio, duration, optional reference tags, optional dialogue. Output: a structured prompt with a style/story line, reference/anchor line, shot list or single moment, quoted dialogue, AUDIO line, NEGATIVE line, and texture/consistency notes.
2. **Character / Prop / Location Sheet Maker** — Form: type, name, description, art style, quality note, optional “headless front panel” (the later public method). Output: an original multi-panel reference prompt (gray, even light, no shadows, identity locked in the close-up).
3. **AI Filmmaker** — Form: idea, runtime, shot count, genre, characters, aspect ratio. Output: a shot list plus a per-shot prompt, with staging/continuity notes and a “draft at 480p first” reminder.
4. **Generation Doctor** — Form: what was asked, what came back, model, settings. Output: likely causes and a rewritten prompt, using only publicly discussed failure modes (identity drift, vague mood words, missing object action, baked lighting, unwanted text, credit-cost settings, etc.).
5. **Prompt Library** — Searchable original prompts, tagged by job (sheet, environment, camera move, multi-shot, product, stylized). User can copy and, later, add their own.

Optional: an OpenAI-compatible API key field in the browser so the templates can be rewritten by a model the user already pays for. The app must still work fully offline from templates.

Save the app under `/workspace/higgs-rebuild/app`. Do not push to GitHub until Logan asks.

---

## 9. Source file index (local)

- `sources/youri-9-free-cinematic-prompts.txt` — verbatim public Google Doc
- `sources/ainotes-consistent-characters-FULL.txt` — public AINotes transcript of https://www.youtube.com/watch?v=ZsrhdgG0I1E
- `sources/ainotes-short-film.txt` — public AINotes page for the June 2026 short-film workflow video
