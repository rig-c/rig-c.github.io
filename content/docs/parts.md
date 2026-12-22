---
navLabel: Parts
title: "@rig-c/parts: a 2D character rig from one painting"
description: A CLI for agents that turns one anime painting and its See-through layers into measured parts and a gated, packed Spine-format rig.
summaryForLlms: "@rig-c/parts is a Bun CLI that turns one character painting and its See-through layer decomposition into measured parts, a rig-c rig spec and an idle, gated and packed by rig-c into Spine 4.3 skeleton data."
packageName: "@rig-c/parts"
repoUrl: https://github.com/rig-c/parts
npmUrl: https://www.npmjs.com/package/@rig-c/parts
---
# @rig-c/parts

<p class="mod-role">One painting and its See-through layers in — measured parts, a drafted rig and a looping idle out.</p>

<figure class="mod-hero">
  <div class="media">
    <video data-loop="the parts loop" controls muted loop playsinline preload="metadata" poster="/assets/docs/parts-explode-poster.jpg" width="1280" height="720" aria-label="Recorded video: Character 1 assembled from her seventeen parts, dissolving into a labelled grid of those parts and back">
      <source src="/assets/docs/parts-explode.mp4" type="video/mp4">
      <img src="/assets/docs/parts-explode-poster.jpg" alt="Character 1 assembled from her seventeen parts" width="1280" height="720">
    </video>
  </div>
  <figcaption><span class="media-kind">Recorded video</span> Character 1's 17 parts from <code>out/parts/</code>. The assembled figure that opens and closes the loop is drawn at the positions <code>parts.json</code> records, in the rig's draw order; the labelled grid and the dissolves between them are this page's illustration.</figcaption>
</figure>

<p class="mod-skip">Skip to <a href="#install">Install</a> · <a href="#inputs-and-outputs">Inputs and outputs</a> · <a href="#limits">Limits</a> · <a href="#go-deeper">Docs</a></p>

{{thread:parts}}

Cutting a painted character into rig parts is slow, and the mistakes show up late: a layer holds the wrong pixels, a part leaves a hole, a chain swings a skirt about its middle. `rig-parts` measures each of these and prints the number, so an agent that cannot see the image can still tell where it went wrong. A refusal names the object, the value found and the value required; nothing is written after a red, and no value is invented where the input is silent.

## How Character 1 was made

### 1. Two See-through runs

<figure class="figure-wide">
  <img src="/assets/docs/parts-layers.jpg" alt="A sheet of every See-through layer of Character 1, each labelled with its tag, size and opaque pixel count" width="1400" height="1225" loading="lazy">
  <figcaption>The layers See-through returned — one run on the full figure, one on a square crop around the head, because a full-figure run leaves the eyes too small to separate. Each tile is labelled with its tag, size and opaque pixels.</figcaption>
</figure>

### 2. Parts, and what they miss

`assemble` merges the two runs into rig-space parts, then lays them back together and compares the result with the painting. The error map is the point of that step: it shows, in colour, the painting that no part holds.

<div class="compare cols-3">
  <figure><img src="/assets/docs/parts-painting.jpg" alt="Character 1's painting" width="315" height="900" loading="lazy"><figcaption>The painting</figcaption></figure>
  <figure><img src="/assets/docs/parts-recomposite.jpg" alt="The 17 parts laid back together" width="315" height="900" loading="lazy"><figcaption>The 17 parts, recomposited</figcaption></figure>
  <figure><img src="/assets/docs/parts-errormap.jpg" alt="Error map: the figure in grey with thin red and blue edges where the parts and the painting differ" width="315" height="900" loading="lazy"><figcaption>The error map</figcaption></figure>
</div>

<div class="compare">
  <figure><img src="/assets/docs/parts-painting-zoom.jpg" alt="Close-up of the painting: Character 1's left hand resting on her forearm" width="660" height="660" loading="lazy"><figcaption>The painting, around the resting hand</figcaption></figure>
  <figure><img src="/assets/docs/parts-errormap-zoom.jpg" alt="The same close-up on the error map: a thin red line along the hand and sleeve edge, with a few blue pixels" width="660" height="660" loading="lazy"><figcaption>The error map there: <strong>red</strong> is painting no part holds, <strong>blue</strong> is a part whose colour is more than 40 off</figcaption></figure>
