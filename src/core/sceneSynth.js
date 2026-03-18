import { clamp } from '../utils/color.js';

function hashWord(word = '') {
  return [...word].reduce((sum, char, index) => sum + char.charCodeAt(0) * (index + 1), 0);
}

export function createSceneGraph(plan, stylePreset, motionPreset, dimensions) {
  const { width, height } = dimensions;
  const seedWords = plan.tokens.length ? plan.tokens : ['motion', 'light', 'dream'];
  const baseCount = clamp(seedWords.length + 6, 8, 18);

  const layers = Array.from({ length: baseCount }, (_, index) => {
    const word = seedWords[index % seedWords.length];
    const hash = hashWord(`${word}-${index}`);
    const depth = (index + 1) / baseCount;
    return {
      word,
      hash,
      depth,
      x: ((hash * 17) % width) / width,
      y: ((hash * 31) % height) / height,
      radius: 30 + (hash % 110),
      drift: 0.2 + ((hash % 100) / 100) * motionPreset.amplitude,
      hueShift: hash % stylePreset.palette.length,
      pulse: 0.6 + ((hash % 45) / 100),
      shape: ['orb', 'ring', 'shard'][hash % 3],
    };
  });

  const particleCount = Math.round(70 + motionPreset.amplitude * 55);
  const particles = Array.from({ length: particleCount }, (_, index) => {
    const hash = hashWord(`particle-${index}-${seedWords[index % seedWords.length]}`);
    return {
      x: (hash % width) / width,
      y: ((hash * 19) % height) / height,
      speed: 0.08 + ((hash % 50) / 300),
      radius: 1 + (hash % 3),
      wobble: (hash % 360) * (Math.PI / 180),
      depth: 0.2 + (hash % 100) / 120,
    };
  });

  return {
    backgroundWords: seedWords,
    layers,
    particles,
    dimensions,
  };
}
