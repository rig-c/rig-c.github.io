import assert from 'node:assert/strict';
import { checkNarrowLayout, DESKTOP, finishScene, NARROW, openScene, stagePoints } from './pointer-scene-smoke.mjs';

const PLATES = ['background', 'tables'];
const SCENE = { route: '/demos/parallax-scene/', hook: '__parallaxSceneDemo', label: 'Parallax scene' };
const RESIZED = [NARROW, { width: 412, height: 915 }, { width: 768, height: 1024 }];

// Offsets are what the take last painted, in CSS pixels per plane.
async function readOffsets(page, minTrackTime = 0) {
  const handle = await page.waitForFunction((minTrackTime) => {
    const stage = document.querySelector('#stage');
    const take = window.__parallaxSceneDemo;
    const refused = stage.matches('[data-refused]') ? stage : stage.querySelector('[data-refused]');
    if (refused || take.refusal) throw Error(`Parallax scene refused at ${innerWidth}px: ${take.refusal?.code ?? refused.textContent.trim()}`);
    if (take.mode !== 'parallax') throw Error(`Expected the parallax camera, got ${take.mode}`);
    const trackTime = take.player.entry()?.trackTime;
    if (!Number.isFinite(trackTime)) throw Error('The composed take must expose a playing track time');
    if (trackTime < minTrackTime) return false;
    const { background, tables } = take.offsets;
    return { trackTime, mode: take.mode, background: { ...background }, tables: { ...tables } };
  }, minTrackTime, { timeout: 12_000 });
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

// Hold the pointer at each side of the stage and measure how far every plate moves between them.
async function measureTravel(page, points, label) {
  const poses = [];
  for (const { position, x, y } of points.filter((point) => point.position !== 'centre')) {
    await page.mouse.move(x, y);
    // Give the authored handoff time to settle on the real animation clock.
    const entered = await readOffsets(page);
    const held = await readOffsets(page, entered.trackTime + 1.6);
    const sample = await readOffsets(page, held.trackTime + 0.3);
    const drift = Math.max(...PLATES.map((plate) => moved(sample, held, plate)));
    assert(drift < 0.05, `${label} ${position} offsets must follow the pointer, not the track (${drift}px drift)`);
    poses.push({ position, x, y, drift, ...sample });
  }
  const [left, right] = poses;
  const travel = Object.fromEntries(PLATES.map((plate) => [plate, right[plate].x - left[plate].x]));
  for (const plate of PLATES) assert(Math.abs(travel[plate]) > 0.5, `${label} ${plate} must move between left and right (${travel[plate]}px)`);
  assert(Math.abs(travel.tables - travel.background) > 0.5, `${label} plates must move by different depths (${JSON.stringify(travel)})`);
  return { mode: right.mode, travel, poses };
}

// Every width tested here has its own travel, so the page must replace the take after the resize.
async function resizeScene(page, viewport) {
  const label = `Resize to ${viewport.width}px`;
  const previous = await page.evaluateHandle(() => window.__parallaxSceneDemo);
  await page.setViewportSize(viewport);
  try {
    await page.waitForFunction((take) => window.__parallaxSceneDemo !== take, previous, { timeout: 12_000 });
  } catch (error) {
    const state = await previous.evaluate((take) => `${take.mode} camera, ${take.refusal?.message ?? 'no refusal'}`);
    throw Error(`${label}: the page kept the old take (${state})`, { cause: error });
  } finally {
    await previous.dispose();
  }
  return label;
}

export async function runParallaxSceneSmoke(browser, origin, { readinessTimeout = 30_000 } = {}) {
  const started = performance.now();
  const { page, canvas, outside, points, issues, counts } = await openScene(browser, origin, { ...SCENE, readinessTimeout });
  await page.mouse.move(...outside);
  const automatic = await requireAutomaticMotion(page, 'Pointer outside');
  const { mode, travel, poses } = await measureTravel(page, points, 'Desktop');
  const widths = [{ width: DESKTOP.width, opened: 'load', mode, travel }];

  await page.mouse.move(...outside);
  // Let the return handoff finish first, so its own easing cannot pass for automatic motion.
  const leftStage = await readOffsets(page);
  await readOffsets(page, leftStage.trackTime + 1.6);
  const resumed = await requireAutomaticMotion(page, 'Pointer left');

  let layout;
  for (const viewport of RESIZED) {
    const label = await resizeScene(page, viewport);
    const measured = await measureTravel(page, (await stagePoints(page, label)).points, label);
    widths.push({ width: viewport.width, opened: 'resize', mode: measured.mode, travel: measured.travel });
    const checked = await checkNarrowLayout(canvas);
    if (viewport === NARROW) layout = checked;
  }
  await finishScene({ page, canvas, issues, counts }, 'Parallax scene');

  const phone = await openScene(browser, origin, { ...SCENE, readinessTimeout, viewport: NARROW });
  const loaded = await measureTravel(phone.page, phone.points, `Load at ${NARROW.width}px`);
  widths.push({ width: NARROW.width, opened: 'load', mode: loaded.mode, travel: loaded.travel });
  await finishScene(phone, 'Parallax scene');
  return {
    requests: counts.requests + phone.counts.requests,
    ...Object.fromEntries(Object.entries(issues).map(([key, entries]) => [key, entries.length + phone.issues[key].length])),
    widths, automatic, poses, resumed, layout, elapsedMs: performance.now() - started,
  };
}
