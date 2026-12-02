// The whole of a playthrough lives in one plain object, created by newGame() and mutated in
// place by economy.js and input.js. advanceDay() is the heart of the simulation: it rolls the
// day's weather, grows every planted bed, and checks every achievement.

import { CROPS, CROPS_BY_ID, CROPS_BY_SEASON } from './data/crops.js';
import { TOOLS_BY_ID } from './data/tools.js';
import { VISITORS } from './data/visitors.js';
import { ACHIEVEMENTS } from './data/achievements.js';
import { createTerrace, advanceBedDay, BEDS_PER_TERRACE } from './beds.js';
import { createRng } from './rng.js';
import { rollWeather } from './weather.js';

export const SEASONS = ['spring', 'summer', 'autumn'];
export const SEASON_LABEL = { spring: 'Spring', summer: 'Summer', autumn: 'Autumn' };
export const DAYS_PER_SEASON = 28;
export const WORLD_SEED = 1337;

export function calendarOf(totalDayIndex) {
  const yearIndex = Math.floor(totalDayIndex / (DAYS_PER_SEASON * SEASONS.length));
  const dayOfYear = totalDayIndex % (DAYS_PER_SEASON * SEASONS.length);
  const seasonIndex = Math.floor(dayOfYear / DAYS_PER_SEASON);
  const dayInSeason = (dayOfYear % DAYS_PER_SEASON) + 1;
  return { yearIndex, season: SEASONS[seasonIndex], seasonIndex, dayInSeason };
}

export function weatherOnDay(totalDayIndex) {
  const { season, dayInSeason, yearIndex } = calendarOf(totalDayIndex);
  const dayRng = createRng((WORLD_SEED + totalDayIndex * 7919) >>> 0);
  return rollWeather(dayRng, season, dayInSeason, yearIndex);
}

export function isFinaleDay(totalDayIndex) {
  return totalDayIndex === DAYS_PER_SEASON * 3 - 1;
}

/** Which visitor, if any, is at the gate on a given day: the Warden on the finale day, else a
 *  fixed four-day rotation through everyone from day 4 on. */
export function visitorOnDay(totalDayIndex) {
  if (isFinaleDay(totalDayIndex)) return VISITORS[VISITORS.length - 1];
  if (totalDayIndex < 3) return null;
  const slot = Math.floor((totalDayIndex - 3) / 4) % VISITORS.length;
  return VISITORS[slot];
}

export function newGame() {
  const state = {
    totalDayIndex: 0,
    gold: 20,
    seedCapacity: 20,
    harvestCapacity: 20,
    seeds: Object.fromEntries(CROPS.map((c) => [c.id, 2])),
    harvest: Object.fromEntries(CROPS.map((c) => [c.id, 0])),
    terraces: [createTerrace(true), createTerrace(false), createTerrace(false)],
    ownedTools: new Set(),
    clocheBed: null,
    achievements: new Set(),
    stats: { harvestedTotal: 0, timesWatered: 0, harvestedKinds: new Set() },
    visitorProgress: Object.fromEntries(VISITORS.map((v) => [v.id, 0])),
    weatherToday: weatherOnDay(0),
    screen: 'title',
    selection: { mode: 'hoe', seedId: null },
    dialogueVisitor: null,
    toast: null,
    festivalSeen: false,
    log: [],
  };
  return state;
}

export function seedTotal(state) {
  return Object.values(state.seeds).reduce((a, b) => a + b, 0);
}
export function harvestTotal(state) {
  return Object.values(state.harvest).reduce((a, b) => a + b, 0);
}

export function hasTool(state, id) {
  return state.ownedTools.has(id);
}

function dryModifiers(state) {
  return {
    weatherId: state.weatherToday,
    irrigation: hasTool(state, 'irrigation-channel'),
    compost: hasTool(state, 'compost-bin'),
    scarecrow: hasTool(state, 'scarecrow'),
  };
}

export function advanceDay(state) {
  const events = [];
  const opts = dryModifiers(state);
  state.terraces.forEach((terrace, ti) => {
    if (!terrace.unlocked) return;
    terrace.beds.forEach((bed, bi) => {
      const isCloche = state.clocheBed && state.clocheBed.terrace === ti && state.clocheBed.bed === bi;
      const tag = advanceBedDay(bed, state.totalDayIndex + 1, { ...opts, });
      if (isCloche) bed.cloche = true;
      else bed.cloche = false;
      if (tag) events.push({ tag, terrace: ti, bed: bi });
    });
  });
  state.totalDayIndex += 1;
  state.weatherToday = weatherOnDay(state.totalDayIndex);
  checkAchievements(state);
  return events;
}

export function checkAchievements(state) {
  const earned = [];
  const grant = (id) => {
    if (!state.achievements.has(id)) {
      state.achievements.add(id);
      earned.push(id);
    }
  };
  if (state.terraces.some((t) => t.beds.some((b) => b.tilled))) grant('first-till');
  if (state.terraces.some((t) => t.beds.some((b) => b.cropId))) grant('first-seed');
  if (state.stats.harvestedTotal >= 1) grant('first-harvest');
  if (state.stats.harvestedTotal >= 100) grant('green-thumb');
  if (state.stats.timesWatered >= 100) grant('well-watered');
  if (state.gold >= 500) grant('gold-hoard');
  if (state.terraces[1].unlocked) grant('terrace-builder');
  if (state.terraces[2].unlocked) grant('high-terraces');
  if (hasTool(state, 'irrigation-channel')) grant('irrigator');
  if (hasTool(state, 'compost-bin')) grant('composter');
  const kinds = state.stats.harvestedKinds;
  if (CROPS_BY_SEASON.spring.every((c) => kinds.has(c.id))) grant('spring-collection');
  if (CROPS_BY_SEASON.summer.every((c) => kinds.has(c.id))) grant('summer-collection');
  if (CROPS_BY_SEASON.autumn.every((c) => kinds.has(c.id))) grant('autumn-collection');
  if (CROPS.every((c) => kinds.has(c.id))) grant('full-harvest');
  return earned;
}
