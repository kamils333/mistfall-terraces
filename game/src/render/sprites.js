// Every crop is drawn by this one procedural sprite, from its shape and three-colour palette, at
// one of four growth stages. No bitmap art: soft watercolor-ish blobs (translucent, overlapping,
// faintly shadowed) keep every crop recognisable at a glance while staying cheap to draw at scale.

function blob(ctx, x, y, rx, ry, color, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function stem(ctx, x, baseY, height, color, curve = 0) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(2, height * 0.08);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, baseY);
  ctx.quadraticCurveTo(x + curve, baseY - height * 0.55, x + curve * 1.4, baseY - height);
  ctx.stroke();
  ctx.restore();
}

export function drawSoilMound(ctx, x, y, size, moist) {
  const dirt = moist > 55 ? '#5b4028' : moist > 20 ? '#8A5A3B' : '#a9794f';
  blob(ctx, x, y, size * 0.55, size * 0.22, dirt);
  blob(ctx, x, y - size * 0.04, size * 0.4, size * 0.13, 'rgba(0,0,0,0.12)');
}

/** Stage 1 is the same small two-leaf sprout for every crop, so "just sprouted" reads at a
 *  glance before a shape's own silhouette (stages 2 and 3) has anything to distinguish it by. */
function drawSprout(ctx, x, y, size, leaf, fade) {
  stem(ctx, x, y, size * 0.22, leaf, 3);
  stem(ctx, x, y, size * 0.22, leaf, -3);
  blob(ctx, x, y - size * 0.02, size * 0.07, size * 0.04, leaf, fade);
}

