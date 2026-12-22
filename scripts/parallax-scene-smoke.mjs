import assert from 'node:assert/strict';
import { checkNarrowLayout, finishScene, NARROW, openScene } from './pointer-scene-smoke.mjs';

const PLATES = ['background', 'tables'];

// Offsets are what the take last painted, in CSS pixels per plane.
// allowFallback accepts one refusal only: the backdrop is too small for the pointer excursion, so the
// runtime keeps the take playing with the fixed camera. Every other refusal still fails.
async function readOffsets(page, minTrackTime = 0, allowFallback = false) {
  const handle = await page.waitForFunction(({ minTrackTime, allowFallback }) => {
    const stage = document.querySelector('#stage');
    const take = window.__parallaxSceneDemo;
    const refused = stage.matches('[data-refused]') ? stage : stage.querySelector('[data-refused]');
    const fellBack = allowFallback && !refused && take.mode === 'fixed' && take.refusal?.code === 'COMPOSED_BACKDROP_COVERAGE';
    if (refused || (take.refusal && !fellBack)) throw Error(`Parallax scene refused: ${take.refusal?.code ?? refused.textContent.trim()}`);
    if (take.mode !== 'parallax' && !fellBack) throw Error(`Expected the parallax camera, got ${take.mode}`);
    const trackTime = take.player.entry()?.trackTime;
    if (!Number.isFinite(trackTime)) throw Error('The composed take must expose a playing track time');
    if (trackTime < minTrackTime) return false;
    const { background, tables } = take.offsets;
    return { trackTime, mode: take.mode, refusal: take.refusal?.message ?? null, background: { ...background }, tables: { ...tables } };
  }, { minTrackTime, allowFallback }, { timeout: 12_000 });
  try {
    const sample = await handle.jsonValue();
    for (const plate of PLATES) {
      assert(Number.isFinite(sample[plate].x) && Number.isFinite(sample[plate].y), `${plate} offsets must be finite`);
    }
    return sample;
  } finally {
    await handle.dispose();
  }
}

const moved = (a, b, plate) => Math.hypot(a[plate].x - b[plate].x, a[plate].y - b[plate].y);

// The idle track moves the background by itself; sample across it so a turning point cannot read as still.
async function requireAutomaticMotion(page, label) {
  const samples = [await readOffsets(page)];
  for (let i = 0; i < 4; i++) samples.push(await readOffsets(page, samples.at(-1).trackTime + 0.3));
  const travel = Math.max(...samples.map((sample) => moved(sample, samples[0], 'background')));
  assert(travel > 0.05, `${label}: background must move on its own (${travel}px)`);
  return { travel, from: samples[0].trackTime, to: samples.at(-1).trackTime };
}

export async function runParallaxSceneSmoke(browser, origin, { readinessTimeout = 30_000 } = {}) {
  const started = performance.now();
  const { page, canvas, outside, points, issues, counts } = await openScene(browser, origin, {
    route: '/demos/parallax-scene/', hook: '__parallaxSceneDemo', label: 'Parallax scene', readinessTimeout,
  });
  await page.mouse.move(...outside);
  const automatic = await requireAutomaticMotion(page, 'Pointer outside');

  const poses = [];
  for (const { position, x, y } of points.filter((point) => point.position !== 'centre')) {
    await page.mouse.move(x, y);
    // Give the authored handoff time to settle on the real animation clock.
    const entered = await readOffsets(page);
    const held = await readOffsets(page, entered.trackTime + 1.6);
    const sample = await readOffsets(page, held.trackTime + 0.3);
    const drift = Math.max(...PLATES.map((plate) => moved(sample, held, plate)));
    assert(drift < 0.05, `${position} offsets must follow the pointer, not the track (${drift}px drift)`);
    poses.push({ position, x, y, drift, ...sample });
  }
  const [left, right] = poses;
  const travel = Object.fromEntries(PLATES.map((plate) => [plate, right[plate].x - left[plate].x]));
  for (const plate of PLATES) assert(Math.abs(travel[plate]) > 0.5, `${plate} must move between left and right (${travel[plate]}px)`);
  assert(Math.abs(travel.tables - travel.background) > 0.5, `Plates must move by different depths (${JSON.stringify(travel)})`);

  await page.mouse.move(...outside);
  // Let the return handoff finish first, so its own easing cannot pass for automatic motion.
  const leftStage = await readOffsets(page);
  await readOffsets(page, leftStage.trackTime + 1.6);
  const resumed = await requireAutomaticMotion(page, 'Pointer left');

  await page.setViewportSize(NARROW);
  // At this width the published scene falls back to the fixed camera; it must still play. The result reports the mode.
  const beforeResizeFrame = await readOffsets(page, 0, true);
  const narrow = await readOffsets(page, beforeResizeFrame.trackTime + 0.05, true);
  const layout = await checkNarrowLayout(canvas);
  await finishScene({ page, canvas, issues, counts }, 'Parallax scene');
  return {
    requests: counts.requests, ...Object.fromEntries(Object.entries(issues).map(([key, entries]) => [key, entries.length])),
    automatic, travel, poses, resumed, layout, narrow: { mode: narrow.mode, refusal: narrow.refusal }, elapsedMs: performance.now() - started,
  };
}
