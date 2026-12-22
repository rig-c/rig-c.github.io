import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';

async function readPose(page, minTrackTime = 0, includeGeometry = false) {
  const handle = await page.waitForFunction(({ minTrackTime, includeGeometry }) => {
    const stage = document.querySelector('#stage');
    const take = window.__pointerSceneDemo;
    const refused = stage.matches('[data-refused]') ? stage : stage.querySelector('[data-refused]');
    if (refused || take.refusal) throw Error(`Pointer scene refused: ${take.refusal?.code ?? refused.textContent.trim()}`);
    const trackTime = take.player.entry()?.trackTime;
    const { behavior, phase } = take.sceneHandoff;
    if (behavior !== 'hold' || !Number.isFinite(phase) || !Number.isFinite(trackTime)) {
      throw Error('The composed take must expose a finite scene phase and playing track time');
    }
    if (trackTime < minTrackTime) return false;
    const sample = { phase, trackTime };
    if (includeGeometry) {
      sample.geometry = take.player.posedFrame().order.map(({ slot, kind, corners, vertices }) => [
        slot, kind === 'region' ? corners : vertices,
      ]);
    }
    return sample;
  }, { minTrackTime, includeGeometry }, { timeout: 12_000 });
  try {
    return await handle.jsonValue();
  } finally {
    await handle.dispose();
  }
}

function poseDistance(a, b) {
  const bySlot = new Map(b);
  let maxDelta = 0;
  let coordinates = 0;
  for (const [slot, left] of a) {
    const right = bySlot.get(slot);
    if (left.length !== right?.length) continue;
    for (let i = 0; i < left.length; i++) {
      assert(Number.isFinite(left[i]) && Number.isFinite(right[i]), 'Posed coordinates must be finite');
      maxDelta = Math.max(maxDelta, Math.abs(left[i] - right[i]));
      coordinates++;
    }
  }
  return { maxDelta, coordinates };
}

export const DESKTOP = { width: 1280, height: 800 };

// One mouse position outside the stage and three inside it, at the current viewport size.
export async function stagePoints(page, label) {
  const viewport = page.viewportSize();
  const box = await page.locator('#stage').boundingBox();
  assert(box && box.width > 24 && box.height > 0, `${label} stage has no usable bounds`);
  const outside = [[0, 0], [viewport.width - 1, 0], [0, viewport.height - 1], [viewport.width - 1, viewport.height - 1]]
    .find(([x, y]) => x < box.x || x >= box.x + box.width || y < box.y || y >= box.y + box.height);
  assert(outside, 'No viewport point outside the stage');
  const top = Math.max(0, box.y);
  const bottom = Math.min(viewport.height, box.y + box.height);
  const y = Math.round((top + bottom) / 2);
  const points = [['left', box.x + 8], ['centre', box.x + box.width / 2], ['right', box.x + box.width - 8]].map(([position, at]) => {
    const x = Math.round(at);
    assert(x > box.x && x < Math.min(viewport.width, box.x + box.width) && x >= 0 && y > top && y < bottom,
      `${position} mouse point must be inside the visible stage`);
    return { position, x, y };
  });
  return { outside, points };
}