</div>

For this build `parts.json` records a mean difference of 0.873 per pixel, 98.3% of pixels within 8, and 6,041 uncovered error pixels. The largest hole it lists is 834 px along the edge of `bottomwear`. A clean recomposite is what lets the rig move without showing the background through.

### 3. A drafted rig that idles

`propose` drafts bones, weighted meshes, regions and a looping idle over those parts, for a person or an agent to correct; `build` runs assemble, rig and check in one process and stops at the first refusal.

<div class="compare">
  <figure>
    <div class="media">
      <picture>
        <source srcset="/assets/docs/parts-idle.webp" type="image/webp" media="(prefers-reduced-motion: no-preference)">
        <img src="/assets/docs/parts-idle-poster.png" alt="Animation: Character 1 standing, breathing in its idle loop" width="244" height="640">
      </picture>
    </div>
    <figcaption><span class="media-kind">Animation</span> The idle, as <code>build --loop</code> wrote it: 41 frames at 12 fps, 0 to 3.33 s with both ends included. Here the same build plays the 3.33 s loop (40 frames, the 41st being where it wraps), drawn by <code>@rig-c/play</code> 1.12.0 over the page rather than by <code>rigc render</code>. With reduced motion on, the first frame stands still.</figcaption>
  </figure>
  <figure><img src="/assets/docs/parts-contact.jpg" alt="A contact sheet of the idle's 41 frames" width="401" height="775" loading="lazy"><figcaption><code>check</code>'s contact sheet of the same idle — what the measured bars read.</figcaption></figure>
</div>

The idle then goes on: [Pose](/docs/pose/) gives the same rig a recorded motion, and [Core](/docs/core/) is the compiler every one of these builds went through.

## How it works

1. **Inputs.** `painting` checks the painting against its body joints before any layer run. `inputs` cuts the two images See-through is fed: the painting on a white square, and a square crop around the head.
2. **Layers.** You run See-through by any route — a hosted demo, the upstream CLI, or ComfyUI. rig-parts reads its `.psd` or the ComfyUI wrapper form; an artist's own layered PSD works too, with no See-through step, and `layers --template` writes an empty one with the layer names the rig reads.
3. **Assemble.** The two runs merge into rig-space parts; uncovered holes are listed and the error map shows them. `check-parts` verifies the assembled files, and `rig-review parts` shows a person every part before anything is rigged.
4. **Propose.** Bones, meshes, regions and an idle are drafted with an overlay to correct against. It is a draft, not a step of `build`: you copy its sections into `config.json`, and LINT lines flag what still looks wrong.
5. **Build.** Assemble, rig and check in one process; compiling, gating and packing are rig-c's.
6. **Revise.** `remesh` refits one part's mesh, and `retune` replaces the constraints and the idle, on a rig that already passed. Both write a new revision and leave the input as it was.

**Key terms.** *See-through layers* — the painting's decomposition, one run on the full figure and one on the head. *Parts* — the merged, measured pieces in rig space (`parts.json`). *Proposal* — the drafted bones, meshes, regions and motion, to be corrected. *Config* — `config.json`, the character's part plan, head box, bones and idle; unknown or missing fields are refused by name. *FAIL line* — a refusal that names a rule and ends with `(see rig-parts guide <RULE>)`.

## Depth-driven head turns

