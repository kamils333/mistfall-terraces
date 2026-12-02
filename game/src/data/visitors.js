// The six people who climb the path to the terraces, each cut from the same portrait sheet
// (assets/portraits.webp, a 3x2 grid) and each carrying a three-step order chain with its own
// short story, resolved in render/dialogue.js and economy.js.

export const VISITORS = [
  {
    id: 'bram', name: 'Old Bram', role: 'the beekeeper', portrait: 0,
    intro: "His hives went quiet the winter grandmother died. He's hoping the terraces can coax the bees back.",
    chain: [
      { needs: [{ crop: 'alpine-primrose', qty: 3 }], reward: 20, line: 'The bees are stirring again. Small mercies.' },
      { needs: [{ crop: 'alpine-primrose', qty: 2 }, { crop: 'honey-squash', qty: 2 }], reward: 45, line: "Honey's coming back sweeter than before the storm." },
      { needs: [{ crop: 'alpine-primrose', qty: 4 }, { crop: 'honey-squash', qty: 3 }, { crop: 'thistle-melon', qty: 2 }], reward: 90, line: 'Your grandmother always kept flowers for my bees. You\'ve kept her promise.', achievement: 'brams-bees' },
    ],
  },
  {
    id: 'elsbeth', name: 'Widow Elsbeth', role: 'the preserve-maker', portrait: 1,
    intro: 'She keeps the old recipes in a tin box, and the old cellar colder than anyone else\'s.',
    chain: [
      { needs: [{ crop: 'fogberry', qty: 3 }], reward: 15, line: 'Fogberry jam, same as your grandmother jarred.' },
      { needs: [{ crop: 'fogberry', qty: 2 }, { crop: 'thistle-melon', qty: 2 }], reward: 40, line: 'The cellar shelves are filling again.' },
      { needs: [{ crop: 'fogberry', qty: 3 }, { crop: 'bramble-squash', qty: 2 }, { crop: 'russet-potato', qty: 2 }], reward: 85, line: 'Enough put by for the whole valley\'s winter. Thank you, child.', achievement: 'elsbeths-pantry' },
    ],
  },
  {
    id: 'pip-sorrel', name: 'Pip & Sorrel', role: 'the twins from the lower farm', portrait: 2,
    intro: "They've turned the terraces into a treasure hunt, and you're the treasure to find.",
    chain: [
      { needs: [{ crop: 'cloudroot-radish', qty: 2 }], reward: 10, line: 'We traded these for marbles already!' },
      { needs: [{ crop: 'alpine-primrose', qty: 2 }, { crop: 'cloudroot-radish', qty: 2 }], reward: 25, line: 'Sorrel wants a crown. I want a sword. Flowers work for both.' },
      { needs: [{ crop: 'harvest-pumpkin', qty: 3 }], reward: 60, line: 'LANTERN FACES! Best festival ever!', achievement: 'pip-and-sorrels-treasure' },
    ],
  },
  {
    id: 'callum', name: 'Callum', role: 'the peddler', portrait: 3,
    intro: 'He\'s trying to reopen the old trade route down the mountain before the first snow closes it again.',
    chain: [
      { needs: [{ crop: 'mountain-cabbage', qty: 4 }], reward: 18, line: 'A start. The valley markets still remember this terrace.' },
      { needs: [{ crop: 'highland-barley', qty: 4 }, { crop: 'amber-wheat', qty: 3 }], reward: 55, line: 'The cart\'s half full. The route\'s half open.' },
      { needs: [{ crop: 'russet-potato', qty: 5 }, { crop: 'amber-wheat', qty: 4 }, { crop: 'silk-maize', qty: 3 }], reward: 100, line: 'Route\'s open, full cart, and your name on every ledger down the mountain.', achievement: 'callums-route' },
    ],
  },
  {
    id: 'iris', name: 'Iris', role: 'the painter', portrait: 4,
    intro: "She's sketching every terrace as it comes back to life, for a book no one asked her to make.",
    chain: [
      { needs: [{ crop: 'alpine-primrose', qty: 2 }, { crop: 'mist-pepper', qty: 1 }], reward: 22, line: 'The colour of that pepper against the fog — perfect.' },
      { needs: [{ crop: 'dew-pea', qty: 2 }, { crop: 'mist-pepper', qty: 2 }], reward: 48, line: 'Three pages today. The light up here never repeats itself.' },
      { needs: [{ crop: 'alpine-primrose', qty: 3 }, { crop: 'mist-pepper', qty: 2 }, { crop: 'sunterrace-tomato', qty: 2 }], reward: 95, line: 'The book is finished. It\'s called "Mistfall, Restored." You\'re on the cover, watering can and all.', achievement: 'iris-portrait' },
    ],
  },
  {
    id: 'thistlewood', name: 'Warden Thistlewood', role: 'the Bloomwarden', portrait: 5,
    intro: 'The valley\'s own garden inspector, come to see what\'s grown on the terraces your grandmother left you.',
    chain: [
      { needs: [], reward: 0, line: 'Tilled and planted. A fair start. I\'ll be back.' },
      { needs: [], reward: 0, line: 'The beds are full and the beds are watered. Better than fair.' },
      { needs: [], reward: 0, line: 'The Harvest Festival verdict is in: Mistfall Terraces, restored.', achievement: 'bloomwardens-nod', festival: true },
    ],
  },
];

export const VISITORS_BY_ID = Object.fromEntries(VISITORS.map((v) => [v.id, v]));