// Open a composed scene, at desktop size by default, record browser issues and wait for its canvas.
export async function openScene(browser, origin, { route, hook, label, readinessTimeout, viewport = DESKTOP }) {
  const page = await browser.newPage({ viewport, serviceWorkers: 'block' });
  const counts = { requests: 0 };
  const issues = { pageErrors: [], consoleErrors: [], httpFailures: [], requestFailures: [], otherOrigins: [] };
  page.on('pageerror', (error) => issues.pageErrors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') issues.consoleErrors.push(message.text()); });
  page.on('response', (response) => { if (response.status() >= 400) issues.httpFailures.push(`${response.status()} ${response.url()}`); });
  page.on('requestfailed', (request) => issues.requestFailures.push(`${request.failure()?.errorText} ${request.url()}`));
  page.on('request', (request) => {
    counts.requests++;
    if (new URL(request.url()).origin !== origin) issues.otherOrigins.push(request.url());
  });

  const response = await page.goto(`${origin}${route}`, { waitUntil: 'load' });
  assert(response?.ok(), `${label} navigation failed (HTTP ${response?.status()})`);
  const stage = page.locator('#stage');
  const ready = page.locator('#stage[data-ready="true"], #stage [data-ready="true"]');
  const refused = page.locator('#stage[data-refused], #stage [data-refused]');
  await ready.or(refused).first().waitFor({ state: 'attached', timeout: readinessTimeout });
  const mountRefusals = await refused.allTextContents();
  assert.deepEqual(mountRefusals, [], `${label} refused at mount`);
  const canvas = stage.locator('canvas');
  await canvas.waitFor({ state: 'visible' });
  assert(await canvas.evaluate((node, hook) => node === window[hook]?.canvas && node.width > 0 && node.height > 0, hook),
    'Expected the mounted take canvas with positive backing dimensions');

  const { outside, points } = await stagePoints(page, label);
  return { page, canvas, outside, points, issues, counts };
}

export const NARROW = { width: 390, height: 844 };

export async function checkNarrowLayout(canvas) {
  const layout = await canvas.evaluate((node) => {
    const rect = (element) => {
      const { left, right, width, height } = element.getBoundingClientRect();
      return { left, right, width, height };
    };
    return {
      viewportWidth: document.documentElement.clientWidth,
      documentWidth: document.documentElement.scrollWidth,
      stage: rect(node.closest('#stage')),
      canvas: rect(node),
    };
  });
  assert(layout.documentWidth <= layout.viewportWidth + 1, `Narrow page has horizontal overflow (${JSON.stringify(layout)})`);
  for (const rect of [layout.stage, layout.canvas]) {
    assert(rect.width > 0 && rect.height > 0 && rect.left >= -1 && rect.right <= layout.viewportWidth + 1,
      `Narrow stage/canvas must fit the viewport (${JSON.stringify(layout)})`);
  }
  return layout;
}

export async function finishScene({ page, canvas, issues, counts }, label) {
  assert(await canvas.isVisible(), 'Canvas must remain visible after resize');
  assert(counts.requests > 0, `Expected to observe ${label} requests`);
  assert(Object.values(issues).every((entries) => entries.length === 0), `${label} browser issues: ${JSON.stringify(issues)}`);
  // Stop this scene's frame loop before the next smoke runs in the same browser.
  await page.close();
}

export async function runPointerSceneSmoke(browser, origin, { readinessTimeout = 30_000 } = {}) {
  const started = performance.now();
  const { page, canvas, outside, points, issues, counts } = await openScene(browser, origin, {
    route: '/demos/pointer-scene/', hook: '__pointerSceneDemo', label: 'Pointer scene', readinessTimeout,
  });
  await page.mouse.move(...outside);
  const offStart = await readPose(page);
  const offEnd = await readPose(page, offStart.trackTime + 0.2);
  assert(offEnd.phase - offStart.phase > 0.08, 'Scene phase must advance with the pointer outside');

  const poses = [];
  for (const { position, x, y } of points) {
    await page.mouse.move(x, y);
    // Give the authored handoff time to settle on the real animation clock.
    const moved = await readPose(page);
    const held = await readPose(page, moved.trackTime + 1.6);
    const { geometry, ...sample } = await readPose(page, held.trackTime + 0.15, true);
    const phaseDrift = Math.abs(sample.phase - held.phase);
    assert(phaseDrift < 1e-4, `${position} scene phase did not hold while the animation track advanced (${phaseDrift})`);
    poses.push({ position, x, y, ...sample, phaseDrift, geometry });
  }
  const pairs = [];
  for (const [a, b] of [[poses[0], poses[1]], [poses[0], poses[2]], [poses[1], poses[2]]]) {
    const phaseDelta = Math.abs(a.phase - b.phase);
    const distance = poseDistance(a.geometry, b.geometry);
    const pair = `${a.position}/${b.position}`;
    assert(phaseDelta > 0.01, `${pair} must select distinct scene phases (${phaseDelta})`);
    assert(distance.coordinates > 0 && distance.maxDelta > 0.01, `${pair} must have distinct posed geometry (${distance.maxDelta})`);
    pairs.push({ pair, phaseDelta, ...distance });
  }

  const right = poses[2];
  await page.mouse.move(...outside);
  const leftStage = await readPose(page);
  const resumed = await readPose(page, leftStage.trackTime + 0.25);
  assert(resumed.phase - right.phase > 0.08, 'Scene phase must resume from the right pose after leaving');

  const captures = process.env.POINTER_SCENE_CAPTURES;
  if (captures) {
    await mkdir(captures, { recursive: true });
    await page.screenshot({ path: resolve(captures, 'pointer-scene-desktop.png'), fullPage: true });
  }
  await page.setViewportSize(NARROW);
  const beforeResizeFrame = await readPose(page);
  await readPose(page, beforeResizeFrame.trackTime + 0.05);
  const layout = await checkNarrowLayout(canvas);
  if (captures) await page.screenshot({ path: resolve(captures, 'pointer-scene-narrow.png'), fullPage: true });
  await readPose(page);
  await finishScene({ page, canvas, issues, counts }, 'Pointer scene');
  return {
    requests: counts.requests, ...Object.fromEntries(Object.entries(issues).map(([key, entries]) => [key, entries.length])),
    captures: captures ? 2 : 0, pointerPositions: poses.length, distinctPosePairs: pairs.length,
    outside, offStart, offEnd, leftStage, resumed, layout, pairs,
    poses: poses.map(({ geometry, ...sample }) => sample), elapsedMs: performance.now() - started,
  };
}
