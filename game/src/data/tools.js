// The twelve tools and upgrades the garden shed sells. Everyone starts with the tin watering can
// and the iron hoe for free (see state.js); these twelve are what gold buys over the first year.

export const TOOLS = [
  {
    id: 'brass-can', name: "Brass Watering Can", cost: 40, category: 'can',
    desc: 'Waters a whole row of three beds in one pour.',
  },
  {
    id: 'grandmothers-can', name: "Grandmother's Watering Can", cost: 120, category: 'can',
    desc: 'Waters an entire terrace at once, to the brim.', requires: 'brass-can',
  },
  {
    id: 'seed-pouch', name: 'Seed Pouch', cost: 30, category: 'storage',
    desc: 'A second pouch for seeds: +12 seed storage.',
  },
  {
    id: 'harvest-basket', name: 'Harvest Basket', cost: 30, category: 'storage',
    desc: 'A second basket for the harvest: +12 storage.',
  },
  {
    id: 'lower-terrace-deed', name: 'Lower Terrace Deed', cost: 80, category: 'expansion',
    desc: 'Clears and unlocks the second terrace, with three more beds.',
  },
  {
    id: 'upper-terrace-deed', name: 'Upper Terrace Deed', cost: 160, category: 'expansion',
    desc: 'Clears and unlocks the third terrace, with three more beds.', requires: 'lower-terrace-deed',
  },
  {
    id: 'irrigation-channel', name: 'Irrigation Channel', cost: 70, category: 'soil',
    desc: 'Stone channels slow every bed\'s moisture loss by nearly half.',
  },
  {
    id: 'compost-bin', name: 'Compost Bin', cost: 50, category: 'soil',
    desc: 'Rich compost brings every crop to ready a day or two sooner.',
  },
  {
    id: 'scarecrow', name: 'Scarecrow', cost: 35, category: 'weather',
    desc: 'Halves the chance a drought or fog wilts an unwatered bed.',
  },
  {
    id: 'greenhouse-cloche', name: 'Greenhouse Cloche', cost: 45, category: 'weather',
    desc: 'Glass cloches on one bed of your choosing shrug off any frost.',
  },
  {
    id: 'market-cart', name: 'Market Cart', cost: 90, category: 'trade',
    desc: "Callum's old cart: every sale at the market pays a fifth more.",
  },
  {
    id: 'brass-lantern', name: 'Brass Lantern', cost: 30, category: 'evening',
    desc: 'Lights the lower path at dusk, so evening visitors find their way up.',
  },
];

export const TOOLS_BY_ID = Object.fromEntries(TOOLS.map((t) => [t.id, t]));