The released 2.x package gives a rig a per-part depth sheet for every part that turns, so a painted head reads as having volume when its `yaw_dial` and `pitch_dial` move — the effect the [head-turn demo](/demos/head-turn/) shows. The feature page, written for a person deciding and trying, is [docs/DEPTH.md](https://github.com/rig-c/parts/blob/main/docs/DEPTH.md); the two routes it describes are:

1. **See-through's own sheets.** Enable `config.depth` and declare the sheets' polarity (`near`) and positive world-unit scale (`zScale`). See-through's sheets use `near: "black"`; a fallback sheet declares its own polarity and scale. A filename hint alone does not enable depth input, and a missing declared sheet is an error. `assemble` registers the sheets with the parts.
2. **Per-part maps from a depth model you run.** Two explicit stages sit between `assemble` and `rig`: `depth-prepare` writes one inference image per part on neutral grey with a source-hashed manifest, and `depth-apply` turns the model's floating-point maps (or signed normals for the face) into sheets at the medians and reliefs you declare, writing a relocated assembled directory and `depth-report.json`. Neither stage carries a model, weights or downloads. In side-by-side review this route read better than a single map of the whole painting.

Either way, declare `config.turn.roles`: at least one `surface` becomes a depth-sampled Core grid (or an authored weighted mesh keeps its skinning and takes per-vertex depth offsets); `unit` features move together at sampled or declared depths; `rear` parts follow the rear carrier. `turn.body.roles` adds an independent body yaw. The rig stage writes padded sheets and `depth_sheets.json`, and `turn` and `tilt` animations driven by `yaw_dial` / `pitch_dial` (`body_yaw_dial` for the body).

The [config contract](https://github.com/rig-c/parts/blob/main/docs/AUTHORING.md#3-configjson-field-by-field) documents the grid, pivot, rear counter-motion and refusals; the [per-part map contract](https://github.com/rig-c/parts/blob/main/docs/AUTHORING.md#per-part-provider-maps-897) documents the recipe, the map format and the `DEPTH_*` refusals. All turn-bound sheets in a group must share a polarity and scale. Surface grids default to 13 × 16 cells and are limited to 2,400 triangles per slot and 4,000 across surfaces. These are producer limits; the much denser [standalone head-turn demo](/examples/#preview-depth-driven-head-turn) is a separate implementation. An upright head is an input requirement: the rig stage warns by name (`RIG_TURN_HEAD_ROLL`) when the eye line it reads is rolled.

## Several characters in one scene

`compose` binds characters that already passed `build` into one rig. A scene file gives the canvas, each character's build folder and offset, any background or foreground plates, and the draw order from back to front:

```json
{ "spec": "spine-parts-scene/1",
  "canvas": { "width": 1664, "height": 1216 },
  "plate": { "image": "plate.png", "provenance": "generated" },
  "characters": [
    { "id": "left",  "build": "out-left",  "offset": [0, 0] },
    { "id": "right", "build": "out-right", "offset": [832, 0] } ],
  "order": [ "left", "right" ] }
```

```sh
rig-parts compose --scene scene.json --out scene
```

Every bone, slot and track keeps its name behind its character's id, so two rigs with a `face` do not collide. The scene can also carry its own clips and a keyed camera with pan and zoom. The result goes through the same Core gate and the same checks as a single character, and `scene.json` records what was placed where. [Play](/docs/play/#composed-takes) plays the scene in a page. Every field: [Composing several characters](https://github.com/rig-c/parts/blob/main/docs/AUTHORING.md#composing-several-characters-compose-issue-74).

## Install

```sh
npm i -D @rig-c/parts
rig-parts --help
```

The published package declares [Bun](https://bun.sh) 1.4.0 or later; `@rig-c/core` comes with it as a dependency. Which Spine terms apply depends on what plays the output: see [Licensing](/docs/licensing/).

## Inputs and outputs

| In | Out |
| --- | --- |
| One character painting (`painting.png`) | `check/build/skeleton.json`, `skeleton.atlas`, `skeleton.png` — Spine 4.3 data and one packed page |
| Two See-through layer sets (`full`, `head`), as the ComfyUI wrapper form or a `.psd`; or one layered PSD of your own | `check/build/skeleton.model.json` — the compiled model [Play](/docs/play/) loads |
| A character config (`config.json`) | `parts/*.png`, `parts.json`, the recomposite and its error map; `rig/rig.json` and `rig/motion.json` in rig-c's spec |
| Optional body-18 keypoints for `propose --keypoints` | `check/`: both gate files, the idle's frames, `contact.png`, `check.json`; with `--loop`, the idle as APNG and GIF |

## Limits

From the [README](https://github.com/rig-c/parts#what-it-does-not-do), [authoring contract](https://github.com/rig-c/parts/blob/main/docs/AUTHORING.md) and [depth feature page](https://github.com/rig-c/parts/blob/main/docs/DEPTH.md), read at 2.81.1:

- **Legacy turns use one ordering depth per layer.** A layer that crosses another can look right in the still and wrong in motion. The opt-in depth-sheet producer samples a surface per pixel instead; it does not turn the layer stack into unrestricted 3D geometry or supply unseen artwork. An authored weighted mesh becomes a depth-sampled surface only when `turn.roles` declares it one.
- **A single drawing has a turn range.** The default rated band is ±15° yaw and ±12° pitch. Going beyond it requires a declared alternate face drawing; depth samples alone do not draw the hidden side.
- **Depth is estimated elsewhere.** `depth-prepare` and `depth-apply` carry no model; the author runs the depth estimation and declares each part's median and relief. The report measures the sheet it wrote, not the shape's quality.
- **No expression axis, no lip-sync from audio, and no jiggle of its own.** The base rig's mouth is one layer. Mouth shapes and outfits exist as alternate sets: extra drawings you supply and declare (`assemble.alternates`), which the player switches by name. Expressions and soft regions can be [built on the rig it writes](https://github.com/rig-c/parts#what-can-be-built-on-top), but nothing here drafts or judges them.
- **Occluded pixels are See-through's synthesis**, not the artist's.
- **No success rate is claimed** — ten characters measured stage by stage is an existence proof, not a rate.
- **No WebP**: `loop` writes GIF and APNG.
- **The proposer reads tags, not pictures**, and reads the torso by screen y unless it is given keypoints; it does not estimate a pose itself.

## Go deeper

- [README: What it takes in](https://github.com/rig-c/parts#what-it-takes-in) and [What it gives out](https://github.com/rig-c/parts#what-it-gives-out)
- [README: The loop, for an agent](https://github.com/rig-c/parts#the-loop-for-an-agent), the full command sequence
- [README: What it does not do](https://github.com/rig-c/parts#what-it-does-not-do)
- [docs/AUTHORING.md](https://github.com/rig-c/parts/blob/main/docs/AUTHORING.md): every config field, what to read after each stage, every refusal
- [docs/DEPTH.md](https://github.com/rig-c/parts/blob/main/docs/DEPTH.md): depth-driven rigging for a person — what you get, the two stages, how to pick a painting and judge the result
- [docs/PAINTING.md](https://github.com/rig-c/parts/blob/main/docs/PAINTING.md): what makes a painting riggable
- [docs/STABILITY.md](https://github.com/rig-c/parts/blob/main/docs/STABILITY.md) · [NOTICE.md](https://github.com/rig-c/parts/blob/main/NOTICE.md) · [CHANGELOG.md](https://github.com/rig-c/parts/blob/main/CHANGELOG.md) · [npm](https://www.npmjs.com/package/@rig-c/parts)
- Character 1's own files: [its folder in rig-c/examples](https://github.com/rig-c/examples/tree/c239b09328ca7364361b9761fac817502c09ede0/family/roa)

<!-- SOURCES (not published)
- making order, inputs and outputs rows, limits baseline and alternate sets (2026-12-23): @rig-c/parts 2.81.1 (origin/main 0dc9466) — README "The loop, for an agent", Commands (painting, layers, check-parts, remesh, retune), "What it takes in", "What it gives out" (skeleton.model.json is the file Play loads), "What it does not do", "What can be built on top"; docs/AUTHORING.md "For artists: your own layered file" (layers --template), "check-parts", command reference rows for painting / remesh / retune, REMESH_OUT_FRESH (a revision is a new directory, never written over the input); rig-c/review docs/PARTS_VIEW.md (rig-review parts, before any rig is built). Supersedes the 2.0.3 pin for the Limits section only; the depth section keeps its own line below.
- install requirements: npm view @rig-c/parts@2.0.3 engines dependencies and package.json at gitHead 180dd54d525faa7c4556e024036e5afbc95b0563 (2026-11-01): bun >=1.4.0, @rig-c/core 3.0.0; media captions below retain their historical pins.
- depth section and the three Limits bullets it touches (2026-11-01): @rig-c/parts 2.0.3 at 180dd54 — cli.ts usage for depth-prepare (--parts, --config, --out) and depth-apply (--parts, --manifest, --config, --rig-config, --out), run with --help (refused by USAGE naming exactly those flags) and on an assembled public demo example; src/depthworkflow.ts (gray 128 inputs, source-hashed rig-parts-depth-inputs/1 manifest, DEPTH_GROUP_BINDING on a part outside turn.roles, relocated config + depth-report.json); src/turn.ts DEFAULT_TURN_GRID_25D [13,16], TURN_GRID_MAX_TRIANGLES_PER_SLOT 2400, _TOTAL 4000, YAW_DIAL_BONE/PITCH_DIAL_BONE/BODY_YAW_DIAL_BONE, FACE_RATED_YAW_BAND 15 / PITCH 12, narrowing:false on derive and deform keys; docs/AUTHORING.md "Per-part provider maps (#897)", "Per-layer depth sheets (#773)" (authored weighted surface meshes #795, turn.body.roles #787), "Head roll before a declared turn" (RIG_TURN_HEAD_ROLL); docs/DEPTH.md (the feature page this section links; its side-by-side-review sentence is the owner's eye verdict recorded there, not a measured score); v2.0.0 release notes "Depth-driven rigging". No new playback measurement.
- hero clip parts-explode.mp4 + poster: scripts/parts-explode.py (reads rig-c/examples@c239b09 family/roa/out/parts/*.png + parts.json via git show; assembled frames = parts.json x/y in list order, placement vs out/recomposite_rig.png mean abs diff 0.0134; grid layout and dissolves are illustration)
- Character 1 assets: rig-c/examples@c239b09 family/roa — docs/roa_layers_sheet.png, out/parts/*.png, out/parts.json (17 parts, recomposite: mean_abs 0.873, within_share 0.9831, uncovered_error_px 6041, holes[0] 834 px bordering bottomwear), out/recomposite_rig.png, out/recomposite_error_rig.png, docs/idle.gif (41 frames, 80 ms), out/check/contact.png
- red = uncovered error, blue = covered error (>40 off): rig-c/parts docs/AUTHORING.md lines 2200, 2633
- depth/turn reconciliation (historical, superseded by the 2.0.3 line above): npm @rig-c/parts@1.68.0 README (legacy depth, per-layer input), package.json (Bun >=1.4.0); src/turn.ts buildDepth25DTurn (shipped producer, narrowing:false), AUTHORING.md at npm gitHead 89a7671229d155976fc8b5e87ffd6459301ff7b9 turn row, depth-sheet section, RIG_TURN_GRID_BUDGET and CONFIG_FACE_BAND_EXCEEDED; CHANGELOG 1.68.0 #774/#777. Other limits below retain their original README evidence.
- 12 fps idle: 41 frames at 80 ms = 12.5 fps per GIF timing; check renders at 12 fps (rig-parts AUTHORING check row)
- parts-idle.webp + parts-idle-poster.png: scripts/play-capture-webp.ts --root <dir> --model build/skeleton.model.json --anim idle --fps 12 --frames 40 --settle 1 --out assets/docs/parts-idle, where <dir> holds node_modules/@rig-c/play 1.12.0 and build/ = examples@c239b09 family/roa/out/check/build/skeleton.atlas, .json, .model.json, .png (git show); player rig-c/getting-started@2928714 scripts/play.html + serve.ts; Bun 1.4.2, Playwright 1.63.0 / Chromium 153, libwebp 1.6.0; run 2026-10-20. idle duration from loadModel's assets.animations: 3.3333 s = 40 frames at 12 fps. build --loop's docs/idle.png and check's idle_frames hold 41 (0..3.333 s, both ends); the 41st is where the loop wraps, so a looping clip shows 40. The rig has physics (check.json loop_physics: 23 constraints) and play's seek starts it from rest, so the first pass does not close (captured seam 0.753 vs max step 0.649 over #070b18); --settle 1 draws the second pass, frame i = seek(3.3333 + i/12), which does (0.508 vs 0.649; a second settle loop gives the same seams). Framing as rigc render --max 640: union of player.bounds() at 60 fps + 4% pad -> 244x640, scale 0.27876, viewport x -440.24 y -65.03 w 875.10 h 2295.92 = check's idle_frames/idle/geometry.json viewport (docs/idle.png is 246x640). Two runs gave identical frames (40 PNGs concatenated md5 0e864e728428a22cb8d527fadb11c620) and identical WebPs. WebP lossy q85 -m 6 -exact, alpha lossless (max error 0), durations 27 x 83 ms + 13 x 84 ms = 3333 ms per loop, background 0,0,0,0: 700112 bytes (md5 4b914c51df8301b952c3c4f32a6620f2); q75 562916. Poster = captured frame 0, 103721 bytes, md5 c953414dc9eef098af89618c7a7cbe69. Alpha: corners 0, interior 255, 5252 edge px on frame 0; border alpha 0 on every frame. Fringe: over 232, whole-frame mean luminance vs check's frames +0.035, edge px (0<alpha<255) -1.48 (darker, not a grey halo); semi-transparent px average 2.3 darker than their brightest opaque neighbour. Loop seam (scripts/loop-seam.py over #070b18): WebP 0.963 vs max step 1.164 PASS (over #e8e8e8 0.954 vs 1.135 PASS). Against rigc (check's idle_frames f0000-f0039, same viewport), capture over 232: MAD frame 0 2.445, mean 2.165, max 2.445 - resampling (browser at scale 0.279) plus the physics phase (play's second pass vs rigc's first); against docs/idle.png (246 wide, best at a 1 px shift) mean 2.479.
- Replaced parts-idle.mp4 + poster (encode-video.sh from docs/idle.png, 41 frames, 246x640, opaque; loop seam 0.872 vs max step 0.937), deleted.

- published version 1.40.0; origin/main = tag v1.40.0 (8718427) — `npm view @rig-c/parts version`; `git rev-parse v1.40.0^{} origin/main`
- command name rig-parts — package.json "bin"; README.md:425-426
- takes one painting + See-through layers; merges into measured parts; authors weighted meshes, bone chains, looping idle; hands spec to rig-c to compile, gate, pack, render, check — README.md:3-8
- built for agents that cannot see the image; named numeric findings; refusal names object/value found/value required; nothing written after a red; no value invented — README.md:9-12
- artist's own layered PSD, one layer per part, no See-through — docs/AUTHORING.md:2100-2103 (§4 "For artists"); docs/PAINTING.md:16-21
- rig-parts never writes Spine data itself; check/build written by rig-c after its gate — README.md:160-161
- rig-c owns compile, gate, packer, renderer; rig-play is a DOM renderer — README.md:154-158
- getting-started for the machine that makes painting and layers — README.md:83-84
- sleeve layer holding torso etc. fail late — docs/PAINTING.md:5-6; skirt chain swung about its middle failed TIP_OVER_ROOT — README.md:34-37; uncovered holes — README.md:248-249
- one packed atlas page, like a Spine editor export — README.md:105-106
- check/build/skeleton.json/.atlas/.png = artifact, Spine 4.3, written by rigc build --pack, gated under rig-play — README.md:110
- parts/, parts.json (where every part came from), recomposite, error map — README.md:111
- rig/rig.json + motion.json in rig-c's spec — README.md:112
- check/: gate files, idle frames, check.json — README.md:113
- --loop: lossless APNG, indexed APNG, GIF — README.md:114
- inputs cuts painting on white square + head box crop — README.md:206-211, 294
- head run because full-figure eyes too small to separate — README.md:85-87
- See-through routes: HF Space, ModelScope, upstream CLI, ComfyUI wrapper; reads .psd or wrapper form — README.md:89-92, 169-174
- optional comfy adapter; nothing else needs ComfyUI — README.md:197-199, 215-216
- assemble merges two runs into rig-space parts, lists uncovered holes; error map red = no part covers — README.md:111, 300
- propose drafts bones, meshes, regions, idle, overlay; not a step of build; copy into config.json; LINT lines via --from-config — README.md:251-257, 282-283, 302
- build = assemble, rig and check in one process, stops at first refusal — README.md:310
- full run + head run — README.md:85-87
- uncovered hole: no later gate can see it — README.md:248-249
- config: part plan, head box, bones, idle; loader refuses unknown/missing field by name — README.md:93-100
- FAIL line ends with (see rig-parts guide <RULE>) — README.md:316; docs/STABILITY.md:37-38
- gate under rig-play profile — README.md:110, 158
- Bun 1.2+; npm i -D @rig-c/parts; rig-c as dependency — README.md:425-427, 435-436; package.json "engines"
- rig-parts --help has every flag — README.md:314; `bunx @rig-c/parts@1.40.0 --help` output
- Spine Editor licence for product use — README.md:445-447
- docs files exist and are what they say: AUTHORING (README.md:284-286), PAINTING (README.md:80-83), STABILITY (README.md:320-322), NOTICE (README.md:448-449), CHANGELOG.md (`git ls-tree origin/main`)
-->
