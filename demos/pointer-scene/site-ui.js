const stage = document.querySelector('#stage');
const status = document.querySelector('#status');
const modelUrl = './bundle/pointer-scene.model.json';

try {
  const { mountComposedTake } = await import('./bundle/runtime.js');
  const response = await fetch(modelUrl);
  if (!response.ok) throw new Error('Could not load the pointer scene model');

  const model = await response.json();
  const figure = model.slots.map((slot) => slot.name).filter((name) => name !== 'background');
  const take = await mountComposedTake(stage, {
    modelUrl,
    animation: 'idle',
    loop: true,
    sceneReportUrl: './bundle/pointer-scene-report.json',
    camera: 'fixed',
    pointerScenePhase: 'horizontal',
    planes: {
      background: { slots: ['background'], role: 'backdrop' },
      figure: { slots: figure, role: 'figure' },
    },
    transitionMs: 120,
  });

  if (!(take.canvas instanceof HTMLCanvasElement) || !stage.contains(take.canvas)) {
    throw new Error('The pointer scene did not mount a canvas in the stage');
  }
  take.canvas.setAttribute('aria-label', 'Pointer scene');
  window.__pointerSceneDemo = take;
  stage.dataset.ready = 'true';
} catch {
  stage.dataset.refused = '';
  status.dataset.refused = '';
  status.textContent = 'The pointer scene could not start.';
}
