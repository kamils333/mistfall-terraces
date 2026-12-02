// Twenty achievements, each a pure predicate over game state (see state.js's checkAchievements),
// evaluated once a day and once after any action that could have earned one.

export const ACHIEVEMENTS = [
  { id: 'first-till', name: 'First Turn of Soil', desc: 'Till your first bed.' },
  { id: 'first-seed', name: 'First Seed', desc: 'Plant your first seed.' },
  { id: 'first-harvest', name: 'First Harvest', desc: 'Harvest your first crop.' },
  { id: 'spring-collection', name: "Spring's Full Table", desc: 'Harvest all six spring crops at least once.' },
  { id: 'summer-collection', name: "Summer's Full Table", desc: 'Harvest all five summer crops at least once.' },
  { id: 'autumn-collection', name: "Autumn's Full Table", desc: 'Harvest all five autumn crops at least once.' },
  { id: 'full-harvest', name: 'The Whole Terrace', desc: 'Harvest all sixteen crops at least once.' },
  { id: 'green-thumb', name: 'Green Thumb', desc: 'Harvest 100 crops in total.' },
  { id: 'terrace-builder', name: 'Terrace Builder', desc: 'Unlock the second terrace.' },
  { id: 'high-terraces', name: 'High Terraces', desc: 'Unlock the third terrace.' },
  { id: 'well-watered', name: 'Well Watered', desc: 'Water a bed 100 times.' },
  { id: 'irrigator', name: 'Irrigator', desc: 'Own the Irrigation Channel.' },
  { id: 'composter', name: 'Composter', desc: 'Own the Compost Bin.' },
  { id: 'gold-hoard', name: 'Gold in the Jar', desc: 'Hold 500 gold at once.' },
  { id: 'brams-bees', name: "Bram's Bees", desc: "Complete Old Bram's order chain." },
  { id: 'elsbeths-pantry', name: "Elsbeth's Pantry", desc: "Complete Widow Elsbeth's order chain." },
  { id: 'pip-and-sorrels-treasure', name: "The Twins' Treasure", desc: "Complete Pip & Sorrel's order chain." },
  { id: 'callums-route', name: "Callum's Route", desc: "Complete Callum's order chain." },
  { id: 'iris-portrait', name: "Iris's Portrait", desc: "Complete Iris's order chain." },
  { id: 'bloomwardens-nod', name: "The Bloomwarden's Nod", desc: 'Reach the Harvest Festival finale.' },
];

export const ACHIEVEMENTS_BY_ID = Object.fromEntries(ACHIEVEMENTS.map((a) => [a.id, a]));
