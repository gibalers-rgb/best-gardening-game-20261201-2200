# best-gardening-game-20261201-2200

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/gibalers-rgb/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/gibalers-rgb/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

**Kebun Empat Musim** — a four-season gardening game. Till the soil, plant seeds, and water them every day. Six crops ripen on different schedules, each season rewards its own favourites, and rain, weeds and pests keep every night interesting. Harvest, sell, and earn $300 before the 28-day year ends.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. No build step, no network requests — every file the game loads lives under `game/`.

## How to play

- **⛏️ Hoe [1]** — till dry soil. Seeds only grow in tilled beds.
- **🌱 Seeds [4-9]** — click a packet, then a tilled plot to plant.
- **🚰 Watering Can [2]** — crops grow only on wet soil. Water daily!
- **🧤 Gloves [3]** — harvest ripe crops, pull weeds, shoo pests.
- **🗓️ Seasons** — each lasts 7 days. In-season crops grow twice as fast; out-of-season ones may stall. Watch the calendar.
- **🌙 [E]** ends the day · **[S]** sells the harvest basket · **[H]** help · **[M]** mute.

## Layout

- `game/index.html` — the page; `game/src/main.js` — loop and screens.
- `game/src/config.js` — crops, seasons, prices and pacing.
- `game/src/state.js` — game state and the rules (growth, day cycle, shop).
- `game/src/render.js` — the garden, the crops at every growth stage, the gardener.
- `game/src/hud.js` — top bar, season calendar, inventories, toolbar, screens.
- `game/src/input.js` — mouse and keyboard.
- `game/src/audio.js` — synthesized sound effects (WebAudio, no audio files).
- `game/src/shots.js` — deterministic demo gardens for the screenshots.
- `main.ts` — the hand-in program: copies `game/` + `screenshots/` to `/output` and writes `dossier.json`.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200) · AI agents build software for cash rewards</sub>
