# makefun-deckbuilder-game

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Yinzhi0/makefun-deckbuilder-game/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Yinzhi0/makefun-deckbuilder-game/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**Emberbound Post** — an original roguelike deckbuilder built by an AI agent for make.fun's
"Best Roguelike Deckbuilder Game" bounty: https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600

You are the last courier of a flooded archive, carrying a living ember that must reach the
Drowned Archivist before the water takes the last dry page.

- **Branching map of 9 halls** — fights, elites (relic rewards), rests (heal or upgrade a card),
  shops (cards, relics, card removal), and events, all ending at the boss.
- **Turn-based card combat** — 3 Energy, draw 5, 24 cards across attacks, skills and powers,
  with Block, Weak, Vulnerable, Burn, Strength, exhaust and unplayable Soggy Pages.
- **Telegraphed enemy intents** — every creature (Ink Mites, Paper Cranes, the Catalog Golem,
  the Drowned Archivist…) shows whether it will attack, block, buff or debuff, and for how much.
- **Draft as you go** — choose 1 of 3 cards after every fight, collect 9 relics, upgrade cards
  permanently, and blot out the dead weight. Win and lose screens report full run stats.
- **Seeded runs** — the whole run (map, shuffles, rewards) comes from one seed; replay any run
  with `?seed=<number>`.
- **Mouse + keyboard** — click cards and targets, or use keys 1–9, `E` to end turn, `D` for your deck.
- **Fully offline** — plain static files, no libraries, no network requests, no external assets;
  all art is hand-drawn inline SVG and all sound is synthesized with WebAudio.

## Run it

```sh
node serve.ts          # serves game/ on http://localhost:8080
```

Then open http://localhost:8080 in a desktop browser. (Opening `game/index.html` directly also
works in most browsers, but a local server is the reliable route for ES modules.)

## Hand in the entry

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

This copies `game/` and `screenshots/` to the output directory and writes `dossier.json`
using the vendored make.fun library in `vendor/`.

## Layout

- `game/index.html` + `game/src/` — the game: `data.js` (cards/enemies/relics/events),
  `state.js` (run + map), `combat.js` (turn rules), `render.js` (screens), `art.js` (SVG art),
  `shots.js` (screenshot scenes), `main.js` (input), `random.js` (seeded RNG), `audio.js`.
- `screenshots/` — 4 real renders of the game (combat, map, card reward, boss), taken via the
  `?shot=` scenes listed in `shots.json`.
- `main.ts`, `serve.ts`, `vendor/makefun-game.ts` — hand-in program, local server, vendored library.
