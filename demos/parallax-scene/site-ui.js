const stage = document.querySelector('#stage');
const status = document.querySelector('#status');
const modelUrl = './bundle/parallax-scene.model.json';

try {
  const { mountComposedTake } = await import('./bundle/runtime.js');
  const response = await fetch(modelUrl);
  if (!response.ok) throw new Error('Could not load the parallax scene model');

  const model = await response.json();
  const figure = model.slots.map((slot) => slot.name).filter((name) => name !== 'background' && name !== 'tables');
  const take = await mountComposedTake(stage, {
    modelUrl,
    animation: 'idle',
    loop: true,
    sceneReportUrl: './bundle/parallax-scene-report.json',
    camera: 'parallax',
    planes: {
      background: { slots: ['background'], role: 'backdrop', baked: { bone: 'background' } },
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
  stage.dataset.ready = 'true';
} catch {
  stage.dataset.refused = '';
  status.dataset.refused = '';
  status.textContent = 'The parallax scene could not start.';
}
