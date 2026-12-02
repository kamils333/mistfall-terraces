// A terrace is a row of beds carved into the mountainside; a bed holds at most one crop at a
// time and tracks its own moisture. All the growth and watering math for a single bed lives here,
// independent of rendering or input, so it can be unit-reasoned about and reused by the finale.

import { CROPS_BY_ID } from './data/crops.js';
import { dryRateFor } from './weather.js';

export const BEDS_PER_TERRACE = 3;

export function createBed() {
  return {
    tilled: false,
    cropId: null,
    plantedOn: 0,
    moisture: 0,
    wilted: false,
    dryStreak: 0,
    cloche: false,
    ready: false,
  };
}

export function createTerrace(unlocked) {
  return { unlocked, beds: Array.from({ length: BEDS_PER_TERRACE }, createBed) };
}

export function tillBed(bed) {
  if (bed.cropId) return false;
  bed.tilled = true;
  return true;
}

export function plantSeed(bed, cropId, totalDayIndex) {
  if (!bed.tilled || bed.cropId) return false;
  bed.cropId = cropId;
  bed.plantedOn = totalDayIndex;
  bed.moisture = 55;
  bed.wilted = false;
  bed.dryStreak = 0;
  bed.ready = false;
  return true;
}

export function waterBed(bed, power) {
  if (!bed.cropId || bed.ready) return false;
  bed.moisture = Math.min(100, bed.moisture + power);
  bed.wilted = false;
  bed.dryStreak = 0;
  return true;
}

export function clearBed(bed) {
  bed.cropId = null;
  bed.ready = false;
  bed.wilted = false;
  bed.moisture = 0;
}

/** A crop's growth stage (0 seed, 1 sprout, 2 young, 3 ready) from the days it has actually grown. */
export function stageFor(crop, grownDays) {
  const stages = crop.stages;
  for (let i = stages.length - 1; i >= 0; i--) {
    if (grownDays >= stages[i]) return i;
  }
  return 0;
}

/**
 * Advance one bed by one day: moisture decays (slower with irrigation), a long dry streak wilts
 * the plant (halved by a scarecrow), a frost without a cloche sets growth back, and compost
 * shaves a day off the remaining growth. Returns a short event tag for the day summary, or null.
 */
export function advanceBedDay(bed, totalDayIndex, opts) {
  if (!bed.cropId) return null;
  const crop = CROPS_BY_ID[bed.cropId];
  const { weatherId, irrigation, compost, scarecrow } = opts;

  let dry = dryRateFor(weatherId);
  if (irrigation) dry *= 0.58;
  bed.moisture = Math.max(0, bed.moisture - dry);

  if (bed.moisture <= 0) {
    bed.dryStreak += 1;
  } else {
    bed.dryStreak = 0;
  }
  const wiltChance = scarecrow ? 0.5 : 1;
  bed.wilted = bed.dryStreak >= 2 && (bed.dryStreak - 1) * wiltChance >= 1;

  if (weatherId === 'frost' && !bed.cloche) {
    const grown = totalDayIndex - bed.plantedOn;
    bed.plantedOn = Math.min(bed.plantedOn + 1, totalDayIndex - Math.max(0, grown - 2));
    return 'frost-bite';
  }

  if (!bed.wilted) {
    let grown = totalDayIndex - bed.plantedOn;
    if (compost) grown += 1;
    const stage = stageFor(crop, grown);
    if (stage >= crop.stages.length - 1) bed.ready = true;
  }
  return bed.wilted ? 'wilted' : null;
}

export function bedGrownDays(bed, totalDayIndex, compost) {
  const grown = totalDayIndex - bed.plantedOn;
  return compost ? grown + 1 : grown;
}
