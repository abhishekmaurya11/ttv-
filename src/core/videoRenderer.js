import { clamp, withAlpha } from '../utils/color.js';

function easeInOutSine(x) {
  return -(Math.cos(Math.PI * x) - 1) / 2;
}

function formatTime(value) {
  const mins = Math.floor(value / 60);
  const secs = Math.floor(value % 60);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export class MotionRenderer {
  constructor(canvas, callbacks = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.callbacks = callbacks;
    this.state = null;
    this.rafId = null;
    this.playing = true;
  }

  load({ plan, sceneGraph, stylePreset, motionPreset, duration }) {
    this.state = {
      plan,
      sceneGraph,
      stylePreset,
      motionPreset,
      duration,
      startAt: performance.now(),
      elapsed: 0,
    };
    this.playing = true;
    this.stop();
    this.tick = this.tick.bind(this);
    this.rafId = requestAnimationFrame(this.tick);
  }

  stop() {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  togglePlayback() {
    this.playing = !this.playing;
    if (this.playing && this.state) {
      this.state.startAt = performance.now() - this.state.elapsed * 1000;
      this.rafId = requestAnimationFrame(this.tick);
    } else {
      this.stop();
    }
    return this.playing;
  }

  drawFrameAt(seconds) {
    if (!this.state) return;
    this.render(seconds);
  }

  tick(now) {
    if (!this.state || !this.playing) return;
    this.state.elapsed = ((now - this.state.startAt) / 1000) % this.state.duration;
    this.render(this.state.elapsed);
    this.rafId = requestAnimationFrame(this.tick);
  }

  render(seconds) {
    const { ctx, canvas, state } = this;
    const { plan, sceneGraph, stylePreset, motionPreset, duration } = state;
    const { width, height } = canvas;
    const progress = seconds / duration;
    const palette = stylePreset.palette;
    const sceneIndex = Math.min(
      plan.scenes.length - 1,
      Math.floor(progress * plan.scenes.length),
    );
    const currentScene = plan.scenes[sceneIndex];
    const sceneProgress = clamp(
      (seconds - currentScene.start) / (currentScene.end - currentScene.start),
      0,
      1,
    );
    const sceneEase = easeInOutSine(sceneProgress);

    ctx.clearRect(0, 0, width, height);

    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, palette[0]);
    gradient.addColorStop(0.5, palette[1]);
    gradient.addColorStop(1, palette[2]);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    const cameraOffsetX = Math.sin(seconds * 0.33 * motionPreset.speed) * 26 * motionPreset.amplitude;
    const cameraOffsetY = Math.cos(seconds * 0.27 * motionPreset.speed) * 18 * motionPreset.amplitude;
    const zoom = 1 + 0.02 * Math.sin(seconds * 0.45) + currentScene.energy * 0.02;

    ctx.save();
    ctx.translate(width / 2 + cameraOffsetX, height / 2 + cameraOffsetY);
    ctx.scale(zoom, zoom);
    ctx.translate(-width / 2, -height / 2);

    sceneGraph.layers.forEach((layer, index) => {
      const color = palette[layer.hueShift % palette.length];
      const depthFactor = 0.35 + layer.depth;
      const x = layer.x * width + Math.sin(seconds * layer.drift + index) * 80 * depthFactor;
      const y = layer.y * height + Math.cos(seconds * layer.drift * 0.7 + index) * 50 * depthFactor;
      const radius = layer.radius * (0.7 + sceneEase * 0.45 + Math.sin(seconds * layer.pulse) * 0.08);

      ctx.save();
      ctx.globalAlpha = 0.12 + layer.depth * 0.16;
      ctx.fillStyle = withAlpha(color, 0.18 + layer.depth * 0.12);
      ctx.strokeStyle = withAlpha(palette[(layer.hueShift + 1) % palette.length], 0.6);
      ctx.lineWidth = 2;

      if (layer.shape === 'orb') {
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
      } else if (layer.shape === 'ring') {
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.moveTo(x, y - radius);
        ctx.lineTo(x + radius * 0.85, y + radius * 0.65);
        ctx.lineTo(x - radius * 0.85, y + radius * 0.65);
        ctx.closePath();
        ctx.fill();
      }

      ctx.globalAlpha = 0.75;
      ctx.fillStyle = withAlpha('#ffffff', 0.06 + layer.depth * 0.04);
      ctx.font = `${12 + layer.depth * 16}px Inter`;
      ctx.fillText(layer.word, x - radius * 0.28, y);
      ctx.restore();
    });

    sceneGraph.particles.forEach((particle, index) => {
      const streamX = particle.x * width + Math.sin(seconds * particle.speed + particle.wobble) * 140 * particle.depth;
      const streamY = (particle.y * height + seconds * 70 * particle.speed * motionPreset.speed * (1 + sceneEase)) % (height + 40);
      ctx.fillStyle = withAlpha(palette[(index + 2) % palette.length], 0.18 + particle.depth * 0.18);
      ctx.beginPath();
      ctx.arc(streamX, streamY - 20, particle.radius + sceneEase, 0, Math.PI * 2);
      ctx.fill();
    });

    const glow = ctx.createRadialGradient(width * 0.5, height * 0.45, 30, width * 0.5, height * 0.45, width * 0.55);
    glow.addColorStop(0, withAlpha(palette[3] || '#ffffff', 0.28 + currentScene.energy * 0.18));
    glow.addColorStop(1, withAlpha('#000000', 0));
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();

    ctx.fillStyle = withAlpha('#020617', 0.24);
    ctx.fillRect(0, height - 86, width, 86);

    ctx.fillStyle = '#f8fbff';
    ctx.font = '600 26px Inter';
    ctx.fillText(currentScene.title, 26, height - 44);
    ctx.font = '500 15px Inter';
    ctx.fillStyle = withAlpha('#eff6ff', 0.85);
    ctx.fillText(`${currentScene.focus} • ${currentScene.camera}`, 26, height - 18);

    this.callbacks.onFrame?.({
      progress,
      timeLabel: `${formatTime(seconds)} / ${formatTime(duration)}`,
      sceneIndex,
    });
  }
}
