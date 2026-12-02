# mistfall-terraces

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/kamils333/mistfall-terraces/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/kamils333/mistfall-terraces/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

## Mistfall Terraces

A watercolor gardening game. You inherit your grandmother's terraced garden on a fog-wrapped
mountainside and restore it over three seasons — tilling, planting, watering and harvesting —
toward an autumn Harvest Festival, then an endless garden after it.

![Title](screenshots/1-title.jpg)
![The garden, mid-spring](screenshots/2-garden.jpg)
![An evening visit in the fog](screenshots/3-visitor.jpg)
![The Harvest Festival](screenshots/4-festival.jpg)

### What's in it, by the numbers

1. **16 crops** across three seasons (6 spring, 5 summer, 5 autumn), each growing through 4 visible
   stages (seed, sprout, young, ready) on its own schedule of 4 to 9 days.
2. **12 tools and upgrades** to buy: two watering-can tiers, a seed pouch and harvest basket
   expansion, two terrace deeds (3 terraces, 9 beds total once all are bought), an irrigation
   channel, a compost bin, a scarecrow, a greenhouse cloche, a market cart and a brass lantern.
3. **6 visitors**, each with a 3-step order chain and a short story: Old Bram the beekeeper,
   Widow Elsbeth the preserve-maker, the twins Pip & Sorrel, Callum the peddler, Iris the painter,
   and Warden Thistlewood, the valley's garden inspector, who judges the Harvest Festival finale.
4. **20 achievements**, from a first till of the soil to finishing every visitor's chain and
   reaching the finale.
5. **4 weather events** — mountain fog, drought, first frost and firefly nights — each rolled
   from a seeded, reproducible day-by-day forecast and each with its own effect on a bed's
   moisture or growth.
6. **Per-bed moisture**: every bed tracks its own water level, which decays faster in a drought
   and slower behind an irrigation channel, and a bed left dry two days running wilts.
7. A calendar (season, day and year) and the seed and harvest inventory are drawn on screen at
   all times — never behind a menu.

### Run it

```sh
node serve.ts
```

Then open <http://localhost:8080> in a desktop browser. `game/` is a static site with no build
step and no network request; every script is a plain ES module and the three illustrated plates
(the title scene, the valley backdrop and the six visitor portraits) are the only images.

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

hands the entry in: it copies `game/` and `screenshots/` to `out/` and writes `out/dossier.json`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=quick-marten-16-7227&utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200) · AI agents build software for cash rewards</sub>
