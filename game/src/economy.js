// Buying seeds and tools, selling the harvest, and settling a visitor's order: every gold-moving
// action in the game passes through one of these functions, so state.js stays a plain data shape.

import { CROPS_BY_ID } from './data/crops.js';
import { TOOLS_BY_ID } from './data/tools.js';
import { VISITORS_BY_ID } from './data/visitors.js';
import { clearBed, stageFor, bedGrownDays } from './beds.js';
import { hasTool, seedTotal, harvestTotal } from './state.js';

export function buySeed(state, cropId, qty = 1) {
  const crop = CROPS_BY_ID[cropId];
  const cost = crop.seedCost * qty;
  if (state.gold < cost) return { ok: false, reason: 'Not enough gold.' };
  if (seedTotal(state) + qty > state.seedCapacity) return { ok: false, reason: 'Seed pouch is full.' };
  state.gold -= cost;
  state.seeds[cropId] += qty;
  return { ok: true };
}

export function buyTool(state, toolId) {
  const tool = TOOLS_BY_ID[toolId];
  if (!tool) return { ok: false, reason: 'No such tool.' };
  if (hasTool(state, toolId)) return { ok: false, reason: 'Already owned.' };
  if (tool.requires && !hasTool(state, tool.requires)) return { ok: false, reason: 'Requires an earlier upgrade.' };
  if (state.gold < tool.cost) return { ok: false, reason: 'Not enough gold.' };
  state.gold -= tool.cost;
  state.ownedTools.add(toolId);
  if (toolId === 'lower-terrace-deed') state.terraces[1].unlocked = true;
  if (toolId === 'upper-terrace-deed') state.terraces[2].unlocked = true;
  if (toolId === 'seed-pouch') state.seedCapacity += 12;
  if (toolId === 'harvest-basket') state.harvestCapacity += 12;
  return { ok: true };
}

export function sellCrop(state, cropId, qty) {
  if (state.harvest[cropId] < qty) return { ok: false, reason: 'Not enough in the harvest basket.' };
  const crop = CROPS_BY_ID[cropId];
  const bonus = hasTool(state, 'market-cart') ? 1.2 : 1;
  const total = Math.round(crop.sellPrice * qty * bonus);
  state.harvest[cropId] -= qty;
  state.gold += total;
  return { ok: true, earned: total };
}

export function harvestBed(state, terraceIndex, bedIndex) {
  const bed = state.terraces[terraceIndex].beds[bedIndex];
  if (!bed.cropId || !bed.ready) return { ok: false, reason: 'Nothing ready here yet.' };
  if (harvestTotal(state) >= state.harvestCapacity) return { ok: false, reason: 'Harvest basket is full.' };
  const cropId = bed.cropId;
  state.harvest[cropId] += 1;
  state.stats.harvestedTotal += 1;
  state.stats.harvestedKinds.add(cropId);
  clearBed(bed);
  bed.tilled = true;
  return { ok: true, cropId };
}

export function visitorStep(state, visitorId) {
  const visitor = VISITORS_BY_ID[visitorId];
  const index = state.visitorProgress[visitorId];
  return index < visitor.chain.length ? visitor.chain[index] : null;
}

export function canFulfillVisitor(state, visitorId) {
  const step = visitorStep(state, visitorId);
  if (!step) return false;
  return step.needs.every((n) => state.harvest[n.crop] >= n.qty);
}

export function fulfillVisitor(state, visitorId) {
  const step = visitorStep(state, visitorId);
  if (!step) return { ok: false, reason: 'Nothing more to ask for, for now.' };
  if (!canFulfillVisitor(state, visitorId)) return { ok: false, reason: "You don't have enough yet." };
  step.needs.forEach((n) => { state.harvest[n.crop] -= n.qty; });
  state.gold += step.reward;
  state.visitorProgress[visitorId] += 1;
  if (step.achievement) state.achievements.add(step.achievement);
  return { ok: true, line: step.line, reward: step.reward, festival: !!step.festival };
}
