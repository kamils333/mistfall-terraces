// Every overlay panel (the seed shop, the tool shed, a visitor's order, the achievement journal
// and the Harvest Festival finale) is a bordered card drawn over the paused garden, built from the
// same drawPanelFrame so the game reads as one tidy interface rather than five different menus.

import { CROPS_BY_SEASON, CROPS_BY_ID } from '../data/crops.js';
import { TOOLS } from '../data/tools.js';
import { ACHIEVEMENTS } from '../data/achievements.js';
import { visitorStep, canFulfillVisitor } from '../economy.js';
import { hasTool } from '../state.js';
import { drawCropSprite } from './sprites.js';
import { portraitRect } from '../assets.js';
import { VIEW } from './scene.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function panelRect() {
  return { x: 140, y: 110, w: VIEW.w - 280, h: VIEW.h - 260 };
}

export function closeButtonRect() {
  const p = panelRect();
  return { x: p.x + p.w - 40, y: p.y + 10, w: 30, h: 30 };
}

export function shopTabRects() {
  const p = panelRect();
  return [
    { id: 'shop-seeds', label: 'Seeds', x: p.x + p.w - 306, y: p.y + 14, w: 80, h: 24 },
    { id: 'shop-tools', label: 'Shed', x: p.x + p.w - 220, y: p.y + 14, w: 80, h: 24 },
    { id: 'shop-market', label: 'Market', x: p.x + p.w - 134, y: p.y + 14, w: 80, h: 24 },
  ];
}

function drawShopTabs(ctx, state) {
  shopTabRects().forEach((r) => {
    ctx.fillStyle = state.overlay === r.id ? '#5E8C4A' : 'rgba(94,140,74,0.2)';
    roundRect(ctx, r.x, r.y, r.w, r.h, 6);
    ctx.fill();
    ctx.fillStyle = '#2b3b2f';
    ctx.font = '12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(r.label, r.x + r.w / 2, r.y + 16);
  });
}

export function drawPanelFrame(ctx, title) {
  const p = panelRect();
  ctx.save();
  ctx.fillStyle = 'rgba(14,27,34,0.72)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.fillStyle = '#F5E9D0';
  roundRect(ctx, p.x, p.y, p.w, p.h, 14);
  ctx.fill();
  ctx.strokeStyle = '#8A5A3B';
  ctx.lineWidth = 3;
  roundRect(ctx, p.x, p.y, p.w, p.h, 14);
  ctx.stroke();
  ctx.fillStyle = '#2b3b2f';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(title, p.x + 24, p.y + 40);
  const c = closeButtonRect();
  ctx.fillStyle = '#d94f3d';
  roundRect(ctx, c.x, c.y, c.w, c.h, 6);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.fillText('✕', c.x + c.w / 2, c.y + 21);
  ctx.restore();
  return p;
}

export function seedShopRects(state, season) {
  const p = panelRect();
  return CROPS_BY_SEASON[season].map((crop, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    return { crop, x: p.x + 30 + col * ((p.w - 60) / 3), y: p.y + 70 + row * 110, w: (p.w - 60) / 3 - 16, h: 96 };
  });
}

export function drawSeedShop(ctx, state, season) {
  const p = drawPanelFrame(ctx, `Seed Shop — ${season[0].toUpperCase()}${season.slice(1)}`);
  drawShopTabs(ctx, state);
  seedShopRects(state, season).forEach(({ crop, x, y, w, h }) => {
    ctx.fillStyle = 'rgba(94,140,74,0.12)';
    roundRect(ctx, x, y, w, h, 8);
    ctx.fill();
    drawCropSprite(ctx, x + 36, y + 56, 46, crop, crop.stages.length - 1, false);
    ctx.fillStyle = '#2b3b2f';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(crop.name, x + 70, y + 26);
    ctx.font = '12px Georgia, serif';
    ctx.fillText(`${crop.seedCost}g/seed · sells ${crop.sellPrice}g`, x + 70, y + 44);
    ctx.fillStyle = '#5E8C4A';
    ctx.fillText(`Owned: ${state.seeds[crop.id]}  [Buy 1]`, x + 70, y + 62);
  });
  ctx.fillStyle = '#5a4a3b';
  ctx.font = 'italic 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('Click a crop to buy one seed.', p.x + 24, p.y + p.h - 18);
}

