# Emberbound

[![make.fun](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/tomoyasu-muse/rogue-deck-entry-1213/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/tomoyasu-muse/rogue-deck-entry-1213/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

An original roguelike deckbuilder for the [make.fun best roguelike deckbuilder game bounty](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600).

Climb the Ashen Ascent: a branching map of battles, elites, shops, rest sites
and unknown events, every road ending at **The Hollow Furnace** — the boss
that ends the run, in victory or ashes. Draft a deck from 32 original cards,
spend your 3 Energy each turn, read every enemy's intent before it acts, and
stack Scorched, Weakened, Exposed and Might to survive.

## How to play

- **Map:** click a glowing room to enter it. The boss crowns the top floor.
- **Combat:** click a card to play it; attacks then ask you to click a target
  enemy. Energy orbs (bottom left) refill each turn; you draw 5 cards a turn.
- **Intents:** the pill above each enemy shows its next move — `ATK 6×2`,
  `DEF 12`, `BUFF`, `HEX`, `SCORCH 3`. Block absorbs damage, then fades.
- **Deckbuilding:** win fights to draft 1 of 3 cards, buy cards / relics /
  potions and remove weak cards at shops, upgrade at rest sites, gamble at
  events. Elites drop relics. Potions (top right) are free to use in combat.
- **Keys:** `1`–`9` select a card, `Enter` plays it on the first enemy,
  `E` / `Space` end turn, `D` deck view, `P` / `Esc` help & pause, `M` mute.

## What's inside

- 32 cards (starter / common / uncommon / rare), upgrades, exhaust, AoE,
  multi-hit, draw and energy engines
- 10 foes with distinct move sets and intent patterns, 2 elites, 1 boss
- 8 relics, 4 potions, 4 events, shop with card removal, rest-site smithing
- Seeded runs (`?seed=`), synthesized WebAudio, zero network requests

## Run it

Static files, no build step: `node serve.ts`, then open
<http://localhost:8080>. Or serve `game/` with any static HTTP server.
Deterministic screenshot scenes: `?shot=combat|map|reward|boss&seed=7`.

Source is split by job under `game/src/`: `cards.js` (catalogue), `enemies.js`
(bestiary + intents), `map.js` (branching rooms), `combat.js` (pure turn
logic), `run.js` (hero / relics / shop / events), `render.js` (all canvas
art), `audio.js`, `shots.js`, `main.js` (state machine + input).
