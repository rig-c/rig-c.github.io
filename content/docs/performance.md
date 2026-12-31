---
navLabel: Performance
title: Runtime performance — Spine 4.3 comparisons and historical captures
description: Pure CPU posing (RuntimePose vs @esotericsoftware/spine-core 4.3.13), same-frame PixiJS WebGL2 timings (@rig-c/pixi 0.3.0 vs @esotericsoftware/spine-pixi-v8 4.3.13), and preserved historical #62/#64 captures with explicit host, clock and non-FPS boundaries.
summaryForLlms: Spine 4.3 vs rig-c benchmarks on Apple M4: RuntimePose CPU posing reaches 0.657x (spineboy x100) and 0.581x (raptor x100) of spine-core 4.3.13 with 0 B/frame steady-state allocation; @rig-c/pixi 0.3.0 matches spine-pixi-v8 4.3.13 at 1 draw call per frame across 1-100 instances with submit ratios of 1.11x-1.34x (raptor x100) and 2.68x-2.75x (spineboy x100). Preserves historical Play 1.17.1 vs 1.18.0 #62/#64 captures. No presentation/FPS or cross-host claim.
repoUrl: https://github.com/rig-c/adapters
---
# Runtime performance

What does one character cost, or a hundred — both on pure CPU posing and inside a WebGL2 renderer? This page reports two current **Spine 4.3 comparison series** measured on Apple M4 (`macOS 26.6.1`, `25G76`):

1. **CPU posing**: `@rig-c/core`'s `RuntimePose` (`rig-c/core` `d31be2bc`, `3.14.0` runtime line) versus `@esotericsoftware/spine-core 4.3.13`.
2. **Same-frame WebGL2 rendering**: `@rig-c/pixi 0.3.0` (`rig-c/adapters` tag `pixi-v0.3.0`, `6488a48`) over `@rig-c/play 1.31.2` versus `@esotericsoftware/spine-pixi-v8 4.3.13` on `pixi.js 8.22.0`.

Below those two sections, the four historical sections preserve the earlier October 2026 **Play 1.17.1 (A) vs 1.18.0 (B)** legacy Pixi snapshot-adapter captures ([`#62`][report62] and [`#64`][report64]). None of the measurements on this page establish display FPS, input-to-present latency, or a budget for every rig or host.

## CPU posing: RuntimePose vs spine-core 4.3.13

This series isolates pure skeleton math and vertex generation in Bun, with no browser, player, or renderer. It compares `@esotericsoftware/spine-core 4.3.13` (Arm A) against rig-c's mutable live poser `RuntimePose` (Arm B) using [`tools/runtime_stage3_bench.ts`](https://github.com/rig-c/core/tree/d31be2bc8ab64672a523b036a50fa646007b3769/tools) (`runtime-stage3-microbench/1`) at `dt = 1/60 s`, alternating AB/BA each frame across `120` warmup and `300` measured frames on `walk`.