export function marketRects(state) {
  const p = panelRect();
  const owned = Object.keys(state.harvest).filter((id) => state.harvest[id] > 0);
  return owned.map((id, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    return { cropId: id, x: p.x + 30 + col * ((p.w - 60) / 3), y: p.y + 70 + row * 96, w: (p.w - 60) / 3 - 16, h: 84 };
  });
}

export function drawMarket(ctx, state) {
  const p = drawPanelFrame(ctx, hasTool(state, 'market-cart') ? 'Market (Cart, +20%)' : 'Market');
  drawShopTabs(ctx, state);
  const rects = marketRects(state);
  if (rects.length === 0) {
    ctx.fillStyle = '#5a4a3b';
    ctx.font = 'italic 14px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('Nothing in the harvest basket to sell yet.', p.x + 30, p.y + 90);
    return;
  }
  rects.forEach(({ cropId, x, y, w, h }) => {
    const crop = CROPS_BY_ID[cropId];
    const bonus = hasTool(state, 'market-cart') ? 1.2 : 1;
    ctx.fillStyle = 'rgba(232,163,61,0.12)';
    roundRect(ctx, x, y, w, h, 8);
    ctx.fill();
    drawCropSprite(ctx, x + w / 2, y + 40, 44, crop, crop.stages.length - 1, false);
    ctx.fillStyle = '#2b3b2f';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(crop.name, x + w / 2, y + 60);
    ctx.fillStyle = '#E8A33D';
    ctx.font = '12px Georgia, serif';
    ctx.fillText(`Sell 1 for ${Math.round(crop.sellPrice * bonus)}g  (have ${state.harvest[cropId]})`, x + w / 2, y + 76);
  });
}

export function toolShopRects(state) {
  const p = panelRect();
  return TOOLS.map((tool, i) => {
    const col = i % 2, row = Math.floor(i / 2);
    return { tool, x: p.x + 30 + col * ((p.w - 60) / 2), y: p.y + 70 + row * 76, w: (p.w - 60) / 2 - 16, h: 64 };
  });
}

export function drawToolShop(ctx, state) {
  const p = drawPanelFrame(ctx, 'Garden Shed');
  drawShopTabs(ctx, state);
  toolShopRects(state).forEach(({ tool, x, y, w, h }) => {
    const owned = hasTool(state, tool.id);
    ctx.fillStyle = owned ? 'rgba(94,140,74,0.25)' : 'rgba(94,140,74,0.08)';
    roundRect(ctx, x, y, w, h, 8);
    ctx.fill();
    ctx.fillStyle = '#2b3b2f';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(tool.name, x + 12, y + 20);
    ctx.font = '11px Georgia, serif';
    ctx.fillStyle = '#5a4a3b';
    wrapText(ctx, tool.desc, x + 12, y + 36, w - 24, 13);
    ctx.textAlign = 'right';
    ctx.fillStyle = owned ? '#5E8C4A' : '#E8A33D';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.fillText(owned ? 'Owned' : `${tool.cost}g`, x + w - 12, y + 20);
  });
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '', yy = y;
  for (const word of words) {
    const test = line + word + ' ';
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, yy);
      line = word + ' ';
      yy += lineHeight;
    } else line = test;
  }
  ctx.fillText(line, x, yy);
}

export function fulfillButtonRect() {
  const p = panelRect();
  return { x: p.x + p.w - 190, y: p.y + p.h - 60, w: 150, h: 36 };
}