export function drawCropSprite(ctx, x, y, size, crop, stage, wilted) {
  const [leaf, fruit, accent] = crop.palette;
  const fade = wilted ? 0.55 : 1;
  const sway = wilted ? -4 : 0;
  ctx.save();
  if (wilted) ctx.translate(sway, size * 0.05);

  if (stage === 0) {
    blob(ctx, x, y - size * 0.06, size * 0.1, size * 0.05, leaf, fade);
    ctx.restore();
    return;
  }
  if (stage === 1) {
    drawSprout(ctx, x, y, size, leaf, fade);
    ctx.restore();
    return;
  }

  // Stage 2 (young) draws the shape at reduced scale with no fruit colour yet; stage 3 (ready)
  // draws it full-size with its fruit/accent colour fully in. `t` interpolates between them.
  const t = stage === 3 ? 1 : 0.6;
  const h = size * (0.55 + 0.22 * stage);
  switch (crop.shape) {
    case 'leafy': {
      const n = 4;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        blob(ctx, x + Math.cos(a) * size * 0.22 * t, y - size * 0.1 + Math.sin(a) * size * 0.14 * t, size * 0.27 * t, size * 0.18 * t, leaf, fade);
      }
      if (stage === 3) blob(ctx, x, y - size * 0.14, size * 0.17, size * 0.15, accent, fade);
      break;
    }
    case 'root': {
      stem(ctx, x, y, h * 0.5, leaf, 3);
      stem(ctx, x, y, h * 0.5, leaf, -3);
      if (stage === 3) {
        blob(ctx, x, y + size * 0.1, size * 0.1, size * 0.22, fruit, fade);
        blob(ctx, x, y + size * 0.26, size * 0.05, size * 0.08, accent, fade * 0.8);
      } else {
        blob(ctx, x, y + size * 0.04, size * 0.06, size * 0.1, fruit, fade * 0.55);
      }
      break;
    }
    case 'vine': {
      ctx.save();
      ctx.strokeStyle = leaf;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(x - size * 0.3, y);
      ctx.quadraticCurveTo(x, y - h, x + size * 0.3, y - size * 0.05);
      ctx.stroke();
      ctx.restore();
      for (let i = 0; i < 3; i++) {
        const lt = (i + 1) / 4;
        const px = x - size * 0.3 + lt * size * 0.6;
        const py = y - h * (1 - (lt - 0.5) * (lt - 0.5) * 2);
        blob(ctx, px, py - 4, size * 0.08, size * 0.07, leaf, fade * 0.9);
        blob(ctx, px, py + 6, size * 0.09 * t, size * 0.09 * t, stage === 3 ? fruit : leaf, fade * (stage === 3 ? 1 : 0.6));
      }
      break;
    }
    case 'stalk':
    case 'stalk-tall': {
      const tall = crop.shape === 'stalk-tall';
      stem(ctx, x, y, h * (tall ? 1.3 : 1), leaf, 0);
      for (let i = 0; i < 3; i++) blob(ctx, x + (i % 2 ? 1 : -1) * size * 0.16, y - h * (0.3 + i * 0.25), size * 0.14, size * 0.06, leaf, fade);
      blob(ctx, x, y - h * (tall ? 1.3 : 1) - size * 0.08, size * 0.12 * t, size * 0.2 * t, stage === 3 ? fruit : leaf, fade * (stage === 3 ? 1 : 0.7));
      break;
    }
    case 'flower': {
      stem(ctx, x, y, h, leaf, 0);
      const topY = y - h;
      if (stage === 2) blob(ctx, x, topY, size * 0.1, size * 0.1, fruit, fade * 0.7);
      if (stage === 3) {
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          blob(ctx, x + Math.cos(a) * size * 0.13, topY + Math.sin(a) * size * 0.13, size * 0.1, size * 0.08, accent, fade);
        }
        blob(ctx, x, topY, size * 0.08, size * 0.08, fruit, fade);
      }
      break;
    }
    case 'gourd':
    case 'gourd-striped':
    case 'gourd-big':
    case 'bush': {
      const big = crop.shape === 'gourd-big';
      for (let i = 0; i < 4; i++) blob(ctx, x + (i - 1.5) * size * 0.18, y - size * (0.06 + 0.03 * i), size * 0.2, size * 0.12, leaf, fade * 0.85);
      const r = size * (big ? 0.32 : 0.22) * t;
      blob(ctx, x, y - size * (big ? 0.18 : 0.12), r, r * 0.82, stage === 3 ? fruit : leaf, fade * (stage === 3 ? 1 : 0.65));
      if (crop.shape === 'gourd-striped' && stage === 3) {
        ctx.save();
        ctx.strokeStyle = accent;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(x, y - size * 0.12, r * 0.6, r * 0.82, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      if (crop.shape === 'bush' && stage === 3) {
        for (let i = 0; i < 5; i++) blob(ctx, x + (i - 2) * size * 0.1, y - size * 0.2 - (i % 2) * size * 0.05, size * 0.05, size * 0.05, accent, fade);
      }
      break;
    }
    default:
      blob(ctx, x, y - h * 0.5, size * 0.2, size * 0.2, leaf, fade);
  }
  ctx.restore();
}

export function drawWateringCan(ctx, x, y, scale = 1, tilt = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(scale, scale);
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 4;
  ctx.fillStyle = '#E8A33D';
  ctx.strokeStyle = '#2b1f12';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 0, 16, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(14, -4);
  ctx.lineTo(28, -12);
  ctx.lineTo(31, -9);
  ctx.lineTo(18, -1);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#F5E9D0';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(-4, -10, 8, Math.PI * 0.9, Math.PI * 2.1);
  ctx.stroke();
  ctx.restore();
}

export function drawWaterDrops(ctx, x, y, t) {
  ctx.save();
  ctx.fillStyle = 'rgba(127,166,184,0.85)';
  for (let i = 0; i < 3; i++) {
    const dy = ((t * 60 + i * 20) % 60);
    ctx.globalAlpha = 1 - dy / 60;
    ctx.beginPath();
    ctx.ellipse(x + i * 6 - 6, y + dy, 2.2, 3.4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
