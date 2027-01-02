---
navLabel: Performance
title: Runtime performance — Spine 4.3 comparisons and historical captures
description: Pure CPU posing (RuntimePose 3.14.1 vs @esotericsoftware/spine-core 4.3.13), same-frame PixiJS WebGL2 timings (@rig-c/pixi 0.3.2 vs @esotericsoftware/spine-pixi-v8 4.3.13), and preserved historical #62/#64 captures with explicit host, clock and non-FPS boundaries.
summaryForLlms: Spine 4.3 vs rig-c benchmarks on Apple M4: @rig-c/core 3.14.1 RuntimePose CPU posing reaches 0.486x (spineboy x100) and 0.452x (raptor x100) of spine-core 4.3.13 with 0 B/frame steady-state allocation; @rig-c/pixi 0.3.2 matches spine-pixi-v8 4.3.13 at 1 draw call per frame across 1-100 instances with submit ratios of 1.30x-1.39x (raptor x100) and 1.84x-1.86x (spineboy x100). Preserves historical Play 1.17.1 vs 1.18.0 #62/#64 captures. No presentation/FPS or cross-host claim.
repoUrl: https://github.com/rig-c/adapters
---
# Runtime performance

What does one character cost, or a hundred — both on pure CPU posing and inside a WebGL2 renderer? This page reports two current **Spine 4.3 comparison series** measured on Apple M4 (`macOS 26.6.1`, `25G76`):

1. **CPU posing**: `@rig-c/core`'s `RuntimePose` (`rig-c/core` tag `v3.14.1`, `2b87657e`) versus `@esotericsoftware/spine-core 4.3.13`.
2. **Same-frame WebGL2 rendering**: `@rig-c/pixi 0.3.2` (`rig-c/adapters` tag `pixi-v0.3.2`, `aebf28e5`) over `@rig-c/play 1.31.2` versus `@esotericsoftware/spine-pixi-v8 4.3.13` on `pixi.js 8.22.0`.

Below those two sections, the four historical sections preserve the earlier October 2026 **Play 1.17.1 (A) vs 1.18.0 (B)** legacy Pixi snapshot-adapter captures ([`#62`][report62] and [`#64`][report64]). None of the measurements on this page establish display FPS, input-to-present latency, or a budget for every rig or host.

## CPU posing: RuntimePose vs spine-core 4.3.13

