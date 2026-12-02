// The calendar and the seed/harvest inventory stay on screen at all times, per the garden's one
// rule of interface: you should never have to open a menu to know what day it is or what's in
// your basket. The toolbar along the bottom is the only other thing always on screen.

import { CROPS, CROPS_BY_SEASON, CROPS_BY_ID } from '../data/crops.js';
import { SEASON_LABEL, DAYS_PER_SEASON, seedTotal, harvestTotal } from '../state.js';
import { WEATHER } from '../weather.js';
import { drawCropSprite } from './sprites.js';
import { VIEW } from './scene.js';

const WEATHER_ICON = { clear: '☀', fog: '◌', drought: '♨', frost: '❄', fireflies: '✦' };

export function drawTopBar(ctx, state, calendar) {
  ctx.save();
  ctx.fillStyle = 'rgba(30,38,34,0.82)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.sceneTop);
  ctx.fillStyle = '#F5E9D0';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('MISTFALL TERRACES', 18, 35);

  ctx.textAlign = 'center';
  ctx.font = '18px Georgia, serif';
  const seasonLabel = SEASON_LABEL[calendar.season];
  ctx.fillText(
    `${seasonLabel} · Day ${calendar.dayInSeason}/${DAYS_PER_SEASON} · Year ${calendar.yearIndex + 1}`,
    VIEW.w / 2 - 90, 35,
  );
  const w = WEATHER[state.weatherToday];
  ctx.textAlign = 'left';
  ctx.fillStyle = '#7FA6B8';
  ctx.fillText(`${WEATHER_ICON[w.id] ?? '☀'} ${w.name}`, VIEW.w / 2 + 130, 35);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#E8A33D';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText(`${state.gold}g`, VIEW.w - 20, 35);
  ctx.restore();
}

const SLOT_W = 44;

export function seedSlots(state) {
  const crops = CROPS_BY_SEASON[seasonForIndex(state)] ?? CROPS;
  return crops.map((c, i) => ({ crop: c, x: 16 + i * SLOT_W, y: VIEW.sceneBottom + 14 }));
}

function seasonForIndex(state) {
  return ['spring', 'summer', 'autumn'][Math.floor((state.totalDayIndex % 84) / 28)];
}

export function drawBottomBar(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(30,38,34,0.88)';
  ctx.fillRect(0, VIEW.sceneBottom, VIEW.w, VIEW.h - VIEW.sceneBottom);

  ctx.fillStyle = '#F5E9D0';
  ctx.font = '12px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('SEEDS', 16, VIEW.sceneBottom + 12);
  seedSlots(state).forEach(({ crop, x, y }) => {
    drawCropSprite(ctx, x + 14, y + 26, 34, crop, crop.stages.length - 1, false);
    ctx.fillStyle = '#F5E9D0';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(state.seeds[crop.id]), x + 14, y + 40);
  });

  const harvestX = 16 + 6 * SLOT_W + 30;
  const harvestRight = toolbarRects()[0].x - 24;
  const total = harvestTotal(state);
  ctx.textAlign = 'left';
  ctx.fillStyle = total > state.harvestCapacity ? '#d94f3d' : '#F5E9D0';
  ctx.font = '12px Georgia, serif';
  const kinds = CROPS.filter((c) => state.harvest[c.id] > 0);
  ctx.fillText(`HARVEST BASKET  ${total}/${state.harvestCapacity}  (${kinds.length} kind${kinds.length === 1 ? '' : 's'})`, harvestX, VIEW.sceneBottom + 12);

  const iconW = 34;
  const maxIcons = Math.max(0, Math.floor((harvestRight - harvestX) / iconW) - 1);
  const shown = kinds.slice(0, maxIcons);
  shown.forEach((crop, i) => {
    const x = harvestX + i * iconW, y = VIEW.sceneBottom + 20;
    drawCropSprite(ctx, x + 11, y + 18, 26, crop, crop.stages.length - 1, false);
    ctx.fillStyle = '#F5E9D0';
    ctx.font = 'bold 10px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(state.harvest[crop.id]), x + 11, y + 30);
  });
  if (kinds.length > shown.length) {
    const x = harvestX + shown.length * iconW;
    ctx.fillStyle = '#7FA6B8';
    ctx.font = 'italic 12px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(`+${kinds.length - shown.length} more`, x, VIEW.sceneBottom + 36);
  }
  ctx.restore();
}

export const TOOLBAR_BUTTONS = [
  { id: 'hoe', label: 'Hoe', key: '1' },
  { id: 'can', label: 'Water', key: '2' },
  { id: 'harvest', label: 'Harvest', key: '3' },
  { id: 'shop', label: 'Shop', key: '4' },
  { id: 'achievements', label: 'Journal', key: '5' },
  { id: 'end-day', label: 'End Day', key: 'E' },
];

export function toolbarRects() {
  const w = 120, gap = 8, y = VIEW.h - 34, total = TOOLBAR_BUTTONS.length * (w + gap) - gap;
  const startX = VIEW.w - total - 20;
  return TOOLBAR_BUTTONS.map((btn, i) => ({ ...btn, x: startX + i * (w + gap), y: y - 24, w, h: 32 }));
}

export function drawToolbar(ctx, state) {
  toolbarRects().forEach((r) => {
    const active = state.selection.mode === r.id;
    ctx.fillStyle = active ? '#5E8C4A' : 'rgba(245,233,208,0.14)';
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(r.x, r.y, r.w, r.h, 6) : ctx.rect(r.x, r.y, r.w, r.h);
    ctx.fill();
    ctx.fillStyle = '#F5E9D0';
    ctx.font = '13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${r.label} [${r.key}]`, r.x + r.w / 2, r.y + r.h / 2 + 5);
  });
}

export function drawToast(ctx, toast) {
  if (!toast) return;
  ctx.save();
  ctx.globalAlpha = Math.min(1, toast.life / 0.4);
  ctx.fillStyle = 'rgba(30,38,34,0.9)';
  const w = Math.min(560, 40 + toast.text.length * 8);
  ctx.beginPath();
  const x = VIEW.w / 2 - w / 2, y = VIEW.sceneTop + 14;
  ctx.roundRect ? ctx.roundRect(x, y, w, 36, 8) : ctx.rect(x, y, w, 36);
  ctx.fill();
  ctx.fillStyle = '#F5E9D0';
  ctx.font = '15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(toast.text, VIEW.w / 2, y + 23);
  ctx.restore();
}
