---
navLabel: Create
title: "@rig-c/create: from one painting to a rig and a directed animation"
description: Start a rig-c project from a painting. An agent works through four steps, tells you its plan once per step, and you choose the composition in chat.
summaryForLlms: "@rig-c/create scaffolds a rig-c project from one painting and keeps its record: step plans, choices made in chat and one current result per kind. A project moves through four steps: parts and meshes, rigging interview, rig and animation, direction. The agent tells its plan once per step and proceeds; no step waits for a signature or an approval. Review shows the current result and takes comments."
packageName: "@rig-c/create"
repoUrl: https://github.com/rig-c/create
npmUrl: https://www.npmjs.com/package/@rig-c/create
---
# @rig-c/create

## Install

```sh
bunx rig-create init p1 --painting ./painting.png --origin "My original painting" --owner-language en
```

Then ask it what to do:

```sh
bunx rig-create next p1
```

`next` lists the moves available now, who takes each one, and what the project is waiting for. Open `p1` with your agent and have it read the generated `AGENTS.md`.

Or install the canonical package globally:

```sh
bun add -g @rig-c/create
rig-create init p1
```

Requires [Bun](https://bun.sh) 1.4.0 or newer and Git. Choose one route and a new or empty `p1` folder. `init` creates the project, registers the painting, installs its pinned rig-c dependencies and makes its first Git commit. Without `--painting` and `--origin` it starts an empty project, and `next` asks for the painting. If dependency installation fails, the project still exists; run `bun install` inside `p1`, then commit `bun.lock`. `init p1 --no-install` defers that installation.

<p class="mod-role">The project layer: the folder a rig is made in, the agent's plan for each step, the choices you make in chat, and the current result of every step.</p>

<p class="mod-skip">Skip to <a href="#install">Install</a> · <a href="#inputs-and-outputs">Inputs and outputs</a> · <a href="#limits">Limits</a> · <a href="#go-deeper">Docs</a></p>

Create is where a rig starts. You bring a painting and say what you want; your agent does the work, and Create keeps the record: the plan for each step, your choices in your own words, and which files are the current result.

A project moves through four steps:

1. **Parts and meshes.** The agent prepares the layers, assembles the parts and shows the checked result.
2. **Rigging interview.** The agent explains how the character will be rigged and how it will deform. Say here if you want a 2.5D head turn: the rig can keep the painted view, turn the head with depth, or [turn the head and body](https://github.com/rig-c/create/blob/main/docs/INTERVIEW.md#post-production-choices-on-the-recorded-rig).
3. **Rig and animation.** The agent builds the rig and shows its motion.
4. **Direction.** You choose one composition in chat, with its camera and take length. The agent composes the take and shows it.

The agent tells you its plan once per step in chat and carries on; nothing waits for a signature or an approval. Say what you think at any time, in chat or as a comment in [Review](/docs/review/), which shows the current result. If you would rather not pick a composition, say so: the agent takes its recommended one, and the record says you delegated the choice. When earlier work changes, the agent rebuilds the results that depend on it.

## Inputs and outputs

| In | Out |
| --- | --- |
| A painting and a new or empty project folder | A project with the painting registered, pinned rig-c dependencies, an `AGENTS.md` for your agent and a first Git commit |
| The agent's plan for each step | Recorded step plans, which the agent may revise and propose again |
| Your composition choice in chat | The option set you were shown, your pick and your exact words |
| Checked output from Parts, Core and the composed take | One current result per kind: `outputs/parts/`, `outputs/rig/`, `outputs/motion/`, `outputs/direction/` |
| Comments sent in Review | Comments recorded with the files you saw, and what the agent changed or why it kept the output |
| A project at any step | `rig-create next p1 --json` reports the available next moves |

## Limits

- **Create defines the project and its direction**: [Parts](/docs/parts/) cuts parts; [Core](/docs/core/) compiles and gates rigs.
- **A fresh project is incomplete**: `rig-create interview --check p1 --json` exits nonzero while data is missing. Follow `next` rather than editing `project.json` by hand.
- **A sign-off is optional**: `signoff` records a person's words when they want to give them. No step waits for one, and it does not move the project.
- **Review takes comments, not decisions**: composition and other choices are made in chat, and the agent records your exact words.
- **A head turn belongs to the rig, not the take**: the direction step cannot time one. The default route needs a depth model you supply, and Parts rates the turn for about ±15° left and right and ±12° up and down ([what it will not do](https://github.com/rig-c/parts/blob/main/docs/DEPTH.md#what-it-will-not-do)).

## Go deeper

- [Install and start](https://github.com/rig-c/create#install-and-start) · [The four steps](https://github.com/rig-c/create#the-four-steps) · [Commands](https://github.com/rig-c/create#commands)
- [docs/INTERVIEW.md](https://github.com/rig-c/create/blob/main/docs/INTERVIEW.md) — step plans, the composition choice and how your words are recorded
- [docs/LIVE-REVIEW.md](https://github.com/rig-c/create/blob/main/docs/LIVE-REVIEW.md) — showing the current result in Review and closing comments
- [docs/PROJECT.md](https://github.com/rig-c/create/blob/main/docs/PROJECT.md) — project folder, stages, pausing, history
- [docs/CHECKS.md](https://github.com/rig-c/create/blob/main/docs/CHECKS.md) — refusal codes and how to clear them
- [npm](https://www.npmjs.com/package/@rig-c/create) · [Licence](https://github.com/rig-c/create/blob/main/LICENSE)

<!-- SOURCES (not published)
- Structure mirrored from content/docs/review.md: role, skip links, introduction, Install, Inputs and outputs, Limits, Go deeper. Install moved first for issue #140; no hero, historical case or historical character thread is claimed for Create.
- https://github.com/rig-c/create README supplied for issue #140: introduction — project layer, user direction, interview, signed plan; Parts cuts parts and Core compiles/gates rigs.
- README "Install and start" — bunx rig-create init p1 alias, bun add -g @rig-c/create, Bun >=1.4.0 and Git, new/empty folder, pinned dependency installation, initial commit, recovery, --no-install, interview check and next actions through Review.
- README "Why it exists" and "What it provides" — base motion, camera/timing after rig acceptance, feedback, explicit delegation, scaffold, direction/sign-offs/versions and installed-package guide.
- README "Recording approvals" — signoff records without moving the stage, preserves existing answers/delegations and keeps verbatim input.
- https://github.com/rig-c/rig-c.github.io/issues/140 — human acts in Review recorded by create's writers. Publication and alias confirmed by the parent for 1.0.1.
- https://github.com/rig-c/create/tree/cc94700fef82f177df1692a0236778454367e090 (v1.0.1): src/stages.ts:32-44 — eleven stages; src/next.ts:1485-1488 — next lists each move's role and command or act.
- Head turn (step 2 and its limit, issue #175): @rig-c/create 3.1.7 at 532d35ea — docs/INTERVIEW.md:19,44 (depth turn belongs to the rigging plan), :547-564 (fixed view, head turn, head and body turn; the default per-part route uses a separately supplied depth model), :568-569 (timed head-turn dials unavailable in direction); src/waypoints.ts:131-138 (the question and its options); src/rig-version.ts:858-873 (next lists the depth moves for the agent). First released in 1.1.0 (#518); supersedes the v1.0.1 reading. Rated band and limits: @rig-c/parts 2.81.1 docs/DEPTH.md "What it will not do".
- No universal sign-off guarantee is claimed: src/stage-progress.ts:134-148 permits post-interview → accepted when post is not passed; src/check.ts:433-436,733-738 exempts direction-review when every post item is not applicable. Legacy exceptions: src/check.ts:734-736,771-782 and src/stages.ts:146-148.
- README "Docs" and "Licence" — linked document subjects and MIT licence.
-->
