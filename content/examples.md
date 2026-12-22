---
navLabel: Examples
title: rig-c Examples — See the Rigs, Play Them Live, Rebuild Them
description: The 20 Family rigs (5 characters × 4 outfits) as a recorded preview and live in your browser with @rig-c/play, plus rigboy v2’s nine clips on 20 region pieces, and the inputs and commands that rebuild them.
keywords: rig-c examples, live demo, @rig-c/play, examples, rig-c trailer, reproducible rigging, Spine 4.3 examples
repoUrl: https://github.com/rig-c/examples
summaryForLlms: Examples in three steps: a recorded preview of the Family rigs, a live in-browser demo that plays all 20 Family rigs (5 characters × 4 outfits) with the published @rig-c/play, a separate rigboy v2 player with nine clips on 20 region pieces (0 meshes), then the sources and rebuild commands (rig-c/examples family suite, six standalone input sets, rig-c/trailer).
---
# Examples

See what the rigs look like, play one in your browser, then open the files and commands that rebuild it.

[`rig-c/examples`](https://github.com/rig-c/examples) holds the gate corpus and toolchain trials, including failures.

## 1. See the result

<figure class="figure-media">
  <div class="media">
    <video data-loop="the Family preview" controls muted loop playsinline preload="metadata" poster="/assets/family-preview-poster.jpg" width="960" height="832" aria-label="Recorded video: five rigged characters breathing and swaying in a light breeze">
      <source src="/assets/family-preview.mp4" type="video/mp4">
      <img src="/assets/family-preview-poster.jpg" alt="Five rigged characters standing side by side" width="960" height="832">
    </video>
  </div>
  <figcaption><span class="media-kind">Recorded video</span> The five accepted Family rigs, rendered from their real models with breathing, blinking and a constant light breeze — from <a href="https://github.com/rig-c/examples/tree/main/family">rig-c/examples</a> (<a href="https://github.com/rig-c/examples/blob/main/family/scripts/render-readme-preview.mjs">render recipe</a>).</figcaption>
</figure>

## 2. Play it live

{{live-demo}}

The live demo loads the published [`@rig-c/play`](/docs/play/) 1.12.0 from jsDelivr and the Family models from rig-c/examples at one pinned commit. Each rig plays its own `idle` — the only motion these models carry — with its physics; the blink and the breeze in the recording above come from the Family viewer, not from the models.

### rigboy v2 — nine clips on 20 region pieces

<span id="rigboy-seven-clips-and-an-aim-dial"></span>

{{rigboy-demo}}

rigboy v2 is a separate motion section beside Family: **20 region pieces** with circular joint caps (**0 meshes**; `19` body pieces at `416×624` and `gun.png` at `122×67`) on **40 bones**, **28 slots** (`20` attached regions, `8` unattached) and **10 constraints** (`6` IK, `4` transform). Both sections share the same loader, play/pause button and bone/mesh overlays (with `0` meshes, the mesh overlay draws nothing).

Select `idle` (`1.67 s`), `walk` (`1.00 s`), `run` (`0.67 s`), `jump` (`1.33 s`), `shoot` (`0.63 s`), `aim` (`0.00 s` static pose), `idle-turn` (`0.27 s`), `run-to-idle` (`0.27 s`) or `death` (`4.93 s`). Start loads the model and two atlas pages from [`rigboy/v2` at `97f34f35`](https://github.com/rig-c/examples/tree/97f34f352a720e4830c94cc1150d4f69505f9e14/rigboy/v2) and the published `@rig-c/play` **1.22.1** from jsDelivr. Measured decoded download: **1,353,981 bytes (1.35 MB)** for player (`624,707` B) + model JSON (`410,013` B) + two atlas pages (`251,383` B + `67,878` B); compressed transfer and cache hits vary. The no-JavaScript fallback plays the [recorded v2 nine-clip preview](/assets/rigboy-preview.webp).

`rigboy v2` derives its bone hierarchy, constraints and nine human animation timelines from Esoteric Software LLC's `spineboy-pro.json`; only the public-domain project file was used, and none of Spineboy's images are used or redistributed.

Limit: v2 keeps the nine human animations only, dropping Spineboy's `hoverboard` and `portal` clips (27 prop/effect bones, 26 slots and 4 board constraints), leaving 8 muzzle/crosshair slots unattached and `aim` as a `0.0000 s` static pose with no slider.

### Two scenes that follow the pointer

Each scene is a [composed take](/docs/play/#composed-takes): a rigged character and one or two painted plates on one stage, playing on its own until the pointer arrives. They run `@rig-c/play` 1.31.1 on pages of their own and need JavaScript. The pointer scene is about 14 MB and the parallax scene about 10 MB before transfer compression.

<div class="compare">
  <figure><a href="/demos/pointer-scene/" aria-label="Open the pointer scene"><img src="/assets/demos/pointer-scene.jpg" alt="Still from the pointer scene demo: a rigged character in front of a painted background, with a view that follows the pointer" width="1744" height="981" loading="lazy"></a><figcaption><a href="/demos/pointer-scene/">Pointer scene</a> — move across the picture to steer the view; move away and the scene plays on.</figcaption></figure>
  <figure><a href="/demos/parallax-scene/" aria-label="Open the parallax scene"><img src="/assets/demos/parallax-scene.jpg" alt="Still from the parallax scene demo: a rigged character between painted layers that follow the pointer in depth" width="1744" height="981" loading="lazy"></a><figcaption><a href="/demos/parallax-scene/">Parallax scene</a> — move over the picture and the layers follow in depth.</figcaption></figure>
</div>

## 3. Open the sources and rebuild

### The Family suite — 5 characters × 4 outfits (20 rigs, 396 parts)

[`rig-c/examples/family`](https://github.com/rig-c/examples/tree/main/family) starts from one wide group illustration (`1024×571` RGBA) upscaled with `4x-AnimeSharp` to `4096×2284`, decomposed with See-through in two passes (`full` + `head`), and rigged per character in four outfit sets (`office`, `homewear`, `swimwear`, `uniform`). Each rig's config pins its declared mesh and binding repairs (`declared-repairs.json`) by hash. The live demo links each rig's `config.json` and built model under the player.

From the repository root (Bun and Node on `PATH`), this rebuilds all 20 rigs from their configs and checks them against the stored outputs:

```sh
bun install --cwd family/tools/outline-field-islands --frozen-lockfile
node family/tools/verify-reproducibility.mjs --out /tmp/new-repro-evidence
bun family/tools/verify-accepted.mjs --out /tmp/new-family-evidence
```

### Standalone character inputs

| Key | Seed | Checkpoint | See-through Layers | Purpose |
| --- | --- | --- | --- | --- |
| `demo` | `71006` (+ hand detailer) | Hassaku XL (Illustrious) v1.3 Style A | 29 full + 29 head | The primary `@rig-c/parts` README character: twin tails, bow, layered skirt, arms held clear of the body. |
| `scarf` | `72004` | Pony Diffusion V6 XL | 29 full + 29 head | A very long red scarf with both ends hanging free, knit sweater and pleated skirt: the hanging element the others lack. |
| `three-quarter` | `250011` | Hassaku XL (Illustrious) v1.3 Style A | 29 full + 29 head | Head turned toward image left and tilted for head-frame turn measurements. |
| `wind` | `372108` | Hassaku XL (Illustrious) v1.3 Style A | 29 full + 29 head | Very long ribbon-wrapped twin tails and a wide two-layer skirt, painted for wind interaction. |
| `reference-sample` | `70011` | Pony Diffusion V6 XL | 29 full + 29 head | Regression fixture held to the reference implementation's outputs. |
| `reference-demo` | `71004` | Pony Diffusion V6 XL | 29 full + 29 head | Regression fixture held to the reference implementation's outputs. |

These are inputs — painting, See-through inputs and layers; [`@rig-c/parts`](/docs/parts/) keeps the configs and expected outputs under its own `examples/<key>/`.

### `rig-c/trailer` — the 12-second short

[`rig-c/trailer`](https://github.com/rig-c/trailer) is the loop on the landing page: a character on a swing breathes, tilts her head, smiles and looks around through a 2.5D depth turn, kicks her legs, hops and waves, her long hair draping over the seat on physics chains — 240 frames at 20 fps, rebuilt from one painting, two See-through layer sets and agent-authored configs:

```sh
git clone https://github.com/rig-c/trailer && cd trailer
pip install -r requirements.txt
./build.sh
```

Licences for all of these: [Licensing](/docs/licensing/).

## Pointer-follow slider example

[Run the pinned upstream look example](/docs/adapters/#run-a-pointer-follow-example) with complete download and start commands, declared dial bindings and cleanup steps. It uses the public Parts 1.34.0 slider fixture in PixiJS; it is separate from the depth-driven preview below.

## Preview: depth-driven head turn

<figure class="head-turn-feature">
  <a href="/demos/head-turn/" aria-label="Open the interactive head-turn demo"><img src="/assets/head-turn-yaw15.png" alt="The head-turn demo character rendered at a positive 15-degree yaw" width="1280" height="900" loading="lazy"></a>
  <figcaption>Standalone depth-driven head-turn demo; the Parts producer shipped separately in 1.68.0</figcaption>
</figure>

[Open the standalone interactive demo](/demos/head-turn/) (WebGL required) and move the pointer across the character. Its mesh vertices shift in the picture plane from precompiled depth samples; this is depth-driven parallax, not a rigid 3D head rotating to reveal unseen sides.

**How it is made.** It starts from two images: the painting the look example already rigs, and a depth map estimated from that same painting. No new art is drawn.

- **Depth becomes motion.** Each part is covered by a dense mesh, about 224,000 triangles in all. When the view turns, every vertex moves by its depth times the sine of the view angle. Near points shift further than far ones, and that is the parallax your eye reads as volume.
- **The head swings from the neck.** On top of the depth motion, the whole head moves as if on a lever 55 units long from the neck (the *Pivot depth* slider, 0–100). That is why the face follows the pointer instead of only shading in place.
- **Small features move as one piece.** Eyes, nose and ears each take a single depth value, so they slide without warping. The eyes also look at the pointer, inside the eyelids' outline.
- **Hair keeps its layers.** The fringe moves with the face, and the back hair shifts slightly the other way (10 % by default) so the head reads as having a back.

For the available routes, controls and playback evidence, compare [2D, depth-driven 2.5D and full 3D](/docs/capabilities/).

**The released producer.** `@rig-c/parts` has shipped a 2.5D head-turn producer since [1.68.0](https://github.com/rig-c/parts/releases/tag/v1.68.0). Its depth comes from See-through's layer sheets through `config.depth`, or from per-part maps of a depth model you run, through `depth-prepare` and `depth-apply`. Either way, declare `config.turn.roles`: `surface` for depth-sampled grid surfaces, `unit` for features that move together, and `rear` for the back layer. The rig stage writes `turn` and `tilt` animations driven by `yaw_dial` and `pitch_dial`; Core projects the depth samples. See [Parts: depth-driven head turns](/docs/parts/#depth-driven-head-turns) and the [feature page](https://github.com/rig-c/parts/blob/main/docs/DEPTH.md).

The demo above is a separate, precompiled implementation with its own pointer and gaze controller. It has not been rebuilt here with the released producer, and the producer's grid and controller behavior are not claimed to match it. The demo's original preview caption belongs to that earlier snapshot; the release status here describes the package.

<!-- SOURCES (not published)
- family preview: examples family/README.md "움직이는 미리보기" (5 accepted models, breathing, blink, breeze 4, render-readme-preview.mjs)
- 20 rigs / 396 part rows / outfits / config paths / repro commands: family/README.md §현재 승인된 입력과 재검증
- every model carries one animation, idle; stage 800x2284; 2 files per rig; jsDelivr CORS: demo survey of all 20 models at c239b09
- blink from the viewer's adjust, not the model: family/viewer/index.html lines 545-568
- family-preview.mp4: encoded by scripts/encode-video.sh from examples@13cfd38 family/docs/family-preview.webp (67 frames, 3.333 s per family-preview.json; lineup and overlap order from examples #98 and #100, rigs unchanged) at 20.1 fps over the page --bg #070b18; loop seam 0.914 vs max step 1.197 (scripts/loop-seam.py)
- standalone table: examples README Layout table; trailer: rig-c/trailer README
- released-producer paragraph re-read 2026-11-01 against @rig-c/parts 2.0.3 (config.depth, depth-prepare, depth-apply, turn.roles); first release from the 1.68.0 line below.
- release reconciliation: npm @rig-c/parts@1.68.0 tarball README and src/turn.ts buildDepth25DTurn; AUTHORING.md turn row and CHANGELOG at npm gitHead 89a7671229d155976fc8b5e87ffd6459301ff7b9. README still has pre-consumer wording; turn contract, shipped code and release changelog establish the released path.
- demo mechanics read directly from bundle/app.js draw(): sx=sin(x*15deg), sy=sin(y*12deg); base + basis*depth shift + common pivot + gaze, no rigid xyz rotation or cosine narrowing. Original snapshot unchanged.
- head-turn preview: demos/head-turn (approved bundle, tree 46477ab4), poster assets/head-turn-yaw15.png, rig-c.github.io#79
- how it is made: rig-c/parts#763 accepted v4 behaviour + plan comment 6406395097 (delta = Z*sin(view), pivot 55 / 0..100, eye/nose/ear units, gaze in aperture, fringe on face, rear counter 10%); 224,144 triangles from the bundle README/handoff; depth map estimated from the look atlas; dials-not-pointer ruling #763 comment 6406405223
- two scenes (2026-12-23, rig-c.github.io#171): Play 1.31.1 = demos/{pointer,parallax}-scene/package-manifest.json; sizes = runtime.js + model JSON + two PNG pages + scene report on disk: pointer 14,138,836 B, parallax 10,036,929 B (the page requests no .atlas or .spine.json; it requests the model twice, counted once)
- assets/demos/{pointer,parallax}-scene.jpg: canvas of each demo page at 1744x981 (Playwright Chromium, viewport 1280x800, device scale 1744/810, pointer at the canvas centre, 40 virtual frames of 50 ms after data-ready), trimmed from 1745x982, JPEG quality 0.8
- rigboy-preview.webp: scripts/play-capture-webp.ts on rig-c/examples@97f34f352a720e4830c94cc1150d4f69505f9e14 rigboy/v2/build/* with @rig-c/play@1.22.1, --anim idle,walk,run,jump,shoot,aim,idle-turn,run-to-idle,death --fps 12 --frames 130 --no-poster (502x640, scale 0.53719)
-->
