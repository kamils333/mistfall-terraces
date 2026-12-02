// Weather is rolled once per day from the seeded RNG, biased by season: fog favours spring and
// autumn mornings, drought favours summer, frost only ever strikes the last week of autumn (or an
// endless-mode winter pulse), and firefly nights only ever fall on clear summer or autumn evenings.

import { weightedPick } from './rng.js';

export const WEATHER = {
  clear: { id: 'clear', name: 'Clear', desc: 'A clean, open sky over the whole valley.' },
  fog: { id: 'fog', name: 'Mountain Fog', desc: 'The terraces vanish step by step into white.' },
  drought: { id: 'drought', name: 'Drought', desc: 'The stone beds bake dry by midday.' },
  frost: { id: 'frost', name: 'First Frost', desc: 'A hard, silver frost rimes every leaf before dawn.' },
  fireflies: { id: 'fireflies', name: 'Firefly Night', desc: 'The lower terrace fills with drifting green lights.' },
};

export function rollWeather(rng, season, dayInSeason, yearIndex) {
  const lateAutumn = season === 'autumn' && dayInSeason >= 22;
  const canFrost = lateAutumn || yearIndex > 0;
  const canFireflies = season === 'summer' || season === 'autumn';

  const entries = [{ value: 'clear', weight: 55 }];
  if (season === 'spring' || season === 'autumn') entries.push({ value: 'fog', weight: 22 });
  else entries.push({ value: 'fog', weight: 8 });
  if (season === 'summer') entries.push({ value: 'drought', weight: 22 });
  else entries.push({ value: 'drought', weight: 6 });
  if (canFrost) entries.push({ value: 'frost', weight: lateAutumn ? 16 : 10 });
  if (canFireflies) entries.push({ value: 'fireflies', weight: 10 });

  return weightedPick(rng, entries);
}

/** Moisture lost overnight for an unwatered bed, before soil/weather modifiers. */
export const BASE_DRY_RATE = 34;

export function dryRateFor(weatherId) {
  if (weatherId === 'drought') return BASE_DRY_RATE * 1.7;
  if (weatherId === 'fog') return BASE_DRY_RATE * 0.55;
  return BASE_DRY_RATE;
}
