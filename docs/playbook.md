# The Grayplate Playbook
*A working method for consistent, credit-efficient AI video, synthesized in our own words from Youri van Hofwegen's public YouTube tutorials and the free workflow docs he links in his descriptions. Every claim cites its source video. Nothing here comes from his paid or private material.*

Researched Dec 4, 2026 (America/Denver). Model names, credit prices, and limits are **as stated in the videos** and change often. Always check the live cost on the Generate button.

---

## 0. The one idea underneath everything
**The model fills in anything you leave out, and it fills it in differently every time.** Rerolls are where credits go, so the whole method is about leaving nothing to guess. Lock looks with images, lock events with a written plan, lock sound with written cues, and test cheaply before you pay for finals.
Sources: [QaG-biWIy3c](https://www.youtube.com/watch?v=QaG-biWIy3c), [eOZUjv2zKO8](https://www.youtube.com/watch?v=eOZUjv2zKO8), [PaDFM23THsM](https://www.youtube.com/watch?v=PaDFM23THsM), [Yr1iDC2yeA8](https://www.youtube.com/watch?v=Yr1iDC2yeA8)

## 1. Pipeline (in order)
1. **Story and plan in a chat model, before any credits.** Have the assistant offer 3–4 options per decision (job, look, signature mark) so you only choose. Name every character and keep the whole project in one chat. ([eOZUjv2zKO8](https://www.youtube.com/watch?v=eOZUjv2zKO8), [yLGpIGzVcCY](https://www.youtube.com/watch?v=yLGpIGzVcCY), [oSSffDH318s](https://www.youtube.com/watch?v=oSSffDH318s))
2. **Cut the story into generation-sized parts.** Each part should be exactly one generation (30 s is the current maximum on Seedance 2.5 and Kling 4.0). One cartoon used scenes of 20/30/30/20 s. ([yLGpIGzVcCY](https://www.youtube.com/watch?v=yLGpIGzVcCY), [oSSffDH318s](https://www.youtube.com/watch?v=oSSffDH318s))
3. **Design around what models do well.** Put hard things (crowds, ski tricks) in distant wide shots, keep extra characters' dialogue off-screen, and show the twist through a change in light or texture rather than big motion. ([ToJCymOSTyo](https://www.youtube.com/watch?v=ToJCymOSTyo), [xZx5940qoKE](https://www.youtube.com/watch?v=xZx5940qoKE) doc)
4. **Build every asset as an image first:** character sheets, prop and product sheets, and empty location plates. Save each as a reusable tagged Element. ([ZsrhdgG0I1E](https://www.youtube.com/watch?v=ZsrhdgG0I1E), [t9EWlMxuyPk](https://www.youtube.com/watch?v=t9EWlMxuyPk), [9l8LCZBDaiE](https://www.youtube.com/watch?v=9l8LCZBDaiE))
5. **(Optional) Storyboard panels.** Catching a missing beat on a storyboard costs one image instead of a whole video. ([Xe0HtOj0Ohg](https://www.youtube.com/watch?v=Xe0HtOj0Ohg) doc)
6. **Write the video prompt in labeled blocks** (§4).
7. **Draft at low resolution** (480p/720p), judging only timing and motion. Rerun drafts until they're right. ([M73BrFnVPA8](https://www.youtube.com/watch?v=M73BrFnVPA8), [QaG-biWIy3c](https://www.youtube.com/watch?v=QaG-biWIy3c), [PaDFM23THsM](https://www.youtube.com/watch?v=PaDFM23THsM))
8. **Final render, or upscale the draft keeper.** An upscaler raises only the resolution, and everything else stays. ([M73BrFnVPA8](https://www.youtube.com/watch?v=M73BrFnVPA8))
9. **Chain parts:** start each part from the previous part's last frame. Generate scenes one at a time, since the next can't start until the last frame exists. ([yLGpIGzVcCY](https://www.youtube.com/watch?v=yLGpIGzVcCY), [xZx5940qoKE](https://www.youtube.com/watch?v=xZx5940qoKE) doc)
10. **Assemble:** trim a few frames off each end of every clip, add VO, music, and captions **after** the cut, and cover jump cuts with B-roll. ([eOZUjv2zKO8](https://www.youtube.com/watch?v=eOZUjv2zKO8), [lCly-zH6A78](https://www.youtube.com/watch?v=lCly-zH6A78) doc)

## 2. Consistency system
### Character sheet (the core asset)
- **One image with three panels:** (L) full body front, **head deliberately cropped off**; (C) full body back with the head; (R) tight face close-up looking into the lens. Because the face appears only once, it gets described once, not three slightly different ways. ([ZsrhdgG0I1E](https://www.youtube.com/watch?v=ZsrhdgG0I1E), [eoSCoD--npk](https://www.youtube.com/watch?v=eoSCoD--npk) doc, [AYBn44tOLcE](https://www.youtube.com/watch?v=AYBn44tOLcE))
- **Flat, shadowless light on plain mid-gray.** White brightens the subject and black darkens it, and that exposure shift carries into the video. Any shadow in the sheet shows up later in scenes where it makes no sense. ([ZsrhdgG0I1E](https://www.youtube.com/watch?v=ZsrhdgG0I1E), [lCly-zH6A78](https://www.youtube.com/watch?v=lCly-zH6A78) doc)
- **Give the character one or two marks you can spot at a glance** (a mole, a ring, a scar) and check them in every scene. Ask for real skin: pores, fine lines, uneven tone, no retouching. For UGC, ask for an ordinary, believable person rather than a model. ([xZx5940qoKE](https://www.youtube.com/watch?v=xZx5940qoKE) doc, [M73BrFnVPA8](https://www.youtube.com/watch?v=M73BrFnVPA8), [eoSCoD--npk](https://www.youtube.com/watch?v=eoSCoD--npk))
- **Use the best photoreal image model for sheets** (he uses GPT Image 2.x Sunburst at max quality, 4K). The character is the one image worth overpaying for. ([Yr1iDC2yeA8](https://www.youtube.com/watch?v=Yr1iDC2yeA8))
- **Variants:** attach the base sheet and prompt only the new outfit or art style, then save each one as its own Element (for example @Tamsin_flight). ([ZsrhdgG0I1E](https://www.youtube.com/watch?v=ZsrhdgG0I1E), [t9EWlMxuyPk](https://www.youtube.com/watch?v=t9EWlMxuyPk))
- **For two or more characters,** add a line making them clearly different in age, build, colors, and outfit so they don't blend. ([Xe0HtOj0Ohg](https://www.youtube.com/watch?v=Xe0HtOj0Ohg) doc)
- **Older method (Sep 2026):** a 2-panel full body plus close-up on white, built from one real photo, for a self-avatar. He later moved to the 3-panel headless version on gray. ([M73BrFnVPA8](https://www.youtube.com/watch?v=M73BrFnVPA8), [H8WDehuVams](https://www.youtube.com/watch?v=H8WDehuVams))

### Product and prop sheets
- **Show every angle and every state the ad uses** (lid peeled, can open, pouring, button pressed or glowing). Otherwise the model invents the open state. Choose the panel count per product, such as 6, 9, or 10. ([eoSCoD--npk](https://www.youtube.com/watch?v=eoSCoD--npk), [hXvRwBx_LVI](https://www.youtube.com/watch?v=hXvRwBx_LVI), [PaDFM23THsM](https://www.youtube.com/watch?v=PaDFM23THsM))
- **Spell the brand letter by letter, then state that nothing else is printed.** That stops invented barcodes and second logos. ([eoSCoD--npk](https://www.youtube.com/watch?v=eoSCoD--npk) doc)
- **For real products,** take three plain phone photos (front, back, and three-quarter from slightly above). ([Xe0HtOj0Ohg](https://www.youtube.com/watch?v=Xe0HtOj0Ohg) doc)
- **Once one good product image exists,** attach it and say "keep this exact design" for every new angle. Re-describing it gives you a slightly different product each time. ([AYBn44tOLcE](https://www.youtube.com/watch?v=AYBn44tOLcE))

### Location plates
- **Describe the place as a real production still on location and keep it empty of people,** so the only people in a scene are the ones you tag. Leave open floor where the action happens. Use two light sources in different colors (cold window, warm candle) for a cinematic look. ([t9EWlMxuyPk](https://www.youtube.com/watch?v=t9EWlMxuyPk), [xZx5940qoKE](https://www.youtube.com/watch?v=xZx5940qoKE) doc)
- **Decide which practical lamps are on in the plate,** because lighting presets may use only real sources in the scene. ([t9EWlMxuyPk](https://www.youtube.com/watch?v=t9EWlMxuyPk) doc)

### References in the video prompt
- **Upload order sets the @image numbers,** so give every reference exactly one job. Call each location only in the shot where it's used. Kling 4.0 takes up to 15 references, and Seedance 2.5 takes up to 30 images, 10 videos, and 10 audio files. ([PaDFM23THsM](https://www.youtube.com/watch?v=PaDFM23THsM), [2b3Z4rW5VJc](https://www.youtube.com/watch?v=2b3Z4rW5VJc))
- **Describe the reference in words too, plus an "identical throughout" line** (face, hair, glasses, outfit), especially for 30 s shots. The images show the look, and the words say what can't change. ([PaDFM23THsM](https://www.youtube.com/watch?v=PaDFM23THsM), [eoSCoD--npk](https://www.youtube.com/watch?v=eoSCoD--npk) doc)
- **Trained Soul ID works only on Soul models.** Everywhere else, use the sheet. (Earlier research, [M73BrFnVPA8](https://www.youtube.com/watch?v=M73BrFnVPA8))

## 3. Camera and motion vocabulary
- **Four camera decisions:** shot type, angle, movement, and **lens** (wide stretches space, long compresses it; almost nobody writes this). Describe things in the order the camera reaches them. ([P3cxhr8FJa8](https://www.youtube.com/watch?v=P3cxhr8FJa8))
- **The camera is a decision, not a default.** Use handheld at arm's length for a selfie UGC drink ad, or a locked tripod at the desk edge so all motion comes from the person. ([eoSCoD--npk](https://www.youtube.com/watch?v=eoSCoD--npk) doc)
- **Give moves numbers:** "rises at 0.6 m/s for about 3 m" instead of "rises". ([lCly-zH6A78](https://www.youtube.com/watch?v=lCly-zH6A78) doc)
- **For fast action, a slower, deliberate camera move leaves the model less room to break things.** ([QzIOur5Hwb4](https://www.youtube.com/watch?v=QzIOur5Hwb4))
- **For 21:9, stage movement across the frame** (enter far left, spray across the full width) and track sideways rather than pushing in. Otherwise the extra width is empty. ([PaDFM23THsM](https://www.youtube.com/watch?v=PaDFM23THsM))
- **Aperture:** f/1.4 blurs the background, but only if there's depth in the frame. f/4 keeps a group sharp. ([t9EWlMxuyPk](https://www.youtube.com/watch?v=t9EWlMxuyPk))
- **Timed camera tags** start a move at a timestamp, and "without a cut" chains two moves in one shot. ([t9EWlMxuyPk](https://www.youtube.com/watch?v=t9EWlMxuyPk) doc)
- **Pacing:** fast cuts for the fight, then a switch to long, slow shots so it feels like an ending. Open in the middle of the action. ([yLGpIGzVcCY](https://www.youtube.com/watch?v=yLGpIGzVcCY))
- **Named move menu** (from his free "28 Higgsfield prompts" doc, in which each move gets one scene sentence and a 5 s clip): dolly in/out, fast dolly "rush", pan L/R, tilt up/down, lateral dolly L/R, 180° orbit, full 360 spin, slow arc, crane up/down, crane overhead, optical zoom in/out, crash zoom, vertigo (dolly-zoom), drone flyover, drone reveal, large drone orbit, top-down "god's eye", FPV drone, aerial pullback, and reveal-from-behind. **Pattern:** one move per clip, and the sentence describes what the move reveals, not the move's mechanics. ([L6HvJqW7knw](https://www.youtube.com/watch?v=L6HvJqW7knw) doc)
- **Keyframes:** keep the motion between frames simple. The more complex the in-between, the more likely the shot breaks. ([PaDFM23THsM](https://www.youtube.com/watch?v=PaDFM23THsM))

## 4. Prompt structure (video)
A merged version of his public structures ([QaG-biWIy3c](https://www.youtube.com/watch?v=QaG-biWIy3c), [2b3Z4rW5VJc](https://www.youtube.com/watch?v=2b3Z4rW5VJc), [PaDFM23THsM](https://www.youtube.com/watch?v=PaDFM23THsM), [P3cxhr8FJa8](https://www.youtube.com/watch?v=P3cxhr8FJa8)):
1. **STYLE + STORY:** one sentence covering look, subject, and the hook that makes it worth watching.
2. **WORLD RULES:** how this world works (every vehicle flies; everyone is frozen except the agent). Skipping this is a named cause of ruined generations.
3. **FIRST FRAME:** exactly what the opening image shows.
4. **CHARACTERS / REFERENCES:** who is @image1 or @Name, described in words, plus the "identical throughout" line.
5. **SHOTS / BEATS with timestamps:** one action and one camera move per beat. Dialogue goes in quotes inside the beat where it's spoken.
6. **LIGHT & COLOR:** name the actual light sources rather than a mood.
7. **DIALOGUE block:** every line again, in spoken order, with language, accent, and delivery ("short, shouted"). Add: "Nothing is spoken outside these quoted lines."
8. **AUDIO/SOUND:** each cue with an in-point and an out-point. For music, split it into MUSIC (BPM, instruments) and SOUND CHARACTER (room, crowd, mic distance). Seedance always generates audio, so control it.
9. **NEGATIVE / AVOID:** built from failures you've actually seen. Put a hard exclusion in both the first line and the avoid list ("no rain").

**Images:** pin one exact moment (blades already crossed, sparks midair). For photoreal, say "a realistic photo" first, then focal length, depth of field, and aspect ratio. Quote every word of on-screen text and say where it goes. ([QzIOur5Hwb4](https://www.youtube.com/watch?v=QzIOur5Hwb4), [1e7aHqAlRtY](https://www.youtube.com/watch?v=1e7aHqAlRtY) doc, [Yr1iDC2yeA8](https://www.youtube.com/watch?v=Yr1iDC2yeA8))

## 5. Model notes (as stated in his videos; these change fast)
| Model | Use it for | Watch out for | Source |
|---|---|---|---|
| Seedance 2.5 | Realism, dialogue and lip sync, up to 30 s, many references, can pin a last frame | Most expensive (~16 credits/s in one test); region-locked in some apps | [QaG-biWIy3c](https://www.youtube.com/watch?v=QaG-biWIy3c), [hXvRwBx_LVI](https://www.youtube.com/watch?v=hXvRwBx_LVI), [lCly-zH6A78](https://www.youtube.com/watch?v=lCly-zH6A78) |
| Seedance 2.5 Draft | 480p prompt test | Low quality is expected, so judge only the motion | [QaG-biWIy3c](https://www.youtube.com/watch?v=QaG-biWIy3c) |
| Seedance 2.x edit | Restyle real footage with one instruction prompt | State what must stay (camera, gestures) | [2b3Z4rW5VJc](https://www.youtube.com/watch?v=2b3Z4rW5VJc) |
| Kling 4.0 | Stylized, anime, and 3D up to 30 s, keyframes (up to 10), omni-reference (up to 15) | Plastic textures on realistic action, weak with people in product ads | [PaDFM23THsM](https://www.youtube.com/watch?v=PaDFM23THsM), [hXvRwBx_LVI](https://www.youtube.com/watch?v=hXvRwBx_LVI), [saUoEpQBVGk](https://www.youtube.com/watch?v=saUoEpQBVGk) |
| Wan 3.0 Prime | Anime and fast action, best-value ad model (~7.7 credits/s) | Occasional glitches, skipped beats | [QaG-biWIy3c](https://www.youtube.com/watch?v=QaG-biWIy3c), [hXvRwBx_LVI](https://www.youtube.com/watch?v=hXvRwBx_LVI) |
| MiniMax H3 | Cheap short ads, sharp text | 15 s maximum, 2K only | [hXvRwBx_LVI](https://www.youtube.com/watch?v=hXvRwBx_LVI) |
| GPT Image 2.x Sunburst | Photoreal sheets, readable text, big group scenes | Slower and ~5× pricier than Nano Banana, can add unrequested text | [Yr1iDC2yeA8](https://www.youtube.com/watch?v=Yr1iDC2yeA8), [gXs4Bif1xPA](https://www.youtube.com/watch?v=gXs4Bif1xPA), [tVb3rQuTB1g](https://www.youtube.com/watch?v=tVb3rQuTB1g) doc |
| Nano Banana 2.x / Pro | Cheap and fast all-rounder, edits where nothing else may change | Plastic textures, weaker layouts | [lKJbWLqA8FM](https://www.youtube.com/watch?v=lKJbWLqA8FM), [0_uKFqBPS9Q](https://www.youtube.com/watch?v=0_uKFqBPS9Q) doc |
| Seedream 5.0 Pro | Stylized images with close prompt-following | — | [lKJbWLqA8FM](https://www.youtube.com/watch?v=lKJbWLqA8FM) |
| Cinema Studio | Director controls: genre, era, tempo, lens, aperture, light presets, palettes, emotion wheel | Change one control at a time to learn them | [t9EWlMxuyPk](https://www.youtube.com/watch?v=t9EWlMxuyPk) |
| Genjutsu / Katana (via MCP) | Swap your character into stand-in motion, or recut to a reference edit's rhythm | — | [AYBn44tOLcE](https://www.youtube.com/watch?v=AYBn44tOLcE) |

## 6. Credit-saving habits
- **Price check before every click.** The same 5 s shot cost 15 vs 110 credits depending on resolution and audio. ([M73BrFnVPA8](https://www.youtube.com/watch?v=M73BrFnVPA8))
- **Draft, then upscale:** 480p for 8 s cost ~20 credits, versus 176 at native 4K on another model. ([M73BrFnVPA8](https://www.youtube.com/watch?v=M73BrFnVPA8)) On Kling, 720p was 300 vs 540 credits for 1080p over 30 s. ([PaDFM23THsM](https://www.youtube.com/watch?v=PaDFM23THsM))
- **Pay only for the length the story needs.** If it's done in 20 s, don't buy 30. ([PaDFM23THsM](https://www.youtube.com/watch?v=PaDFM23THsM))
- **A failed render may be refunded, but a finished wrong one isn't.** Precision protects the budget. ([PaDFM23THsM](https://www.youtube.com/watch?v=PaDFM23THsM))
- **Reread scripts before expensive talking-avatar runs** (~1,000 credits), because one changed word means a full rerun. ([Yr1iDC2yeA8](https://www.youtube.com/watch?v=Yr1iDC2yeA8))
- **Agents:** set "confirm before generating" to always, ask for a cost estimate and an OK before every run, and never auto-regenerate. ([xZx5940qoKE](https://www.youtube.com/watch?v=xZx5940qoKE) doc, [Xe0HtOj0Ohg](https://www.youtube.com/watch?v=Xe0HtOj0Ohg) doc)
- **Change one variable per reroll** so you know what fixed it. Patching one word at a time on final quality is the expensive way to learn. ([QzIOur5Hwb4](https://www.youtube.com/watch?v=QzIOur5Hwb4))
- **Use cheaper models for B-roll** (Seedance 1.5 Pro at 720p/15 s, or a cheap image model for food and product shots). ([lCly-zH6A78](https://www.youtube.com/watch?v=lCly-zH6A78) doc)

## 7. Failure modes and fixes
| Symptom | Likely cause | Fix | Source |
|---|---|---|---|
| Face changes between shots | Text-only identity | Sheet + Element tag, and repeat "identical throughout" | [ZsrhdgG0I1E](https://www.youtube.com/watch?v=ZsrhdgG0I1E), [PaDFM23THsM](https://www.youtube.com/watch?v=PaDFM23THsM) |
| Props vanish or reappear | Mood words, no stated action | Say what the hands do with the object the whole time | [QzIOur5Hwb4](https://www.youtube.com/watch?v=QzIOur5Hwb4) |
| Same prompt, totally different video each run | Prompt too loose (L1) | Name the subject, action, light source, and camera | [P3cxhr8FJa8](https://www.youtube.com/watch?v=P3cxhr8FJa8) |
| Plastic skin | No texture language, cheap model | Pores, fine lines, grain; a stronger photoreal model | [M73BrFnVPA8](https://www.youtube.com/watch?v=M73BrFnVPA8), [PaDFM23THsM](https://www.youtube.com/watch?v=PaDFM23THsM) |
| Model writes its own dialogue | No exclusivity line | "Nothing is spoken outside the quoted lines" | [eoSCoD--npk](https://www.youtube.com/watch?v=eoSCoD--npk) doc |
| Lip sync breaks | Product or hand covering the mouth | Keep objects beside the face | [eoSCoD--npk](https://www.youtube.com/watch?v=eoSCoD--npk) doc |
| Bystander stares into the lens | Crowd not directed | Describe backs and profiles, and end with "bystanders looking into the lens: zero" | [lCly-zH6A78](https://www.youtube.com/watch?v=lCly-zH6A78) doc |
| Unwanted rain or weather | Model adds genre defaults | Exclude it in the first line and in the avoid list | [PaDFM23THsM](https://www.youtube.com/watch?v=PaDFM23THsM) |
| Misspelled label, extra text | Text not pinned | Spell it letter by letter, then "nothing else printed"; zoom in on small print | [eoSCoD--npk](https://www.youtube.com/watch?v=eoSCoD--npk), [tVb3rQuTB1g](https://www.youtube.com/watch?v=tVb3rQuTB1g) doc |
| Fake app UI drawn on the image | Platform named in the prompt ("for an Instagram story") | Set the aspect ratio instead of naming the platform | [0_uKFqBPS9Q](https://www.youtube.com/watch?v=0_uKFqBPS9Q) doc |
| Characters swap sides | Sudden camera lift with two people | Add a screen-direction rule, avoid whip lifts | [QaG-biWIy3c](https://www.youtube.com/watch?v=QaG-biWIy3c) |
| Character duplicated for a moment | Many references or fast motion | Cut it out in the edit, or simplify the beat | [2b3Z4rW5VJc](https://www.youtube.com/watch?v=2b3Z4rW5VJc) |
| Typing or handling the whole time | No cap on product beats | "Handled in beat 4 only" | [eoSCoD--npk](https://www.youtube.com/watch?v=eoSCoD--npk) doc |
| Camera move happens at the wrong time | Models drift on timing | Check the real result and use the part that worked | [lCly-zH6A78](https://www.youtube.com/watch?v=lCly-zH6A78) doc |
| Objects move by themselves when someone sits or stands | Physics guess | Check the first second, regenerate, or hide it with a cut | [xZx5940qoKE](https://www.youtube.com/watch?v=xZx5940qoKE) doc |
| Scene doesn't start from the given frame | Chaining drift | Open on a new close-up so it reads as a cut | [xZx5940qoKE](https://www.youtube.com/watch?v=xZx5940qoKE) doc |
| Story beat missing from the video | Beat never visualized | Storyboard first, and check the shot list before the video | [Xe0HtOj0Ohg](https://www.youtube.com/watch?v=Xe0HtOj0Ohg) doc |
| Cutout looks pasted on | Light, camera motion, or blur mismatch | Match all three to the plate | [lCly-zH6A78](https://www.youtube.com/watch?v=lCly-zH6A78) doc |
| Background reads as edited | Background light doesn't match the subject | Match the color and direction of light | [1e7aHqAlRtY](https://www.youtube.com/watch?v=1e7aHqAlRtY) doc |

## 8. Ad and UGC formulas
- **UGC selfie ad (30 s):** creator sheet + product sheet; "filmed on the front camera" cues (arm's-length wobble, phone mic); 7 timestamped beats; casual quoted lines with ums and pauses; the product beside the face; the quoted-lines-only rule. Then dub into other languages, and beats without dialogue pass through untouched. ([eoSCoD--npk](https://www.youtube.com/watch?v=eoSCoD--npk), [lCly-zH6A78](https://www.youtube.com/watch?v=lCly-zH6A78) doc)
- **Problem → product → payoff with sound:** show the problem through audio (noise through a wall), have it cut out the moment the product is used, bring in music, then a 4 s end card. ([AYBn44tOLcE](https://www.youtube.com/watch?v=AYBn44tOLcE))
- **Premium TV spot:** no people, ~18 s, 4 shots with 3 hard cuts, a macro texture opening, a floating hero shot to finish, and a bass hit on each cut. ([AYBn44tOLcE](https://www.youtube.com/watch?v=AYBn44tOLcE))
- **Plan the end card inside the scene:** ask for empty space in the top half for the logo and offer text. Leave speech, music, and text out of the generation and add them in the editor so they stay editable. ([M9MGh5IF574](https://www.youtube.com/watch?v=M9MGh5IF574) doc)
- **Write the voiceover first in five parts.** Each part tells you which scene you need and how long it runs. ([M9MGh5IF574](https://www.youtube.com/watch?v=M9MGh5IF574) doc)
- **Mixed media:** keep the real product while flat 2D graphics animate around it, and say explicitly which elements are drawn flat. ([hXvRwBx_LVI](https://www.youtube.com/watch?v=hXvRwBx_LVI))
- **Scale with an agent:** state the target customer, the top 3 pain points, and hook angles, then write 20 scripts, measure, and write v2 from the winners. ([hgtsG5zfLoY](https://www.youtube.com/watch?v=hgtsG5zfLoY) doc)

## 9. Story formulas (series and short-form)
- **Micro drama:** a logline with a twist; the biggest cliffhanger on the last free episode; each episode opens on the prior final moment and ends before the decision; a small speaking cast; short place titles on room changes. ([N9-5yy56zww](https://www.youtube.com/watch?v=N9-5yy56zww))
- **Anime short:** start mid-fight, then a breather, then fight two, then a slow reunion. Show relationships through how characters address each other. ([yLGpIGzVcCY](https://www.youtube.com/watch?v=yLGpIGzVcCY))
- **Start/end-frame chain (older method):** five videos, each with a start-frame image, an end-frame image, and a motion prompt. Each end frame becomes the next start frame, and the motion prompt describes only the change. ([XwQCILAntsw](https://www.youtube.com/watch?v=XwQCILAntsw) doc)
- **Ambiguous line plus an emotion control:** write a line that could be good or bad news and let the delivery setting decide. ([t9EWlMxuyPk](https://www.youtube.com/watch?v=t9EWlMxuyPk))

## 10. Editing and finish
- **Add captions after cutting,** since they're timed to the audio. Cover word-removal jump cuts with B-roll. ([lCly-zH6A78](https://www.youtube.com/watch?v=lCly-zH6A78) doc)
- **Punctuation sets TTS pauses:** a full stop gives a real gap and a comma barely pauses. Try two voices for the same line. ([lCly-zH6A78](https://www.youtube.com/watch?v=lCly-zH6A78) doc)
- **Sharpening and color are separate fixes.** Don't add extra sharpening on top of an enhancer. ([lCly-zH6A78](https://www.youtube.com/watch?v=lCly-zH6A78) doc)
- **Cut on the line first, then snap to the nearest beat marker.** Use sparse beat markers under dialogue. ([lCly-zH6A78](https://www.youtube.com/watch?v=lCly-zH6A78) doc)

## Gaps and limits of this research
- **Of 288 channel videos, 187 are about AI image or video craft. The rest are agents, n8n, YouTube growth, and older content.**
- **Full transcripts were read for only 17 videos.** YouTube blocks caption download from this box (bot check), and the page-fetch route that worked was used sparingly. The other ~170 relevant videos are covered by their descriptions and chapters (200 saved) and by third-party public summaries (92 saved). Specific tips inside those unread videos may be missing here.
- **17 free author-published docs were downloaded** from links in his descriptions. About 15 more freebies are behind kit.com email signups and were **not** retrieved.
- **Credit prices, model versions, and limits are quoted as of each video.** Verify them in the app before relying on them.
- **The private pack (vault, generator system prompts, Doctor, course) remains unseen.** Nothing here comes from it.
