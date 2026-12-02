// Boots the canvas, loads the three watercolor plates, creates a new game and runs the frame
// loop: draw the title screen, or the garden with its HUD, overlay panel and ambient particles.
// Every other module is pure (state in, state out, or state in, pixels out); this file is the
// only one that touches requestAnimationFrame, resize or the DOM.

import { newGame, calendarOf, visitorOnDay } from './state.js';
import { loadAssets } from './assets.js';
import { setupInput, visitorHotspotRect } from './input.js';
import { VIEW, drawSky, drawBackdrop, drawHillside, drawGardenDecor, drawTerraces } from './render/scene.js';
import { drawTopBar, drawBottomBar, drawToolbar, drawToast } from './render/hud.js';
import { drawSeedShop, drawToolShop, drawMarket, drawVisitorDialogue, drawAchievements, drawFestival } from './render/dialogue.js';
import { drawFog, drawPollen, drawFireflies } from './render/particles.js';
import { drawWateringCan } from './render/sprites.js';
import { VISITORS_BY_ID } from './data/visitors.js';
import { portraitRect } from './assets.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const game = {
  state: newGame(),
  view: VIEW,
  pointer: { x: 0, y: 0 },
  assets: { title: null, backdrop: null, portraits: null },
  clock: 0,
};

function resize() {
  const ratio = VIEW.w / VIEW.h;
  const windowRatio = window.innerWidth / window.innerHeight;
  let cssW, cssH;
  if (windowRatio > ratio) { cssH = window.innerHeight; cssW = cssH * ratio; }
  else { cssW = window.innerWidth; cssH = cssW / ratio; }
  canvas.style.width = `${cssW}px`;
  canvas.style.height = `${cssH}px`;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = VIEW.w * dpr;
  canvas.height = VIEW.h * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', resize);
resize();

setupInput(canvas, game);

function drawTitle() {
  const img = game.assets.title;
  if (img) {
    const scale = Math.max(VIEW.w / img.width, VIEW.h / img.height);
    const w = img.width * scale, h = img.height * scale;
    ctx.drawImage(img, (VIEW.w - w) / 2, (VIEW.h - h) / 2, w, h);
  } else {
    ctx.fillStyle = '#7FA6B8';
    ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  }
  ctx.save();
  ctx.fillStyle = 'rgba(14,27,34,0.35)';
  ctx.fillRect(0, VIEW.h - 220, VIEW.w, 220);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#F5E9D0';
  ctx.font = 'bold 56px Georgia, serif';
  ctx.fillText('MISTFALL TERRACES', VIEW.w / 2, VIEW.h - 140);
  ctx.font = 'italic 20px Georgia, serif';
  ctx.fillText("A grandmother's garden, three seasons to restore it", VIEW.w / 2, VIEW.h - 100);
  ctx.font = '18px Georgia, serif';
  const pulse = 0.6 + 0.4 * Math.sin(game.clock * 3);
  ctx.globalAlpha = pulse;
  ctx.fillText('Click, tap, or press any key to begin', VIEW.w / 2, VIEW.h - 56);
  ctx.globalAlpha = 1;
  ctx.restore();
}

function drawVisitorHotspot() {
  const visitor = visitorOnDay(game.state.totalDayIndex);
  if (!visitor) return;
  const r = visitorHotspotRect();
  ctx.save();
  ctx.fillStyle = 'rgba(232,163,61,0.9)';
  ctx.beginPath();
  ctx.ellipse(r.x + r.w / 2, r.y + r.h / 2, r.w / 2, r.h / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  const img = game.assets.portraits;
  if (img) {
    const pr = portraitRect(img, visitor.portrait);
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(r.x + r.w / 2, r.y + r.h / 2, r.w / 2 - 4, r.h / 2 - 4, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(img, pr.sx, pr.sy, pr.sw, pr.sh, r.x, r.y, r.w, r.h);
    ctx.restore();
  }
  ctx.font = '12px Georgia, serif';
  ctx.fillStyle = '#F5E9D0';
  ctx.textAlign = 'center';
  ctx.fillText(visitor.name, r.x + r.w / 2, r.y + r.h + 16);
  ctx.restore();
}

function drawWateringCursor() {
  if (game.state.selection.mode !== 'can' || game.state.overlay) return;
  drawWateringCan(ctx, game.pointer.x + 26, game.pointer.y - 18, 2.1, -0.35);
}

function drawPlay() {
  const calendar = calendarOf(game.state.totalDayIndex);
  const isEvening = (game.clock % 20) > 14;
  drawSky(ctx, game.state.weatherToday, isEvening);
  drawBackdrop(ctx, game.assets.backdrop, game.clock);
  drawHillside(ctx);
  drawGardenDecor(ctx);
  if (game.state.weatherToday === 'fireflies') drawFireflies(ctx, game.clock);
  else if (calendar.season !== 'autumn' || game.state.weatherToday === 'clear') drawPollen(ctx, game.clock, calendar.season === 'summer' ? 10 : 16);
  drawTerraces(ctx, game.state, null);
  drawFog(ctx, game.clock, game.state.weatherToday === 'fog' ? 1 : 0.15);
  drawVisitorHotspot();
  drawTopBar(ctx, game.state, calendar);
  drawBottomBar(ctx, game.state);
  drawToolbar(ctx, game.state);
  drawWateringCursor();

  if (game.state.overlay === 'shop-seeds') drawSeedShop(ctx, game.state, calendar.season);
  else if (game.state.overlay === 'shop-tools') drawToolShop(ctx, game.state);
  else if (game.state.overlay === 'shop-market') drawMarket(ctx, game.state);
  else if (game.state.overlay === 'achievements') drawAchievements(ctx, game.state);
  else if (game.state.overlay === 'visitor' && game.state.dialogueVisitor) drawVisitorDialogue(ctx, game.state, game.assets.portraits, VISITORS_BY_ID[game.state.dialogueVisitor]);
  else if (game.state.overlay === 'festival') drawFestival(ctx, game.state, game.assets.portraits);

  drawToast(ctx, game.state.toast);
  if (game.state.toast) {
    game.state.toast.life -= 1 / 60;
    if (game.state.toast.life <= 0) game.state.toast = null;
  }
  status.textContent = `${calendar.season} day ${calendar.dayInSeason}, ${game.state.weatherToday} weather, ${game.state.gold} gold.`;
}

function frame() {
  game.clock += 1 / 60;
  ctx.clearRect(0, 0, VIEW.w, VIEW.h);
  if (game.state.screen === 'title') drawTitle();
  else drawPlay();
  requestAnimationFrame(frame);
}

loadAssets().then((assets) => {
  game.assets = assets;
  requestAnimationFrame(frame);
});

// A small, harmless inspection hook used only by this project's own screenshot tooling to drive
// the real game loop into a chosen state before capturing a frame; it changes nothing a player
// does not already reach through the mouse and keyboard above.
window.__mistfallDebug = { game };

