const STOPWORDS = new Set([
  'a', 'an', 'the', 'with', 'through', 'and', 'of', 'in', 'on', 'at', 'to', 'into', 'for', 'from', 'over', 'under',
]);

const CAMERA_KEYWORDS = ['orbit', 'dolly', 'tracking', 'push-in', 'pull-back', 'sweeping', 'drone', 'handheld'];
const LIGHT_KEYWORDS = ['sunrise', 'sunset', 'neon', 'glow', 'moonlight', 'golden hour', 'volumetric', 'mist'];
const ENVIRONMENT_KEYWORDS = ['city', 'forest', 'ocean', 'alley', 'temple', 'desert', 'cloud', 'space', 'mountain'];

function uniq(items) {
  return [...new Set(items.filter(Boolean))];
}

export function buildCreativePlan({ prompt, stylePreset, motionPreset, duration }) {
  const normalized = prompt.trim().replace(/\s+/g, ' ');
  const lower = normalized.toLowerCase();
  const tokens = uniq(
    lower
      .split(/[^a-z0-9-]+/)
      .filter((token) => token && !STOPWORDS.has(token))
      .slice(0, 18),
  );

  const cameraHints = uniq([
    motionPreset.camera,
    ...CAMERA_KEYWORDS.filter((term) => lower.includes(term)),
  ]);

  const lightHints = uniq([
    ...stylePreset.adjectives,
    ...LIGHT_KEYWORDS.filter((term) => lower.includes(term)),
  ]);

  const worldHints = uniq([
    stylePreset.backdrop,
    ...ENVIRONMENT_KEYWORDS.filter((term) => lower.includes(term)),
    ...tokens.slice(0, 6),
  ]);

  const scenes = [
    {
      title: 'Opening atmosphere',
      focus: tokens[0] || 'subject reveal',
      beats: ['establish location', 'introduce motion cadence', 'set palette'],
      camera: cameraHints[0] || 'slow dolly',
      energy: 0.38,
    },
    {
      title: 'Mid-scene motion bloom',
      focus: tokens[1] || 'secondary action',
      beats: ['increase particle flow', 'enhance depth parallax', 'accent lighting'],
      camera: cameraHints[1] || cameraHints[0] || 'floating track',
      energy: 0.7,
    },
    {
      title: 'Final hero moment',
      focus: tokens[2] || 'hero composition',
      beats: ['peak color contrast', 'camera settle', 'linger on focal object'],
      camera: cameraHints.at(-1) || motionPreset.camera,
      energy: 0.92,
    },
  ].map((scene, index, list) => ({
    ...scene,
    start: (duration / list.length) * index,
    end: (duration / list.length) * (index + 1),
  }));

  const enrichedPrompt = [
    `Base prompt: ${normalized || 'abstract motion study'}`,
    `Style stack: ${stylePreset.label} → ${stylePreset.adjectives.join(', ')}`,
    `Motion stack: ${motionPreset.label} → ${motionPreset.camera}, amplitude ${motionPreset.amplitude.toFixed(2)}, speed ${motionPreset.speed.toFixed(2)}`,
    `World tokens: ${worldHints.join(', ')}`,
    `Light tokens: ${lightHints.join(', ')}`,
    `Temporal plan: ${scenes.map((scene) => `${scene.title} (${scene.start.toFixed(1)}s-${scene.end.toFixed(1)}s)`).join(' | ')}`,
  ].join('\n');

  const diagnostics = [
    'Pipeline uses semantic prompt enrichment instead of a single static render.',
    `Detected ${tokens.length} semantic cue(s) from the prompt for layout and particle behavior.`,
    `Camera motion follows the ${motionPreset.label} preset with ${motionPreset.camera} choreography.`,
    `The scene graph applies ${stylePreset.particles} particles plus layered parallax to keep temporal motion alive.`,
    'Export uses MediaRecorder, so rendering and video capture stay local to the browser.',
  ];

  return {
    tokens,
    cameraHints,
    lightHints,
    worldHints,
    scenes,
    enrichedPrompt,
    diagnostics,
  };
}
