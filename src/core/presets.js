export const STYLE_PRESETS = [
  {
    id: 'cinematic-anime',
    label: 'Cinematic anime',
    palette: ['#130f40', '#4a35ff', '#ff4fd8', '#8afff8'],
    adjectives: ['cinematic', 'anime lighting', 'high contrast', 'soft bloom'],
    particles: 'embers',
    backdrop: 'nebula',
  },
  {
    id: 'sci-fi-neon',
    label: 'Sci-fi neon',
    palette: ['#050816', '#1a4bff', '#00d0ff', '#94ffe8'],
    adjectives: ['futuristic', 'neon reflections', 'electric haze', 'specular glow'],
    particles: 'rain',
    backdrop: 'grid',
  },
  {
    id: 'fantasy-painterly',
    label: 'Fantasy painterly',
    palette: ['#140f27', '#4d2f7d', '#f18f7a', '#ffe8a3'],
    adjectives: ['painted texture', 'dreamlike', 'storybook depth', 'warm highlights'],
    particles: 'spores',
    backdrop: 'mist',
  },
  {
    id: 'documentary-earth',
    label: 'Documentary earth',
    palette: ['#15231d', '#366149', '#8bbc78', '#f4e4af'],
    adjectives: ['natural light', 'subtle grain', 'realistic detail', 'organic motion'],
    particles: 'dust',
    backdrop: 'horizon',
  },
];

export const MOTION_PRESETS = [
  {
    id: 'dream-drift',
    label: 'Dream drift',
    camera: 'slow dolly',
    amplitude: 0.55,
    swirl: 0.35,
    speed: 0.6,
  },
  {
    id: 'hero-sweep',
    label: 'Hero sweep',
    camera: 'wide parallax orbit',
    amplitude: 0.85,
    swirl: 0.6,
    speed: 0.95,
  },
  {
    id: 'pulse-energy',
    label: 'Pulse energy',
    camera: 'kinetic push-in',
    amplitude: 1.05,
    swirl: 0.8,
    speed: 1.2,
  },
  {
    id: 'documentary-glide',
    label: 'Documentary glide',
    camera: 'stabilized tracking',
    amplitude: 0.45,
    swirl: 0.2,
    speed: 0.55,
  },
];

export const PROMPT_LIBRARY = [
  'A giant jellyfish floating over a night market, glowing signage, atmospheric rain, camera slowly weaving through lanterns.',
  'An ancient forest temple waking up at sunrise with drifting pollen, warm mist, mystical runes and soft camera orbit.',
  'A retro-futuristic train racing across a desert at dusk, synthwave colors, heat haze and a cinematic side tracking shot.',
  'A glass city suspended above clouds, tiny airships crossing bridges, god rays and a majestic rising camera movement.',
  'A bioluminescent underwater canyon filled with manta rays, volumetric caustics and a serene exploratory glide.',
];
