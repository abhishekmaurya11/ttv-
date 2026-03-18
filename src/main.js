import { exportCanvasToWebM } from './core/exporter.js';
import { buildCreativePlan } from './core/promptPlanner.js';
import { STYLE_PRESETS, MOTION_PRESETS, PROMPT_LIBRARY } from './core/presets.js';
import { createSceneGraph } from './core/sceneSynth.js';
import { MotionRenderer } from './core/videoRenderer.js';

const elements = {
  promptInput: document.querySelector('#promptInput'),
  styleSelect: document.querySelector('#styleSelect'),
  motionSelect: document.querySelector('#motionSelect'),
  durationInput: document.querySelector('#durationInput'),
  durationLabel: document.querySelector('#durationLabel'),
  resolutionSelect: document.querySelector('#resolutionSelect'),
  shufflePrompt: document.querySelector('#shufflePrompt'),
  planButton: document.querySelector('#planButton'),
  renderButton: document.querySelector('#renderButton'),
  exportButton: document.querySelector('#exportButton'),
  timeline: document.querySelector('#timeline'),
  enrichedPrompt: document.querySelector('#enrichedPrompt'),
  diagnostics: document.querySelector('#diagnostics'),
  sceneCount: document.querySelector('#sceneCount'),
  renderDuration: document.querySelector('#renderDuration'),
  statusBadge: document.querySelector('#statusBadge'),
  previewCanvas: document.querySelector('#previewCanvas'),
  togglePlayback: document.querySelector('#togglePlayback'),
  progressFill: document.querySelector('#progressFill'),
  timecode: document.querySelector('#timecode'),
};

const state = {
  latestConfig: null,
  latestPlan: null,
  latestSceneGraph: null,
};

function invalidatePlan() {
  state.latestConfig = null;
  state.latestPlan = null;
  state.latestSceneGraph = null;
  elements.exportButton.disabled = true;
  elements.statusBadge.textContent = 'Needs render';
}

const renderer = new MotionRenderer(elements.previewCanvas, {
  onFrame: ({ progress, timeLabel }) => {
    elements.progressFill.style.width = `${Math.max(progress, 0) * 100}%`;
    elements.timecode.textContent = timeLabel;
  },
});

function populateSelect(select, options) {
  select.innerHTML = options
    .map((option) => `<option value="${option.id}">${option.label}</option>`)
    .join('');
}

function getCurrentConfig() {
  const stylePreset = STYLE_PRESETS.find((item) => item.id === elements.styleSelect.value) || STYLE_PRESETS[0];
  const motionPreset = MOTION_PRESETS.find((item) => item.id === elements.motionSelect.value) || MOTION_PRESETS[0];
  const duration = Number(elements.durationInput.value);
  const [width, height] = elements.resolutionSelect.value.split('x').map(Number);

  return {
    prompt: elements.promptInput.value.trim(),
    stylePreset,
    motionPreset,
    duration,
    dimensions: { width, height },
  };
}

function resizeCanvas({ width, height }) {
  elements.previewCanvas.width = width;
  elements.previewCanvas.height = height;
}

function renderTimeline(plan) {
  elements.timeline.innerHTML = plan.scenes
    .map((scene, index) => `
      <article class="timeline-item">
        <header>
          <strong>Scene ${index + 1}: ${scene.title}</strong>
          <span>${scene.start.toFixed(1)}s → ${scene.end.toFixed(1)}s</span>
        </header>
        <p>Focus: ${scene.focus}. Camera: ${scene.camera}. Energy: ${(scene.energy * 100).toFixed(0)}%.</p>
        <ul>
          ${scene.beats.map((beat) => `<li>${beat}</li>`).join('')}
        </ul>
      </article>
    `)
    .join('');
}

function renderDiagnostics(diagnostics) {
  elements.diagnostics.innerHTML = diagnostics
    .map((note) => `<li>${note}</li>`)
    .join('');
}

function planScenes() {
  const config = getCurrentConfig();
  resizeCanvas(config.dimensions);
  const plan = buildCreativePlan(config);
  const sceneGraph = createSceneGraph(plan, config.stylePreset, config.motionPreset, config.dimensions);

  state.latestConfig = config;
  state.latestPlan = plan;
  state.latestSceneGraph = sceneGraph;

  elements.enrichedPrompt.textContent = plan.enrichedPrompt;
  renderTimeline(plan);
  renderDiagnostics(plan.diagnostics);
  elements.sceneCount.textContent = String(plan.scenes.length);
  elements.renderDuration.textContent = `${config.duration}s`;
  elements.statusBadge.textContent = 'Planned';

  return { config, plan, sceneGraph };
}

function ensurePlan() {
  return state.latestPlan ? {
    config: state.latestConfig,
    plan: state.latestPlan,
    sceneGraph: state.latestSceneGraph,
  } : planScenes();
}

function renderPreview() {
  const { config, plan, sceneGraph } = ensurePlan();
  renderer.load({
    ...config,
    plan,
    sceneGraph,
  });

  elements.exportButton.disabled = false;
  elements.statusBadge.textContent = 'Animating';
  elements.timecode.textContent = `00:00 / 00:${String(config.duration).padStart(2, '0')}`;
}

async function exportVideo() {
  const prepared = ensurePlan();
  if (!prepared) return;
  const { config, plan, sceneGraph } = prepared;
  renderer.load({ ...config, plan, sceneGraph });
  elements.statusBadge.textContent = 'Exporting';
  elements.exportButton.disabled = true;

  try {
    const blob = await exportCanvasToWebM({
      canvas: elements.previewCanvas,
      renderer,
      duration: config.duration,
    });

    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `motion-forge-${Date.now()}.webm`;
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    elements.statusBadge.textContent = 'Exported';
  } catch (error) {
    console.error(error);
    elements.statusBadge.textContent = 'Export failed';
    alert(error.message);
  } finally {
    elements.exportButton.disabled = false;
  }
}

function surprisePrompt() {
  const prompt = PROMPT_LIBRARY[Math.floor(Math.random() * PROMPT_LIBRARY.length)];
  elements.promptInput.value = prompt;
  planScenes();
  renderPreview();
}

function updateDurationLabel() {
  elements.durationLabel.textContent = `${elements.durationInput.value} seconds`;
}

function bootstrap() {
  populateSelect(elements.styleSelect, STYLE_PRESETS);
  populateSelect(elements.motionSelect, MOTION_PRESETS);
  elements.promptInput.value = PROMPT_LIBRARY[0];
  updateDurationLabel();
  planScenes();
  renderPreview();
}

elements.durationInput.addEventListener('input', () => {
  updateDurationLabel();
  invalidatePlan();
  planScenes();
});

elements.promptInput.addEventListener('input', invalidatePlan);
elements.styleSelect.addEventListener('change', invalidatePlan);
elements.motionSelect.addEventListener('change', invalidatePlan);
elements.resolutionSelect.addEventListener('change', () => {
  invalidatePlan();
  planScenes();
});

elements.planButton.addEventListener('click', () => {
  planScenes();
  elements.statusBadge.textContent = 'Planned';
});

elements.renderButton.addEventListener('click', renderPreview);

elements.exportButton.addEventListener('click', exportVideo);

elements.shufflePrompt.addEventListener('click', surprisePrompt);

elements.togglePlayback.addEventListener('click', () => {
  const playing = renderer.togglePlayback();
  elements.togglePlayback.textContent = playing ? 'Pause' : 'Resume';
  elements.statusBadge.textContent = playing ? 'Animating' : 'Paused';
});

bootstrap();
