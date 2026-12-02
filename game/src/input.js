// All mouse and keyboard handling in one place: it reads hit-rects from the render modules (so
// the clickable area always matches what is drawn) and calls into economy.js / beds.js / state.js
// to change the game state. Nothing here draws a pixel.

import { bedRects } from './render/scene.js';
import { toolbarRects, seedSlots } from './render/hud.js';
import { seedShopRects, toolShopRects, marketRects, closeButtonRect, fulfillButtonRect, shopTabRects, rectForOverlay } from './render/dialogue.js';
import { tillBed, waterBed, plantSeed, BEDS_PER_TERRACE } from './beds.js';
import { harvestBed, buySeed, buyTool, sellCrop, fulfillVisitor } from './economy.js';
import { advanceDay, visitorOnDay, hasTool } from './state.js';
import { VISITORS } from './data/visitors.js';
import { playTone } from './audio.js';

export function setupInput(canvas, game) {
  const toCanvasPoint = (clientX, clientY) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * game.view.w,
      y: ((clientY - rect.top) / rect.height) * game.view.h,
    };
  };

  canvas.addEventListener('pointermove', (e) => {
    const p = toCanvasPoint(e.clientX, e.clientY);
    game.pointer.x = p.x;
    game.pointer.y = p.y;
  });

  canvas.addEventListener('pointerdown', (e) => {
    const p = toCanvasPoint(e.clientX, e.clientY);
    handleClick(game, p.x, p.y);
  });

  window.addEventListener('keydown', (e) => {
    handleKey(game, e.key);
  });
}

function inRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

function toast(state, text) {
  state.toast = { text, life: 2.4 };
}

function waterPower(state) {
  if (hasTool(state, 'grandmothers-can')) return { power: 100, spread: 'terrace' };
  if (hasTool(state, 'brass-can')) return { power: 100, spread: 'pair' };
  return { power: 55, spread: 'single' };
}

function applyWater(state, terraceIndex, bedIndex) {
  const { power, spread } = waterPower(state);
  const terrace = state.terraces[terraceIndex];
  let targets = [bedIndex];
  if (spread === 'pair') targets = [bedIndex, Math.min(BEDS_PER_TERRACE - 1, bedIndex + 1 === BEDS_PER_TERRACE ? bedIndex - 1 : bedIndex + 1)];
  if (spread === 'terrace') targets = terrace.beds.map((_, i) => i);
  let watered = false;
  targets.forEach((bi) => {
    if (waterBed(terrace.beds[bi], power)) { watered = true; state.stats.timesWatered += 1; }
  });
  return watered;
}

