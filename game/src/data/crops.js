// The sixteen crops of Mistfall Terraces, five or six to a season. Each crop grows through four
// stages (seed, sprout, young, ready) over growDays days, drawn by a shared procedural sprite
// (see render/sprites.js) from its shape and palette rather than a bespoke drawing per crop.

function stageThresholds(growDays) {
  return [0, Math.max(1, Math.round(growDays * 0.25)), Math.max(2, Math.round(growDays * 0.6)), growDays];
}

function crop(def) {
  return { ...def, stages: stageThresholds(def.growDays) };
}

export const CROPS = [
  // --- Spring ---
  crop({
    id: 'mountain-cabbage', name: 'Mountain Cabbage', season: 'spring', shape: 'leafy',
    palette: ['#5E8C4A', '#9ad17a', '#F5E9D0'], growDays: 7, seedCost: 3, sellPrice: 7,
    flavor: "Grandmother grew these on the windward rows, where the fog beads thickest.",
  }),
  crop({
    id: 'frost-carrot', name: 'Frost Carrot', season: 'spring', shape: 'root',
    palette: ['#5E8C4A', '#E8A33D', '#c97a1f'], growDays: 6, seedCost: 4, sellPrice: 8,
    flavor: 'Sweetest when the last cold snap catches the root before pulling.',
  }),
  crop({
    id: 'dew-pea', name: 'Dew Pea', season: 'spring', shape: 'vine',
    palette: ['#5E8C4A', '#bfe3a0', '#eef7df'], growDays: 5, seedCost: 3, sellPrice: 6,
    flavor: 'Climbs the terrace wall by morning, heavy with dew by noon.',
  }),
  crop({
    id: 'cloudroot-radish', name: 'Cloudroot Radish', season: 'spring', shape: 'root',
    palette: ['#5E8C4A', '#E58AA5', '#fbe3ec'], growDays: 4, seedCost: 2, sellPrice: 5,
    flavor: 'Pulls up pale as the mist it is named for.',
  }),
  crop({
    id: 'highland-barley', name: 'Highland Barley', season: 'spring', shape: 'stalk',
    palette: ['#6e8c3f', '#E8A33D', '#d8ba6a'], growDays: 8, seedCost: 5, sellPrice: 11,
    flavor: 'Old seed stock, carried up the mountain generations back.',
  }),
  crop({
    id: 'alpine-primrose', name: 'Alpine Primrose', season: 'spring', shape: 'flower',
    palette: ['#5E8C4A', '#E58AA5', '#f4c6d9'], growDays: 5, seedCost: 4, sellPrice: 9,
    flavor: "Bram's bees find these before anything else blooms.",
  }),

  // --- Summer ---
  crop({
    id: 'sunterrace-tomato', name: 'Sunterrace Tomato', season: 'summer', shape: 'vine',
    palette: ['#4f7a3d', '#d94f3d', '#f3a98f'], growDays: 7, seedCost: 5, sellPrice: 12,
    flavor: 'Staked along the sunniest terrace wall, where the stone holds the day\'s heat.',
  }),
  crop({
    id: 'honey-squash', name: 'Honey Squash', season: 'summer', shape: 'gourd',
    palette: ['#4f7a3d', '#E8A33D', '#ffd98a'], growDays: 8, seedCost: 6, sellPrice: 14,
    flavor: "Bram's honey, poured over this, is the valley's worst-kept secret recipe.",
  }),
  crop({
    id: 'mist-pepper', name: 'Mist Pepper', season: 'summer', shape: 'stalk',
    palette: ['#4f7a3d', '#7FA6B8', '#b9d6e0'], growDays: 6, seedCost: 5, sellPrice: 13,
    flavor: 'Takes on a blue tint from the fog that rolls through at dusk.',
  }),
  crop({
    id: 'silk-maize', name: 'Silk Maize', season: 'summer', shape: 'stalk-tall',
    palette: ['#4f7a3d', '#F5E9D0', '#e4d4a0'], growDays: 9, seedCost: 6, sellPrice: 15,
    flavor: 'Grows taller than the garden wall by midsummer.',
  }),
  crop({
    id: 'thistle-melon', name: 'Thistle Melon', season: 'summer', shape: 'gourd-striped',
    palette: ['#3f6b31', '#6fae56', '#cfe8bd'], growDays: 9, seedCost: 7, sellPrice: 16,
    flavor: 'Its stripes darken a shade for every clear day it gets.',
  }),

  // --- Autumn ---
  crop({
    id: 'harvest-pumpkin', name: 'Harvest Pumpkin', season: 'autumn', shape: 'gourd-big',
    palette: ['#6a6b2e', '#d9731d', '#f2a94e'], growDays: 9, seedCost: 7, sellPrice: 18,
    flavor: 'Pip and Sorrel already have lantern faces picked out for these.',
  }),
  crop({
    id: 'amber-wheat', name: 'Amber Wheat', season: 'autumn', shape: 'stalk',
    palette: ['#8a6b2e', '#E8A33D', '#f0cf86'], growDays: 7, seedCost: 5, sellPrice: 12,
    flavor: "Callum says it fetches a fine price in the valley towns, once the route is open again.",
  }),
  crop({
    id: 'bramble-squash', name: 'Bramble Squash', season: 'autumn', shape: 'gourd',
    palette: ['#5a4a6b', '#7a5a8c', '#c9a8d8'], growDays: 8, seedCost: 6, sellPrice: 14,
    flavor: 'Mottled green and plum, like the first frost already touched it.',
  }),
  crop({
    id: 'russet-potato', name: 'Russet Potato', season: 'autumn', shape: 'root',
    palette: ['#5E8C4A', '#8A5A3B', '#b98a63'], growDays: 7, seedCost: 4, sellPrice: 10,
    flavor: 'Keeps through the whole winter in Elsbeth\'s cold cellar.',
  }),
  crop({
    id: 'fogberry', name: 'Fogberry', season: 'autumn', shape: 'bush',
    palette: ['#3f5b4a', '#5a4a7a', '#8a7ab0'], growDays: 5, seedCost: 5, sellPrice: 11,
    flavor: 'Ripens only on the mornings the fog sits lowest in the valley.',
  }),
];

export const CROPS_BY_ID = Object.fromEntries(CROPS.map((c) => [c.id, c]));
export const CROPS_BY_SEASON = {
  spring: CROPS.filter((c) => c.season === 'spring'),
  summer: CROPS.filter((c) => c.season === 'summer'),
  autumn: CROPS.filter((c) => c.season === 'autumn'),
};