| Condition | Value |
| --- | --- |
| Device and runtime | Apple M4, macOS 26.6.1 (`25G76`), Bun `1.5.0` |
| Recorded load average | AB run: `26.04 / 19.13 / 15.95`; AA run: `35.97 / 21.68 / 16.91` |
| Candidate commit | `rig-c/core` [`d31be2bc`](https://github.com/rig-c/core/commit/d31be2bc8ab64672a523b036a50fa646007b3769) (`@rig-c/core` `3.14.0` line) |
| Reference arm | `@esotericsoftware/spine-core 4.3.13` |
| Fixtures | `spineboy` (`748,024 B`, SHA-256 `06bb683060a3e38866718885b78d295c2aa246739ff79efddb22bd7332dd8919`); `raptor` (`917,106 B`, SHA-256 `4b02193c4100e1da392929b409f4b12806c50d79aca7d8bc3738ad83a5aa18fc`) |

Before timing, every instance was checked against `spine-core` at four poses (bone world matrices, slot attachments, draw order, colors, events, and computed world vertices) with exact double equality (signed zero equivalent). Planted controls passed: a busy loop added `+30.041 µs` to `world+constraints` (`timeline −0.251 µs`, `geometry 0.000 µs`, `total +29.750 µs`); steady-state heap allocation measured with GC disabled (`BUN_JSC_useGC=0`, minimum of three 4,000-frame batches) was **`0 B/frame`** clean versus **`32.768 B/frame`** with a planted object allocation.

Values below are **microseconds per frame** (`µs`). `ratio` is the median per-frame `B / A` ratio; values below `1.000` mean `RuntimePose` is faster.

| Workload | Stage | `spine-core` p50 (p95) | `RuntimePose` p50 (p95) | Paired B − A p50 | Ratio (`B / A`) |
| --- | --- | ---: | ---: | ---: | ---: |
| `spineboy` / 1 | `timeline` | 12.7 (98.4) | 11.5 (64.7) | −1.4 | 0.859 |
| `spineboy` / 1 | `world+constraints` | 13.4 (81.2) | 16.7 (199.6) | +3.0 | 1.251 |
| `spineboy` / 1 | `geometry` | 12.0 (41.7) | 9.1 (52.7) | −2.8 | 0.757 |
| `spineboy` / 1 | **total** | **40.9 (445.7)** | **41.6 (568.6)** | **+0.1** | **1.005** |
| `spineboy` / 100 | `timeline` | 1,284.7 (3,601.9) | 804.1 (2,055.4) | −462.4 | 0.630 |
| `spineboy` / 100 | `world+constraints` | 1,574.6 (4,154.3) | 1,139.3 (2,960.5) | −379.0 | 0.754 |
| `spineboy` / 100 | `geometry` | 1,094.2 (3,419.8) | 455.4 (1,198.1) | −598.3 | 0.424 |
| `spineboy` / 100 | **total** | **4,290.3 (12,210.1)** | **2,754.7 (6,988.4)** | **−1,311.5** | **0.657** |
| `raptor` / 1 | `timeline` | 15.8 (65.6) | 11.4 (51.9) | −4.1 | 0.724 |
| `raptor` / 1 | `world+constraints` | 10.8 (25.9) | 11.9 (39.2) | +0.8 | 1.074 |
| `raptor` / 1 | `geometry` | 19.9 (68.5) | 24.7 (133.1) | +4.8 | 1.248 |
| `raptor` / 1 | **total** | **48.8 (203.1)** | **50.6 (432.8)** | **+2.7** | **1.058** |
| `raptor` / 100 | `timeline` | 2,629.9 (4,862.0) | 1,304.2 (2,662.9) | −1,266.9 | 0.502 |
| `raptor` / 100 | `world+constraints` | 1,680.3 (3,802.3) | 1,320.5 (2,445.9) | −350.0 | 0.788 |
| `raptor` / 100 | `geometry` | 2,852.8 (5,377.6) | 1,247.6 (2,563.5) | −1,517.7 | 0.441 |
| `raptor` / 100 | **total** | **7,352.1 (12,886.0)** | **4,214.0 (7,862.5)** | **−3,110.1** | **0.581** |

At `100` instances, `RuntimePose` completed `spineboy` in **`2,754.7 µs`** vs **`4,290.3 µs`** (`0.657×`, **`1.52×` faster**) and `raptor` in **`4,214.0 µs`** vs **`7,352.1 µs`** (`0.581×`, **`1.72×` faster**). In the companion A/A control run (`RuntimePose` vs `RuntimePose`), total ratios stayed within `0.990–1.020` (`spineboy / 1`: `0.997`, `spineboy / 100`: `0.990`, `raptor / 1`: `0.998`, `raptor / 100`: `1.020`).

**Cold-path boundary.** Single-instance timings reflect call/timer overhead and normal desktop scheduling noise at the `40–50 µs` scale. One-off snapshot APIs (`poseSkeleton` and `posedFrame()`) allocate immutable records for inspection and callers that keep old frames; live playback and engine adapters run `RuntimePose` / `withLiveFrame`, which is the path measured above.

## Same-frame WebGL2 rendering: @rig-c/pixi 0.3.0 vs spine-pixi-v8 4.3.13

This series measures full in-engine posing and WebGL2 submission on `pixi.js 8.22.0`, comparing `@esotericsoftware/spine-pixi-v8 4.3.13` (Arm A) against `@rig-c/pixi 0.3.0` (`rig-c/adapters` tag [`pixi-v0.3.0`](https://github.com/rig-c/adapters/tree/pixi-v0.3.0), commit [`6488a48`](https://github.com/rig-c/adapters/commit/6488a489864bfe2412975dba0c6aeda0838e3e66), after [#201](https://github.com/rig-c/adapters/pull/201)) over `@rig-c/play 1.31.2` (Arm B).

| Condition | Value |
| --- | --- |
| Device and browser | Apple M4, ANGLE Metal WebGL 2.0, headless Chromium `151.0.7922.34`, macOS `26.6.1` (`25G76`, Darwin `25.6.0`) |
| Protocol | `bun scripts/bench.mjs --same-frame --json`, `1800 × 640` shared canvas (`DPR 1`), scissor-isolated halves, AB/BA alternation, `7` launches × (`60` warmup + `76` measured frames) per workload (`532` paired frames) |
| Recorded load average | Run 1: `35.18 → 25.87`; Run 2: `25.87 → 28.63` (note: an unrelated npm smoke overlapped Run 2; a solo rerun produced the same `raptor / 100` ratios `1.34×` submit / `1.60×` CPU at load `30.02 → 66.53`) |
| Pre-timing gates | Shared-half pixel parity passed (`spineboy` max whole-canvas MAE `0.0002 px`, `+0.15 s` mutant `7.2548 px` caught; `raptor` max MAE `0.0003 px`, mutant `11.2942 px` caught); `1` draw call per frame at every count on both arms; draw-call mutants (`100`, `201`, `300`) all caught |
| Frame path | `spine-pixi-v8`: `official`; `rig-c-pixi`: `live` (`liveFrameChecks: false`) |

Values below are **milliseconds per frame** (`ms`), reported as **Run 1 / Run 2** medians over `532` paired frames per run. `Ratio` is `B median / A median`.

| Workload | Arm A pose | Arm B pose | Arm A submit | Arm B submit | Submit ratio | Arm A CPU | Arm B CPU | CPU ratio | Paired GPU B − A |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `spineboy` / 1 | 0.140 / 0.075 | 0.180 / 0.120 | 0.195 / 0.090 | 0.305 / 0.125 | 1.56× / 1.39× | 0.340 / 0.170 | 0.495 / 0.245 | 1.46× / 1.44× | −0.002 / +0.001 |
| `spineboy` / 10 | 0.540 / 0.445 | 0.835 / 0.755 | 0.530 / 0.475 | 1.258 / 1.140 | 2.37× / 2.40× | 1.100 / 0.945 | 2.138 / 1.900 | 1.94× / 2.01× | −0.003 / 0.000 |
| `spineboy` / 50 | 2.352 / 1.235 | 3.553 / 2.072 | 2.380 / 0.925 | 4.660 / 2.222 | 1.96× / 2.40× | 4.798 / 2.215 | 8.288 / 4.352 | 1.73× / 1.97× | −0.004 / −0.006 |
| `spineboy` / 100 | 2.083 / 1.553 | 4.600 / 4.025 | 2.227 / 1.748 | 5.975 / 4.800 | 2.68× / 2.75× | 4.320 / 3.395 | 10.915 / 9.097 | 2.53× / 2.68× | −0.010 / −0.001 |
| `raptor` / 1 | 0.160 / 0.197 | 0.180 / 0.195 | 0.150 / 0.192 | 0.235 / 0.290 | 1.57× / 1.51× | 0.325 / 0.410 | 0.435 / 0.495 | 1.34× / 1.21× | −0.007 / +0.002 |
| `raptor` / 10 | 0.680 / 0.415 | 0.955 / 0.618 | 1.030 / 0.600 | 1.315 / 0.755 | 1.28× / 1.26× | 1.767 / 1.005 | 2.315 / 1.365 | 1.31× / 1.36× | +0.009 / +0.006 |
| `raptor` / 50 | 2.125 / 1.855 | 3.600 / 3.327 | 3.195 / 2.905 | 3.820 / 3.252 | 1.20× / 1.12× | 5.435 / 4.812 | 7.583 / 6.735 | 1.40× / 1.40× | +0.073 / +0.038 |
| `raptor` / 100 | 2.357 / 4.480 | 5.347 / 9.915 | 4.835 / 9.007 | 5.377 / 12.048 | 1.11× / 1.34× | 7.172 / 13.500 | 10.710 / 22.093 | 1.49× / 1.64× | +0.089 / +0.111 |

Every workload submitted in **`1` draw call per frame** on both arms. GPU execution deltas were within `−0.010` to `+0.002 ms` on `spineboy` (up to `100` instances) and `+0.002` to `+0.111 ms` on `raptor`.

**Submission component profile (`raptor` × 100, `pixi-v0.3.0`).** A separate `bun scripts/profile-pixi-submit.mjs --profile` run (`180` frames, `loadavg 28.63 → 33.47`) measured `@rig-c/pixi 0.3.0` submission after [#201](https://github.com/rig-c/adapters/pull/201) (one-time attachment-table certification, gated internal retained-frame checks, and cached Pixi slot views/buffers):

| Component | p50 (ms) | p95 (ms) | Mean (ms) |
| --- | ---: | ---: | ---: |
| `captureMs` | 0.300 | 0.800 | 0.358 |
| `metadataMs` | 0.700 | 1.100 | 0.670 |
| `rendererOwnMs` | 5.000 | 6.200 | 4.729 |
| `rendererInclusiveMs` | 5.800 | 6.900 | 5.399 |
| `hostMs` | 5.600 | 6.600 | 4.973 |
| `batchMs` | 6.500 | 7.700 | 6.053 |
| `residual` / `outerResidual` | 0.300 / 0.000 | 0.600 / 0.200 | 0.296 / 0.062 |
| `submit` (instrumented) | 12.300 | 14.200 | 11.088 |
| `submit` (uninstrumented control) | 13.400 | 15.300 | 13.109 |

The instrumentation shift was `−1.100 ms`. `@rig-c/pixi` drives native PixiJS `Sprite` and `Mesh` scene objects so rigs compose freely with arbitrary Pixi containers and filters, whereas `spine-pixi-v8` packs vertices through a custom Spine render pipe; the remaining CPU delta sits mainly in Pixi scene-object traversal/batching (`hostMs` / `batchMs`) and the `100` live player steps (`poseMs`). **Scope limit:** these results apply to `@rig-c/pixi 0.3.0` with `@rig-c/play 1.31.2` on Apple M4 WebGL 2.0 and do not claim equivalence for Phaser, Three.js, Play DOM/canvas, other GPUs, or display FPS.

## What was measured

The four sections below preserve the historical **Play 1.17.1 (A) vs 1.18.0 (B)** legacy Pixi snapshot-adapter captures ([`#62`][report62] and [`#64`][report64], with [#62 JSON][json62] and [#64 JSON][json64]). They are retained as recorded evidence, not measurements of today's releases or the live-frame path above. They do not isolate a core-only change. Play bundles core: 1.17.1 declares build-time core 2.67.0, with embedded sources matching 2.70.0; 1.18.0 declares and matches 2.72.0. Installing another core beside it does not replace that bundled code.

| Capture | Device and browser | Date and conditions |
| --- | --- | --- |
| #62 Mac | Apple M4, 10 GPU cores; ANGLE Metal; Chromium 151.0.7922.34; macOS 26.6.1 (25G76), Darwin 25.6.0 | Calendar date absent from the published receipt. Other measurement/build sessions excluded during capture; normal desktop background work remained. |
| #62 Windows | NVIDIA GeForce RTX 4070 Ti; ANGLE D3D11; driver 32.0.16.1088; Chromium 155.0.8059.80; Windows 11 Pro 10.0.26300 | JSON host observations: **2026-10-26, 18:14:51–18:16:17 UTC**. An unrelated application used the measured display GPU at 22% before / 21% after, plus desktop composition. **Not an uncontended RTX baseline.** |
| #64 Windows | RTX 4070 Ti; ANGLE D3D11; driver 32.0.16.1088; Chromium 155.0.8059.80 | Capture date absent from the published receipt. Adapter identity pinned per launch, host observations retained privately; **no quiet or idle claim**. Mac was **not recaptured**: admission refused before a timing browser launch. |

Both workloads play `walk`, at **1 and 100 independent instances**, on a shared **1800 × 640 canvas, DPR 1**, with 60 warmup and 180 measured paired frames per workload per launch. The fixture identity and size below come from the report JSON; bone/mesh/triangle counts are not supplied there. Byte size identifies these inputs, not a general measure of rig complexity.

| Fixture | Compiled model bytes | Model SHA-256 |
| --- | ---: | --- |
| spineboy | 748,024 | `06bb683060a3e38866718885b78d295c2aa246739ff79efddb22bd7332dd8919` |
| raptor | 917,106 | `4b02193c4100e1da392929b409f4b12806c50d79aca7d8bc3738ad83a5aa18fc` |

The fixtures use rigc `v2.64.1` and upstream Spine examples at `38ddb1a0652c2e3473e8487ebd88b4b291ad9a7e` ([input metadata][json62]). Wind-wave was withdrawn, not replaced by another workload.

**Read the clocks separately.** `poseMs` is CPU posing; `submitMs` is CPU render submission, including query instrumentation and possible driver back-pressure; `cpuMs` is combined CPU work. `gpuMs` comes from asynchronous per-arm WebGL timer queries when available. Whole-frame `gl.finish()` completion is CPU wall time, not GPU-only execution. **Presentation, input-to-present latency and FPS were not measured.** CPU and GPU deltas cannot be converted into FPS. See the [same-frame timing boundaries][timing].

## Original capture: M4 and contended RTX

#62 ran AA1, AA2, AB1, AB2 in fresh headful launches. A/A compares old/old; A/B compares old/new, alternating AB/BA within each frame. A gain needs both paired A/B medians below the negative maximum absolute A/A p05/p95 envelope. All values here are **milliseconds**, copied to six decimals; slash-separated numbers are AB1 / AB2, not a confidence interval.

| M4 workload | A combined CPU p50 | B combined CPU p50 | Paired B − A p50 | Verdict |
| --- | --- | --- | --- | --- |
| spineboy / 1 | 0.125000 / 0.130000 | 0.080000 / 0.085000 | −0.055000 / −0.050000 | Gain outside A/A envelope |
| spineboy / 100 | 8.635000 / 9.800000 | 6.230000 / 6.945000 | −2.535000 / −2.970000 | Gain outside A/A envelope |
| raptor / 1 | 0.210000 / 0.225000 | 0.175000 / 0.190000 | −0.045000 / −0.050000 | Gain outside A/A envelope |
| raptor / 100 | 13.845000 / 13.520000 | 13.235000 / 12.935000 | −0.620000 / −0.630000 | Unresolved |

Pose CPU gains resolve for those same first three M4 workloads. **M4 raptor/100 pose, every M4 submission delta and every M4 GPU delta remain unresolved. Every Windows #62 metric remains unresolved**: no improvement repeats beyond its A/A envelope. That does not prove equal performance or no poser benefit. Background load remains part of the RTX capture's limit. The [full tables][report62] retain the individual pose, submission and GPU costs, envelopes and both repeats; separate column medians need not subtract to the paired median.

## RTX recapture: gains and repeated positive costs

#64 rebuilt the merged instrument at `78e696b41fc07552a4861dde84cd8c85148cb8c4` and interleaved AA1 AB1 AA2 AB2 AA3 AB3. Unresolved finite intervals or mixed A/B signs triggered the predeclared extension to six pairs. Each launch contributes its paired median; AA and AB get separate mean ± t × sampleSD/√n intervals. Gain requires AB upper < 0, AB upper < AA lower and every AB launch median < 0.

Stage 3 had **6 gain / 10 unresolved** rows; stage 6 had **8 gain / 8 unresolved**. These nominal descriptive 95% intervals do not guarantee sequential or family-wise coverage after adaptive looks and multiple comparisons. Added launches narrowed 25 intervals, widened 4 and left 3 unchanged. **The decision statistic changed:** applying #62's legacy envelope rule to these same rows yields only **one gain at each stage**, spineboy/100 pose. The counts cannot show an apples-to-apples hardware, noise or code improvement over #62.

Below are all stage 6 outcomes. Values are **B − A milliseconds, mean of six launch medians [descriptive 95% interval], rounded to nine decimals**, as in the report. **G** is gain under its posted rule; **U** preserves the reader's unresolved verdict.

| Workload | Metric | Mean [lower, upper] ms | Verdict |
| --- | --- | --- | --- |
| spineboy / 1 | Pose CPU | −0.040000061 [−0.043318665, −0.036681457] | G |
| spineboy / 1 | Submission CPU | 0.000000000 [0.000000000, 0.000000000] | U |
| spineboy / 1 | Combined CPU | −0.044166664 [−0.050300811, −0.038032517] | G |
| spineboy / 1 | GPU | −0.003461333 [−0.005792260, −0.001130406] | G |
| spineboy / 100 | Pose CPU | −2.327500045 [−2.444536837, −2.210463254] | G |
| spineboy / 100 | Submission CPU | 0.002500017 [−0.050050417, 0.055050452] | U |
| spineboy / 100 | Combined CPU | −2.254999995 [−2.421195607, −2.088804384] | G |
| spineboy / 100 | GPU | 0.002218667 [0.000367736, 0.004069597] | U |
| raptor / 1 | Pose CPU | −0.015833318 [−0.021967501, −0.009699136] | G |
| raptor / 1 | Submission CPU | 0.000000020 [−0.000000031, 0.000000071] | U |
| raptor / 1 | Combined CPU | −0.015833318 [−0.021967501, −0.009699136] | G |
| raptor / 1 | GPU | −0.034304000 [−0.064229862, −0.004378138] | U |
| raptor / 100 | Pose CPU | −0.125833352 [−0.230430851, −0.021235854] | G |
| raptor / 100 | Submission CPU | +0.672499955 [+0.583344255, +0.761655655] | U |
| raptor / 100 | Combined CPU | +0.529166679 [+0.402301365, +0.656031993] | U |
| raptor / 100 | GPU | −0.013824000 [−0.075801845, 0.048153845] | U |

**Raptor/100 submission and combined CPU have repeated positive cost observations.** All six A/B launch medians are positive and their intervals lie above the A/A intervals. The posted rule named gains only: these observations do **not** retrofit a predeclared regression verdict or change U to another label. Conversely, a negative GPU interval alone does not establish a gain: raptor/1 still fails the full rule. The [complete #64 report][report64] preserves stage 3, stage 6, A/A intervals and all exclusions. No new Mac timing or idle RTX baseline follows from this recapture.

## Fixture integrity and reproduction

The historical #62 manifest hashes were checked, but its declarations did not prove which bytes the receiving browser consumed. The [merged fixture instrumentation (#65)](https://github.com/rig-c/adapters/pull/65), documented in [receiving-host fixture integrity][fixtures], now verifies all 18 bodies before controls/timing and makes both players and the oracle consume those verified Blobs. #64 records those per-launch measurements. This closes that consumption gap for the recapture; it does **not** retroactively browser-verify #62 or make legacy fixture generation immutable across toolchains. Keep the exact recorded hashes with any reproduction.

- [#62 protocol and commands][repro62] cover frozen installation, oracle and fixture preparation, published-player site preparation, precheck, historical Mac capture and summary, and the native Windows task route. Its host-window instructions describe that historical run, not a new scheduling requirement.
- [#64 protocol and commands][report64] specify the interleaved 3/6 schedule, controls, stopping rule and recovered-reader replay. **Its Windows scheduler, capture config and frozen reader copies are private.** The old public Mac/Windows runners still schedule 2/2 and cannot produce this v2 capture; the printed private task command is not a public turnkey reproduction.
- [Timing boundaries][timing] and [fixture controls][fixtures] explain what is checked before sampling and what the clocks exclude. Neither preparation nor a correctness test is a new hardware measurement. No benchmark was run for this guide.

For integration, return to [Play](/docs/play/) or [Adapters](/docs/adapters/). Use these workload- and version-bound costs as recorded evidence; measure your own rig and presentation path before choosing a character budget.

[report62]: https://github.com/rig-c/adapters/blob/cccc84136c0342312c4d353b46bae9d8c130627f/bench/HARDWARE-62.md
[report64]: https://github.com/rig-c/adapters/blob/cccc84136c0342312c4d353b46bae9d8c130627f/bench/HARDWARE-64.md
[json62]: https://github.com/rig-c/adapters/blob/cccc84136c0342312c4d353b46bae9d8c130627f/bench/HARDWARE-62.json
[json64]: https://github.com/rig-c/adapters/blob/cccc84136c0342312c4d353b46bae9d8c130627f/bench/HARDWARE-64.json
[repro62]: https://github.com/rig-c/adapters/blob/cccc84136c0342312c4d353b46bae9d8c130627f/bench/HARDWARE-62.md#protocol-and-reproducibility
[timing]: https://github.com/rig-c/adapters/blob/cccc84136c0342312c4d353b46bae9d8c130627f/bench/TIMING.md#same-frame-paired-mode
[fixtures]: https://github.com/rig-c/adapters/blob/cccc84136c0342312c4d353b46bae9d8c130627f/bench/FIXTURE-BYTES.md

<!-- SOURCES (not published)
- Current CPU series (2027-01-01 KST / 2026-12-31 15:41 UTC): rig-c/core@d31be2bc8ab64672a523b036a50fa646007b3769 (package version 3.14.0), Bun 1.5.0, Apple M4, macOS 26.6.1 (25G76). Commands: `bun tools/runtime_stage3_bench.ts --mode ab --controls --json-out core-stage3-ab.json` (load 26.04/19.13/15.95) and `--mode aa --json-out core-stage3-aa.json` (load 35.97/21.68/16.91), 120 warmup + 300 measured frames at dt=1/60 s. Controls: busyShiftsUs world+constraints +30.041 µs (timeline -0.251, geometry 0, total +29.75); clean 0 B/frame (least of three batches of 4000 frames); planted 32.768 B/frame. Fixture hashes inside JSON: spineboy fcb7316f4cbe, raptor 5398c1846dd8.
- Current PixiJS WebGL2 series (2027-01-01 KST / 2026-12-31 15:51-16:01 UTC): rig-c/adapters tag pixi-v0.3.0 (6488a489864bfe2412975dba0c6aeda0838e3e66, after #201 / b48dba4), @rig-c/pixi 0.3.0, @rig-c/play 1.31.2, pixi.js 8.22.0, @esotericsoftware/spine-pixi-v8 4.3.13, rigc v2.64.1 fixtures (spineboy 748,024 B 06bb6830..., raptor 917,106 B 4b02193c...), upstream spine-runtimes 38ddb1a0652c2e3473e8487ebd88b4b291ad9a7e. Commands: two independent `bun scripts/bench.mjs --same-frame --json` runs (532 paired frames = 7 launches x 76 measured + 60 warmup per workload, ANGLE Metal Apple M4, headless Chromium 151.0.7922.34, macOS 26.6.1 / Darwin 25.6.0, liveFrameChecks=false, all bar1/draw-call mutants caught). Loadavg R1 35.18 -> 25.87, R2 25.87 -> 28.63 (overlapped unrelated npm install smoke; solo rerun at load 30.02 -> 66.53 confirmed raptor/100 ratios 1.34x submit / 1.60x CPU). Profile: `bun scripts/profile-pixi-submit.mjs --profile` (180 frames, raptor x100, load 28.63 -> 33.47, shiftMs=-1.100 ms).
- All hardware figures: adapters@cccc84136c0342312c4d353b46bae9d8c130627f bench/HARDWARE-62.md/.json and HARDWARE-64.md/.json. Stage 6 numbers copy the Markdown's nine-decimal rounding, including original U labels on repeated positive costs. #62 table copies its six-decimal Mac combined CPU rows.
- #62 JSON mac.input.dependencies and assets: embedded/declared core, fixture build tag/ref, animation, compiled-model lengths/hashes; windowsMachine.observations dates are UTC. Neither Mac #62 nor #64 public JSON supplies a capture date; no date inferred from publication or commit time. These receipts do not supply per-fixture bone/mesh/triangle counts.
- Associated methodology only: TIMING.md Same-frame paired mode defines CPU/query/completion boundaries; FIXTURE-BYTES.md describes actual receiving-byte/Blob/reader controls and unchanged 2/2 helpers. #64 Frozen source names merged 78e696b41fc07552a4861dde84cd8c85148cb8c4 (#65), private scheduler and no Mac recapture.
- Do not carry #62's old quiet-window recommendation forward as an admission gate. #64 repeats/interleaves on recorded host conditions, uses a different decision statistic, and establishes no idle baseline. No current-release, all-renderer, FPS, core-only or regression-verdict promotion.
-->