function handleClick(game, x, y) {
  const { state } = game;

  if (state.screen === 'title') {
    state.screen = 'play';
    playTone('start');
    return;
  }

  if (state.overlay) {
    const close = closeButtonRect(rectForOverlay(state.overlay));
    if (inRect(x, y, close)) {
      if (state.overlay === 'festival') {
        state.festivalSeen = true;
      }
      state.overlay = null;
      state.dialogueVisitor = null;
      return;
    }
    if (state.overlay === 'shop-seeds' || state.overlay === 'shop-tools' || state.overlay === 'shop-market') {
      for (const tab of shopTabRects()) {
        if (inRect(x, y, tab)) { state.overlay = tab.id; return; }
      }
    }
    if (state.overlay === 'shop-market') {
      for (const slot of marketRects(state)) {
        if (inRect(x, y, slot)) {
          const r = sellCrop(state, slot.cropId, 1);
          if (r.ok) { toast(state, `Sold 1 for ${r.earned}g.`); playTone('coin'); }
          return;
        }
      }
    }
    if (state.overlay === 'shop-seeds') {
      const season = ['spring', 'summer', 'autumn'][Math.floor((state.totalDayIndex % 84) / 28)];
      for (const slot of seedShopRects(state, season)) {
        if (inRect(x, y, slot)) {
          const r = buySeed(state, slot.crop.id, 1);
          toast(state, r.ok ? `Bought 1 ${slot.crop.name} seed.` : r.reason);
          if (r.ok) playTone('coin');
          return;
        }
      }
    }
    if (state.overlay === 'shop-tools') {
      for (const slot of toolShopRects(state)) {
        if (inRect(x, y, slot)) {
          const r = buyTool(state, slot.tool.id);
          toast(state, r.ok ? `Bought the ${slot.tool.name}.` : r.reason);
          if (r.ok) playTone('coin');
          return;
        }
      }
    }
    if (state.overlay === 'visitor' && state.dialogueVisitor) {
      const fr = fulfillButtonRect(rectForOverlay(state.overlay));
      if (inRect(x, y, fr)) {
        const r = fulfillVisitor(state, state.dialogueVisitor);
        if (r.ok) {
          toast(state, r.line);
          playTone('order');
          if (r.festival) { state.overlay = 'festival'; return; }
        } else {
          toast(state, r.reason);
        }
      }
    }
    return;
  }

  // Toolbar
  for (const r of toolbarRects()) {
    if (inRect(x, y, r)) {
      if (r.id === 'shop') state.overlay = 'shop-seeds';
      else if (r.id === 'achievements') state.overlay = 'achievements';
      else if (r.id === 'end-day') endDay(state);
      else state.selection = { mode: r.id, seedId: state.selection.seedId };
      return;
    }
  }

  // Seed slots (bottom bar)
  for (const slot of seedSlots(state)) {
    const r = { x: slot.x, y: slot.y, w: 40, h: 46 };
    if (inRect(x, y, r)) {
      state.selection = { mode: 'seed', seedId: slot.crop.id };
      toast(state, `Selected ${slot.crop.name} seed.`);
      return;
    }
  }

  // Visitor hotspot
  const visitor = visitorOnDay(state.totalDayIndex);
  if (visitor && inRect(x, y, visitorHotspotRect())) {
    state.overlay = 'visitor';
    state.dialogueVisitor = visitor.id;
    return;
  }

  // Beds
  for (const r of bedRects(state)) {
    if (!r.unlocked || !inRect(x, y, r)) continue;
    const bed = state.terraces[r.terrace].beds[r.bed];
    if (state.selection.mode === 'hoe') {
      if (tillBed(bed)) { toast(state, 'Tilled.'); playTone('till'); }
    } else if (state.selection.mode === 'can') {
      if (applyWater(state, r.terrace, r.bed)) { toast(state, 'Watered.'); playTone('water'); }
    } else if (state.selection.mode === 'harvest') {
      const result = harvestBed(state, r.terrace, r.bed);
      if (result.ok) { toast(state, 'Harvested!'); playTone('harvest'); }
      else toast(state, result.reason);
    } else if (state.selection.mode === 'seed' && state.selection.seedId) {
      if (!bed.tilled) { toast(state, 'Till this bed first.'); }
      else if (state.seeds[state.selection.seedId] <= 0) { toast(state, 'Out of that seed.'); }
      else {
        if (plantSeed(bed, state.selection.seedId, state.totalDayIndex)) {
          state.seeds[state.selection.seedId] -= 1;
          toast(state, 'Planted.');
          playTone('plant');
        }
      }
    }
    return;
  }
}

function visitorHotspotRect() {
  return { x: 20, y: 500, w: 64, h: 64 };
}
export { visitorHotspotRect };

function endDay(state) {
  const events = advanceDay(state);
  toast(state, events.length ? (events[0].tag === 'frost-bite' ? 'Frost touched a bed overnight.' : 'Something wilted overnight.') : 'A new day dawns over the terraces.');
  playTone('day');
}

function handleKey(game, key) {
  const { state } = game;
  if (state.screen === 'title') { state.screen = 'play'; return; }
  if (key === 'Escape') { state.overlay = null; state.dialogueVisitor = null; return; }
  if (key.toLowerCase() === 'e') { endDay(state); return; }
  const map = { '1': 'hoe', '2': 'can', '3': 'harvest', '4': 'shop', '5': 'achievements' };
  if (map[key]) {
    if (map[key] === 'shop') state.overlay = 'shop-seeds';
    else if (map[key] === 'achievements') state.overlay = 'achievements';
    else state.selection = { mode: map[key], seedId: state.selection.seedId };
  }
}