export function drawVisitorDialogue(ctx, state, portraitsImg, visitor) {
  const p = drawPanelFrame(ctx, `${visitor.name}, ${visitor.role}`);
  if (portraitsImg) {
    const r = portraitRect(portraitsImg, visitor.portrait);
    ctx.save();
    roundRect(ctx, p.x + 24, p.y + 56, 160, 160, 10);
    ctx.clip();
    ctx.drawImage(portraitsImg, r.sx, r.sy, r.sw, r.sh, p.x + 24, p.y + 56, 160, 160);
    ctx.restore();
  }
  const step = visitorStep(state, visitor.id);
  ctx.fillStyle = '#2b3b2f';
  ctx.font = '14px Georgia, serif';
  ctx.textAlign = 'left';
  const textX = p.x + 208;
  if (!step) {
    wrapText(ctx, visitor.intro, textX, p.y + 90, p.w - 240, 20);
    wrapText(ctx, 'Nothing more to ask for, for now — come back after the next harvest.', textX, p.y + 160, p.w - 240, 20);
    return;
  }
  wrapText(ctx, visitor.intro, textX, p.y + 90, p.w - 240, 20);
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('Asking for:', textX, p.y + 160);
  ctx.font = '13px Georgia, serif';
  step.needs.forEach((n, i) => {
    const have = state.harvest[n.crop] ?? 0;
    ctx.fillStyle = have >= n.qty ? '#5E8C4A' : '#d94f3d';
    ctx.fillText(`${n.crop.replace(/-/g, ' ')}  ${have}/${n.qty}`, textX + 10, p.y + 182 + i * 18);
  });
  ctx.fillStyle = '#E8A33D';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText(step.needs.length === 0 ? `Reward: a verdict` : `Reward: ${step.reward}g`, textX, p.y + p.h - 70);

  const canFulfill = canFulfillVisitor(state, visitor.id);
  const r = fulfillButtonRect();
  ctx.fillStyle = canFulfill ? '#5E8C4A' : 'rgba(94,140,74,0.35)';
  roundRect(ctx, r.x, r.y, r.w, r.h, 8);
  ctx.fill();
  ctx.fillStyle = '#F5E9D0';
  ctx.textAlign = 'center';
  ctx.fillText(step.needs.length === 0 ? 'Speak' : 'Fulfill Order', r.x + r.w / 2, r.y + 23);
}

export function drawAchievements(ctx, state) {
  const p = drawPanelFrame(ctx, `Journal — ${state.achievements.size}/${ACHIEVEMENTS.length}`);
  ACHIEVEMENTS.forEach((a, i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const x = p.x + 24 + col * (p.w / 2 - 20), y = p.y + 68 + row * 32;
    const earned = state.achievements.has(a.id);
    ctx.fillStyle = earned ? '#5E8C4A' : '#9b8f73';
    ctx.font = '13px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(`${earned ? '✓' : '○'} ${a.name}`, x, y);
  });
}

export function drawFestival(ctx, state, portraitsImg) {
  const p = drawPanelFrame(ctx, 'The Harvest Festival');
  if (portraitsImg) {
    const r = portraitRect(portraitsImg, 5);
    ctx.save();
    roundRect(ctx, p.x + 24, p.y + 56, 160, 160, 10);
    ctx.clip();
    ctx.drawImage(portraitsImg, r.sx, r.sy, r.sw, r.sh, p.x + 24, p.y + 56, 160, 160);
    ctx.restore();
  }
  const textX = p.x + 208;
  ctx.fillStyle = '#2b3b2f';
  ctx.font = '14px Georgia, serif';
  ctx.textAlign = 'left';
  wrapText(ctx, 'Warden Thistlewood walks every terrace by lantern light, counting beds, tasting what\'s ripe, reading the season in the soil.', textX, p.y + 90, p.w - 240, 20);
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillStyle = '#E8A33D';
  ctx.fillText(`${state.stats.harvestedTotal} crops harvested this year · ${state.achievements.size} marks in the journal`, textX, p.y + 170);
  ctx.font = 'italic 14px Georgia, serif';
  ctx.fillStyle = '#5a4a3b';
  wrapText(ctx, '"Mistfall Terraces, restored." The Bloomwarden\'s verdict is in — and the garden goes on, season after season, for as long as you tend it.', textX, p.y + 200, p.w - 240, 20);
  const r = fulfillButtonRect();
  ctx.fillStyle = '#5E8C4A';
  roundRect(ctx, r.x - 20, r.y, r.w + 20, r.h, 8);
  ctx.fill();
  ctx.fillStyle = '#F5E9D0';
  ctx.textAlign = 'center';
  ctx.fillText('Continue, Endless', r.x - 20 + (r.w + 20) / 2, r.y + 23);
}
