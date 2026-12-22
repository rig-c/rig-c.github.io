const stage = document.querySelector('#stage');
const status = document.querySelector('#status');
const modelUrl = './bundle/parallax-scene.model.json';

const MAX_TRAVEL = 64; // CSS px each way, the runtime's own cap
const BACKDROP_GAIN = 0.55; // background shift per px of travel, the runtime's default
const EDGE = 1; // CSS px of background kept past the stage edge

function refuse() {
  stage.dataset.refused = '';
  status.dataset.refused = '';
  status.textContent = 'The parallax scene could not start.';
}

try {
  const { mountComposedTake } = await import('./bundle/runtime.js');
  const response = await fetch(modelUrl);
  if (!response.ok) throw new Error('Could not load the parallax scene model');

  const model = await response.json();
  const figure = model.slots.map((slot) => slot.name).filter((name) => name !== 'background' && name !== 'tables');

  // The background's narrower side margin, as a fraction of the stage width.
  const plate = model.skins.find((skin) => skin.name === 'default').attachments.background.background;
  const left = model.stage.x - (plate.x - plate.width / 2);
  const right = plate.x + plate.width / 2 - (model.stage.x + model.stage.width);
  const margin = Math.min(left, right) / model.stage.width;
  const coveredTravel = () => {
    const spare = stage.getBoundingClientRect().width * margin - EDGE;
    return Math.min(MAX_TRAVEL, Math.max(0, spare / BACKDROP_GAIN));
  };

  let take;
  let travel;
  async function mount() {
    take?.dispose();
    travel = coveredTravel();
    take = await mountComposedTake(stage, {
      modelUrl,
      animation: 'idle',
      loop: true,
      sceneReportUrl: './bundle/parallax-scene-report.json',
      camera: 'parallax',
      maxDisplacement: { x: travel, y: 0 },
      planes: {
        background: { slots: ['background'], role: 'backdrop', gain: -BACKDROP_GAIN, baked: { bone: 'background' } },
        tables: { slots: ['tables'], role: 'overlay', baked: { bone: 'tables' } },
        figure: { slots: figure, role: 'figure' },
      },
      transitionMs: 120,
    });

    if (!(take.canvas instanceof HTMLCanvasElement) || !stage.contains(take.canvas)) {
      throw new Error('The parallax scene did not mount a canvas in the stage');
    }
    take.canvas.setAttribute('aria-label', 'Parallax scene');
    window.__parallaxSceneDemo = take;
  }

  let mounting = mount();
  await mounting;
  stage.dataset.ready = 'true';

  // The runtime reads the travel only at mount, so mount again once a resize that changes it settles.
  let settle;
  new ResizeObserver(() => {
    clearTimeout(settle);
    settle = setTimeout(() => {
      mounting = mounting.then(() => (coveredTravel() === travel ? undefined : mount())).catch(refuse);
    }, 150);
  }).observe(stage);
} catch {
  refuse();
}
