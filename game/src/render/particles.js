// Three cheap, deterministic-per-frame particle layers: drifting fog banks (always present, denser
// in fog weather), pollen motes (spring/summer daylight) and fireflies (firefly nights). Positions
// come from a closed-form function of time and index, never from Math.random, so a paused frame
// never jitters and a replayed clock value always draws the same scatter.

import { VIEW } from './scene.js';

function wave(i, t, speed, spread) {
  return Math.sin(t * speed + i * 12.9898) * spread;
}

export function drawFog(ctx, clock, intensity) {
  if (intensity <= 0) return;
  ctx.save();
  ctx.globalAlpha = 0.22 * intensity;
  for (let i = 0; i < 6; i++) {
    const y = VIEW.sceneTop + 120 + i * 90 + wave(i, clock, 0.05, 14);
    const x = ((clock * (8 + i * 2)) % (VIEW.w + 400)) - 200;
    const grad = ctx.createLinearGradient(x, 0, x + 420, 0);
    grad.addColorStop(0, 'rgba(230,238,236,0)');
    grad.addColorStop(0.5, 'rgba(230,238,236,0.9)');
    grad.addColorStop(1, 'rgba(230,238,236,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, 420, 46);
  }
  ctx.restore();
}

export function drawPollen(ctx, clock, count = 18) {
  ctx.save();
  ctx.fillStyle = 'rgba(245,233,208,0.75)';
  for (let i = 0; i < count; i++) {
    const x = (i * 71 + clock * (6 + (i % 5))) % VIEW.w;
    const y = VIEW.sceneTop + ((i * 53 + clock * 14) % (VIEW.sceneBottom - VIEW.sceneTop - 40)) + wave(i, clock, 0.6, 8);
    ctx.beginPath();
    ctx.arc(x, y, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawFireflies(ctx, clock, count = 24) {
  ctx.save();
  for (let i = 0; i < count; i++) {
    const x = (i * 53 + wave(i, clock, 0.3, 160) + VIEW.w) % VIEW.w;
    const y = VIEW.sceneTop + 260 + ((i * 37) % 300) + wave(i, clock, 0.8, 18);
    const glow = 0.5 + 0.5 * Math.sin(clock * 2 + i);
    ctx.globalAlpha = glow;
    ctx.fillStyle = '#d7f28a';
    ctx.beginPath();
    ctx.arc(x, y, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