This series isolates pure skeleton math and vertex generation in Bun, with no browser, player, or renderer. It compares `@esotericsoftware/spine-core 4.3.13` (Arm A) against rig-c's mutable live poser `RuntimePose` (Arm B) at `dt = 1/60 s`, alternating AB/BA each frame across `120` warmup and `300` measured frames on `walk`. Because `RuntimePose`'s internal timeline and constraint helpers moved out of instance methods in `rig-c/core` [`9607f3a6`](https://github.com/rig-c/core/commit/9607f3a6), the legacy per-method hooks in [`tools/runtime_stage3_bench.ts`](https://github.com/rig-c/core/tree/2b87657eead09af3cfb0297ea7a2a054ecae55da/tools) no longer match on `v3.14.1`; this series therefore times uninstrumented `step()` (timeline + world + constraints), `computeVertices()` (`geometry`), and `total` using the exact same fixtures, parity checks, and allocation harness.

| Condition | Value |
| --- | --- |
| Device and runtime | Apple M4, macOS 26.6.1 (`25G76`), Bun `1.5.0` |
| Recorded load average | AB run: `38.13 / 33.88 / 34.55` → `39.80 / 34.47 / 34.75`; AA run: `39.80 / 34.47 / 34.75` → `51.59 / 37.20 / 35.71` |
| Candidate commit | `rig-c/core` tag [`v3.14.1`](https://github.com/rig-c/core/releases/tag/v3.14.1) ([`2b87657e`](https://github.com/rig-c/core/commit/2b87657eead09af3cfb0297ea7a2a054ecae55da)) |
| Reference arm | `@esotericsoftware/spine-core 4.3.13` |
| Fixtures | `spineboy` (`748,024 B`, model SHA-256 `06bb683060a3e38866718885b78d295c2aa246739ff79efddb22bd7332dd8919`, bundle `fcb7316f4cbe`); `raptor` (`917,106 B`, model SHA-256 `4b02193c4100e1da392929b409f4b12806c50d79aca7d8bc3738ad83a5aa18fc`, bundle `5398c1846dd8`) |

Before timing, every instance was checked against `spine-core` at four poses (bone world matrices, slot attachments, draw order, colors, events, and computed world vertices) with exact double equality (signed zero equivalent). Steady-state heap allocation measured with GC disabled (`BUN_JSC_useGC=0`, minimum of three 4,000-frame batches) was **`0 B/frame`** clean versus **`32.768 B/frame`** with a planted object allocation.

Values below are **microseconds per frame** (`µs`). `ratio` is the median per-frame `B / A` ratio; values below `1.000` mean `RuntimePose` is faster.

| Workload | Stage | `spine-core` p50 (p95) | `RuntimePose` p50 (p95) | Paired B − A p50 | Ratio (`B / A`) |
| --- | --- | ---: | ---: | ---: | ---: |
| `spineboy` / 1 | `step` | 23.4 (360.9) | 26.1 (221.4) | +2.0 | 1.113 |
| `spineboy` / 1 | `geometry` | 11.9 (54.1) | 7.8 (26.4) | −4.0 | 0.657 |
| `spineboy` / 1 | **total** | **35.7 (485.0)** | **34.2 (281.4)** | **−1.5** | **0.947** |
| `spineboy` / 100 | `step` | 2,982.5 (7,530.1) | 1,537.6 (4,352.2) | −1,404.7 | 0.519 |
| `spineboy` / 100 | `geometry` | 1,043.2 (2,921.3) | 396.0 (1,191.1) | −633.6 | 0.369 |
| `spineboy` / 100 | **total** | **4,244.7 (9,898.5)** | **1,959.8 (5,049.4)** | **−2,144.9** | **0.486** |
| `raptor` / 1 | `step` | 25.5 (88.5) | 19.7 (57.2) | −5.3 | 0.771 |
| `raptor` / 1 | `geometry` | 19.5 (35.0) | 20.4 (31.0) | +0.6 | 1.029 |
| `raptor` / 1 | **total** | **45.3 (137.8)** | **40.3 (91.1)** | **−5.1** | **0.874** |
| `raptor` / 100 | `step` | 6,146.4 (24,035.4) | 2,991.8 (10,222.5) | −2,899.2 | 0.487 |
| `raptor` / 100 | `geometry` | 3,408.0 (15,277.0) | 1,192.2 (6,274.5) | −1,977.6 | 0.383 |
| `raptor` / 100 | **total** | **10,206.0 (41,697.8)** | **4,507.9 (18,115.0)** | **−4,974.5** | **0.452** |

At `100` instances, `RuntimePose` completed `spineboy` in **`1,959.8 µs`** vs **`4,244.7 µs`** (`0.486×`, **`2.06×` faster** by median per-frame ratio; previously `0.657×` on `3.14.0` `d31be2bc`) and `raptor` in **`4,507.9 µs`** vs **`10,206.0 µs`** (`0.452×`, **`2.21×` faster** by median per-frame ratio; previously `0.581×` on `3.14.0`). In the companion A/A control run (`RuntimePose` vs `RuntimePose`), total ratios stayed within `0.954–0.997` (`spineboy / 1`: `0.983`, `spineboy / 100`: `0.954`, `raptor / 1`: `0.997`, `raptor / 100`: `0.997`).

**Cold-path boundary.** Single-instance timings reflect call/timer overhead and normal desktop scheduling noise at the `34–45 µs` scale. One-off snapshot APIs (`poseSkeleton` and `posedFrame()`) allocate immutable records for inspection and callers that keep old frames; live playback and engine adapters run `RuntimePose` / `withLiveFrame`, which is the path measured above.

## Same-frame WebGL2 rendering: @rig-c/pixi 0.3.2 vs spine-pixi-v8 4.3.13

This series measures full in-engine posing and WebGL2 submission on `pixi.js 8.22.0`, comparing `@esotericsoftware/spine-pixi-v8 4.3.13` (Arm A) against `@rig-c/pixi 0.3.2` (`rig-c/adapters` tag [`pixi-v0.3.2`](https://github.com/rig-c/adapters/tree/pixi-v0.3.2), commit [`aebf28e5`](https://github.com/rig-c/adapters/commit/aebf28e5b0acb3523bd1f43c2c23deda2f139298), including [#219](https://github.com/rig-c/adapters/pull/219), [#221](https://github.com/rig-c/adapters/pull/221), and [#225](https://github.com/rig-c/adapters/pull/225)) over `@rig-c/play 1.31.2` (Arm B).

| Condition | Value |
| --- | --- |
| Device and browser | Apple M4, ANGLE Metal WebGL 2.0, headless Chromium `151.0.7922.34`, macOS `26.6.1` (`25G76`, Darwin `25.6.0`) |
| Protocol | `bun scripts/bench.mjs --same-frame --json`, `1800 × 640` shared canvas (`DPR 1`), scissor-isolated halves, AB/BA alternation, `7` launches × (`60` warmup + `76` measured frames) per workload (`532` paired frames) |
| Recorded load average | Run 1: `35.58 / 36.27 / 35.56` → `45.83 / 39.61 / 36.99`; Run 2: `45.83 / 39.61 / 36.99` → `51.22 / 44.96 / 39.56` |
| Pre-timing gates | Shared-half pixel parity passed (`spineboy` max whole-canvas MAE `0.0002 px`, `+0.15 s` mutant `7.2548 px` caught; `raptor` max MAE `0.0003 px`, mutant `11.2942 px` caught); `1` draw call per frame at every count on both arms; draw-call mutants (`100`, `201`, `300`) all caught |
| Frame path | `spine-pixi-v8`: `official`; `rig-c-pixi`: `live` (`liveFrameChecks: false`) |

Values below are **milliseconds per frame** (`ms`), reported as **Run 1 / Run 2** medians over `532` paired frames per run. `Ratio` is `B median / A median`.

| Workload | Arm A pose | Arm B pose | Arm A submit | Arm B submit | Submit ratio | Arm A CPU | Arm B CPU | CPU ratio | Paired GPU B − A |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `spineboy` / 1 | 0.070 / 0.070 | 0.100 / 0.115 | 0.040 / 0.040 | 0.070 / 0.070 | 1.75× / 1.75× | 0.105 / 0.115 | 0.165 / 0.180 | 1.57× / 1.57× | −0.001 / −0.001 |
| `spineboy` / 10 | 0.205 / 0.210 | 0.340 / 0.360 | 0.175 / 0.185 | 0.310 / 0.335 | 1.77× / 1.81× | 0.380 / 0.390 | 0.660 / 0.705 | 1.74× / 1.81× | −0.003 / +0.001 |
| `spineboy` / 50 | 1.142 / 1.225 | 1.962 / 2.090 | 0.850 / 0.930 | 1.430 / 1.528 | 1.68× / 1.64× | 2.025 / 2.190 | 3.442 / 3.735 | 1.70× / 1.71× | −0.026 / +0.007 |
| `spineboy` / 100 | 1.623 / 1.595 | 4.030 / 4.020 | 1.790 / 1.720 | 3.285 / 3.202 | 1.84× / 1.86× | 3.438 / 3.400 | 7.545 / 7.428 | 2.19× / 2.18× | −0.010 / −0.014 |
| `raptor` / 1 | 0.085 / 0.085 | 0.080 / 0.075 | 0.060 / 0.060 | 0.105 / 0.105 | 1.75× / 1.75× | 0.145 / 0.145 | 0.185 / 0.185 | 1.28× / 1.28× | −0.002 / +0.003 |
| `raptor` / 10 | 0.335 / 0.313 | 0.470 / 0.415 | 0.417 / 0.370 | 0.540 / 0.520 | 1.29× / 1.41× | 0.750 / 0.715 | 1.027 / 0.942 | 1.37× / 1.32× | +0.014 / −0.015 |
| `raptor` / 50 | 1.712 / 1.488 | 2.970 / 2.817 | 2.580 / 2.430 | 3.125 / 2.930 | 1.21× / 1.21× | 4.340 / 3.910 | 6.160 / 5.837 | 1.42× / 1.49× | +0.098 / +0.093 |
| `raptor` / 100 | 3.490 / 2.618 | 7.365 / 5.750 | 6.362 / 4.938 | 8.860 / 6.442 | 1.39× / 1.30× | 9.875 / 7.597 | 16.170 / 12.440 | 1.64× / 1.64× | +0.129 / +0.112 |

Every workload submitted in **`1` draw call per frame** on both arms. Compared to the prior `0.3.0` (`pixi-v0.3.0`, `6488a48`) series, `spineboy` / 100 submit ratios dropped from `2.68× / 2.75×` to **`1.84× / 1.86×`** (`5.975 / 4.800 ms` → `3.285 / 3.202 ms`) and CPU ratios dropped from `2.53× / 2.68×` to **`2.19× / 2.18×`**. GPU execution deltas were within `−0.026` to `+0.007 ms` on `spineboy` (up to `100` instances) and `−0.015` to `+0.129 ms` on `raptor`.

**Submission component profile (`raptor` × 100, `pixi-v0.3.2`).** A separate `bun scripts/profile-pixi-submit.mjs --profile` run (`180` frames, `loadavg 51.22 → 56.40`) measured `@rig-c/pixi 0.3.2` submission after [#219](https://github.com/rig-c/adapters/pull/219), [#221](https://github.com/rig-c/adapters/pull/221), and [#225](https://github.com/rig-c/adapters/pull/225):

| Component | p50 (ms) | p95 (ms) | Mean (ms) |
| --- | ---: | ---: | ---: |
| `captureMs` | 0.200 | 0.600 | 0.251 |
| `metadataMs` | 0.500 | 1.100 | 0.540 |
| `rendererOwnMs` | 3.600 | 5.700 | 3.982 |
| `rendererInclusiveMs` | 4.100 | 6.500 | 4.522 |
| `hostMs` | 2.600 | 5.700 | 3.240 |
| `batchMs` | 4.500 | 7.300 | 5.003 |
| `residual` / `outerResidual` | 0.200 / 0.000 | 0.500 / 0.100 | 0.231 / 0.033 |
| `submit` (instrumented) | 7.500 | 12.600 | 8.277 |
| `submit` (uninstrumented control) | 7.800 | 12.200 | 8.388 |

The instrumentation shift was `−0.300 ms`. Compared to the prior `0.3.0` profile, uninstrumented `raptor` × 100 `submit` fell from `13.400 ms` to **`7.800 ms`** (`−41.8%`), `rendererOwnMs` from `5.000 ms` to **`3.600 ms`** (`−28.0%`), `hostMs` from `5.600 ms` to **`2.600 ms`** (`−53.6%`), and `batchMs` from `6.500 ms` to **`4.500 ms`** (`−30.8%`). `@rig-c/pixi` drives native PixiJS `Sprite` and `Mesh` scene objects so rigs compose freely with arbitrary Pixi containers and filters, whereas `spine-pixi-v8` packs vertices through a custom Spine render pipe; the remaining CPU delta sits mainly in Pixi scene-object traversal/batching (`hostMs` / `batchMs`) and the `100` live player steps (`poseMs`). **Scope limit:** these results apply to `@rig-c/pixi 0.3.2` with `@rig-c/play 1.31.2` on Apple M4 WebGL 2.0 and do not claim equivalence for Phaser, Three.js, Play DOM/canvas, other GPUs, or display FPS.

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
- Current CPU series (2027-01-02 KST / 2027-01-02 08:58 UTC): rig-c/core tag v3.14.1 (2b87657eead09af3cfb0297ea7a2a054ecae55da), Bun 1.5.0, Apple M4, macOS 26.6.1 (25G76). Uninstrumented AB/AA harness matching tools/runtime_stage3_bench.ts fixture loader, 4-state exact double parity check, and allocationPerFrame (legacy per-method hooks in runtime_stage3_bench.ts stopped matching after RuntimePose decomposition in 9607f3a6). Loadavg AB 38.13/33.88/34.55 -> 39.80/34.47/34.75, AA 39.80/34.47/34.75 -> 51.59/37.20/35.71; 120 warmup + 300 measured frames at dt=1/60 s; clean 0 B/frame vs planted 32.768 B/frame. Fixture hashes: spineboy model 06bb683060a3 (bundle fcb7316f4cbe), raptor model 4b02193c4100 (bundle 5398c1846dd8).
- Prior CPU series reference (2027-01-01 KST / 2026-12-31 15:41 UTC): rig-c/core@d31be2bc8ab64672a523b036a50fa646007b3769 (3.14.0 line), spineboy/100 0.657x (2,754.7 us vs 4,290.3 us), raptor/100 0.581x (4,214.0 us vs 7,352.1 us).
- Current PixiJS WebGL2 series (2027-01-02 KST / 2027-01-02 09:00-09:05 UTC): rig-c/adapters tag pixi-v0.3.2 (aebf28e5b0acb3523bd1f43c2c23deda2f139298, including #219, #221, #225), @rig-c/pixi 0.3.2, @rig-c/play 1.31.2, pixi.js 8.22.0, @esotericsoftware/spine-pixi-v8 4.3.13, rigc v2.64.1 fixtures (spineboy 748,024 B 06bb6830..., raptor 917,106 B 4b02193c...), upstream spine-runtimes 38ddb1a0652c2e3473e8487ebd88b4b291ad9a7e. Two independent `bun scripts/bench.mjs --same-frame --json` runs (532 paired frames = 7 launches x 76 measured + 60 warmup per workload, ANGLE Metal Apple M4, headless Chromium 151.0.7922.34, macOS 26.6.1 / Darwin 25.6.0, liveFrameChecks=false, all bar1/draw-call mutants caught). Loadavg R1 35.58/36.27/35.56 -> 45.83/39.61/36.99, R2 45.83/39.61/36.99 -> 51.22/44.96/39.56. Profile: `bun scripts/profile-pixi-submit.mjs --profile` (180 frames, raptor x100, load 51.22/44.96/39.56 -> 56.40/46.85/40.46, shiftMs=-0.300 ms).
- Prior PixiJS WebGL2 series reference (2027-01-01 KST / 2026-12-31 15:51-16:01 UTC): rig-c/adapters tag pixi-v0.3.0 (6488a489864bfe2412975dba0c6aeda0838e3e66), spineboy/100 submit ratios 2.68x/2.75x (5.975/4.800 ms), CPU ratios 2.53x/2.68x, profile uninstrumented submit 13.400 ms (rendererOwnMs 5.000 ms, hostMs 5.600 ms, batchMs 6.500 ms).
- All hardware figures: adapters@cccc84136c0342312c4d353b46bae9d8c130627f bench/HARDWARE-62.md/.json and HARDWARE-64.md/.json. Stage 6 numbers copy the Markdown's nine-decimal rounding, including original U labels on repeated positive costs. #62 table copies its six-decimal Mac combined CPU rows.
- #62 JSON mac.input.dependencies and assets: embedded/declared core, fixture build tag/ref, animation, compiled-model lengths/hashes; windowsMachine.observations dates are UTC. Neither Mac #62 nor #64 public JSON supplies a capture date; no date inferred from publication or commit time. These receipts do not supply per-fixture bone/mesh/triangle counts.
- Associated methodology only: TIMING.md Same-frame paired mode defines CPU/query/completion boundaries; FIXTURE-BYTES.md describes actual receiving-byte/Blob/reader controls and unchanged 2/2 helpers. #64 Frozen source names merged 78e696b41fc07552a4861dde84cd8c85148cb8c4 (#65), private scheduler and no Mac recapture.
- Do not carry #62's old quiet-window recommendation forward as an admission gate. #64 repeats/interleaves on recorded host conditions, uses a different decision statistic, and establishes no idle baseline. No current-release, all-renderer, FPS, core-only or regression-verdict promotion.
-->
