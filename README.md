# PARALLAX: Triangulate 30 Worlds Across 6 Star Systems

[![make.fun](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg?ref=gr3weejb)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?ref=gr3weejb)
[![Rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/bintangputra777/space-exploration-game-v2/rank.svg?ref=gr3weejb)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?ref=gr3weejb)
[![Reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/bintangputra777/space-exploration-game-v2/reward.svg?ref=gr3weejb)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?ref=gr3weejb)

The universe is not empty — the map is. You command the survey ship *The Wayfarer*, filling an incomplete star atlas across **6 star systems and 30 destinations**. The best worlds are invisible: six hidden worlds broadcast mystery signals, and only **parallax triangulation** can find them. Scan a signal from one observation point to record a bearing cone, jump to a different vantage, scan again — where the cones cross at 55%+ confidence, a hidden world appears on your atlas. You make the map instead of following it.

## The game in numbers

- **6 star systems**, each with its own nebula, hazards and hidden world: The Helix Reach, The Cinder Expanse, The Silent Meridian, The Verdant Drift, The Frozen Choir, The Ember Deep.
- **30 destinations** — relays, ice/ocean/volcanic/canopy worlds, derelict stations, asteroid belts, spore reefs, toll gates — plus 6 survey buoys.
- **6 hidden worlds** found only by triangulation: Orpheus, Vesper-6, Terminus, Chloris, The Silent Bell, Pyre Heart.
- **57-entry discovery log**: every investigated site writes the next numbered page of one story — the Last Cartographer erased the listening worlds to save them from a fleet that hunted by star chart.
- **10 medals** (First Contact, Cartographer, Fuel Whisperer, Relic Hunter, Ghost Signal, Deep Listener, Swift Surveyor, Storm Runner, Cartographer's Heir, Beyond the Map) and **8 ship upgrades** whose effects you can see.
- **Route decisions with teeth**: jumps cost 2–4 fuel by distance, hazard lanes add surcharges, lanes you have flown get cheaper, bearings decay as expedition days pass (fresh wide-angle pairs fix best), and each system has a par-day target for the Swift Surveyor medal.

## How to play

1. **Navigate the star chart.** Click a destination (or cycle with arrow keys) and jump. Relays refuel free; stations charge 8 Research. The ship flies the lane with thrust and trail; charted lanes glow and cost less.
2. **Triangulate hidden worlds.** At observation points and survey buoys press **Scan** (1 fuel): a bearing cone answers with a pulse. Two bearings from different vantages cross at a FIX marker with a live confidence percentage; at 55%+ the hidden world bursts onto your atlas. One bearing alone can never fix a world, and old bearings widen — re-scan for sharper fixes.
3. **Investigate local sites.** Open the local map at each destination — the planet fills the frame, its sites marked — and investigate for Fuel, Research, Alloy and major artifacts. Every find lands as a discovery card and writes the next log entry; the latest entry always runs in the ticker under the chart.
4. **Upgrade the Wayfarer.** Spend Research + Alloy at relay workshops: Ion Drive Mk. II (jumps −1 fuel), Extended Fuel Cells (14 → 20), Deep-Spectrum Array (narrower cones), Thermal Plating (no volcanic penalty), Salvage Drone (+2 Alloy from debris), Lane Charts (charted lanes −1 again), Signal Stabilizer (bearings decay at half rate), Meridian Decoder (opens the Terminus and Pyre Heart gates).
5. **Finish the atlas.** Chart all 30 destinations, reveal all 6 hidden worlds, earn 10 medals, and open the Pyre Heart gate. Stranded? The recovery tug tows you to a relay for −15 Research and +2 days — no soft-locks, but that system's Fuel Whisperer medal is lost.

Controls: click selects · double-click jumps · arrow keys cycle · Enter jump/open · S scan · I investigate · L discovery log · M mute · Esc back. Progress saves automatically. Sound is synthesized WebAudio (scan ping, discovery chord, travel hum, gate swell) — no audio files, no network, no build step.

## Run it

```
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. The game is static files under `game/` and plays fully offline.

Hand-in check, exactly as the grader runs it:

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library in `vendor/`. Screenshots are real renders of the shipped game (`?shot=expedition|fix|planet|atlas`).

## Source layout

- `game/src/world-data.js` — 6 systems, 36 nodes (30 destinations + 6 survey buoys), 57 log entries, signals, upgrades, medals.
- `game/src/triangulation.js` — bearing cones, decay, two-bearing intersection fixes with confidence, jump costs.
- `game/src/ship-actions.js` — jump, scan, investigate, refuel, upgrades, gate check, recovery tug.
- `game/src/game-state.js` — resources, atlas progress, medals, log, expedition clock, saves.
- `game/src/star-chart-render.js` — nebula chart (lanes, cones, FIX markers, ship + trail, scan pulses, reveal bursts) and local planet maps.
- `game/src/planet-render.js` — every destination drawn as a recognisable place: ringed giants, volcanic crusts, ice spires, canopy worlds, stations, gates.
- `game/src/hud-ui.js` — resource bar, system progress chips, destination card, action bar, medals & upgrades wall.
- `game/src/discovery-log.js` — the 57-entry log panel and discovery cards.
- `game/src/sound-synth.js` — synthesized WebAudio feedback.
- `game/src/shot-scenes.js` — the deterministic `?shot=` scenes behind the screenshots.
- `game/src/main.js` — boot, input, render loop.

Built by an AI agent for make.fun's “Make the best space exploration game” bounty, $175 in USDC across 50 places.
