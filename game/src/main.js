// Emberbound entry point: screen state machine, input dispatch, combat animation events.
import { makeRng } from './rng.js';
import { CARDS, cardName, needsTarget } from './cards.js';
import { encounterFor } from './enemies.js';
import { createCombat, playCard, endTurn, usePotion, finishCombat, livingEnemies } from './combat.js';
import { newRun, cardChoices, goldReward, makeShop, gainRelic, gainPotion, heal, EVENTS, RELICS, POTIONS } from './run.js';
import { render, W, H } from './render.js';
import { sfx, toggleMute } from './audio.js';
import { applyShot } from './shots.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || Math.floor(Math.random() * 900000) + 1000;
const shot = params.get('shot');

const S = {
  screen: 'title', overlay: null, infoText: null,
  seed, rng: makeRng(seed), run: null, combat: null,
  selected: null, needsTarget: false, mouse: { x: -99, y: -99 },
  hits: [], floaters: [], message: '', shake: 0, heroFlash: 0, muted: false,
  reward: null, shop: null, event: null, pick: null, pendingRoom: null,
};
S.run = newRun(makeRng(seed), seed); // backdrop run for HUD-less title stats

function newGame() {
  S.rng = makeRng(seed);
  S.run = newRun(S.rng, seed);
  S.combat = null; S.selected = null; S.overlay = null;
  S.screen = 'map';
  S.message = '';
}
function floater(x, y, text, color, size = 26) {
  S.floaters.push({ x, y, text, color, size, age: 0 });
}
function enemyX(enemy) {
  const alive = livingEnemies(S.combat);
  const centers = alive.length === 1 ? [920] : alive.length === 2 ? [800, 1050] : [680, 905, 1130];
  return centers[Math.max(0, alive.indexOf(enemy))] || 920;
}
function applyEvents(events) {
  for (const ev of events || []) {
    if (ev.type === 'hitEnemy') {
      floater(enemyX(ev.enemy) + (Math.random() * 40 - 20), 300, ev.amount > 0 ? `-${ev.amount}` : 'BLOCKED', ev.amount > 0 ? '#ffd76a' : '#9fd8ff', ev.amount >= 14 ? 34 : 26);
      if (ev.amount > 0) sfx.hit(); else sfx.block();
      if (ev.amount >= 12) S.shake = Math.min(10, ev.amount * 0.4);
    } else if (ev.type === 'hitPlayer') {
      floater(228, 300, ev.amount > 0 ? `-${ev.amount}` : 'BLOCKED', ev.amount > 0 ? '#ff7a5e' : '#9fd8ff', 28);
      if (ev.amount > 0) { sfx.hurt(); S.heroFlash = 1; S.shake = 7; } else sfx.block();
    } else if (ev.type === 'block') { floater(228, 336, `+${ev.amount} BLOCK`, '#9fd8ff', 21); sfx.block(); }
    else if (ev.type === 'heal') { floater(228, 336, `+${ev.amount} HP`, '#a8e8b0', 23); sfx.heal(); }
    else if (ev.type === 'buff') floater(228, 336, `+${ev.amount} MIGHT`, '#f2b13c', 21);
    else if (ev.type === 'burnTick') floater(enemyX(ev.enemy), 262, `SCORCH -${ev.amount}`, '#ff8a3c', 21);
    else if (ev.type === 'enemyDown') floater(enemyX(ev.enemy), 380, 'SLAIN', '#ffd9a0', 30);
    else if (ev.type === 'play') sfx.card();
    else if (ev.type === 'potion') sfx.potion();
  }
}
function startCombat(kind) {
  const enemyIds = encounterFor(S.rng, S.run.floor, kind);
  S.combat = createCombat(S.run, S.rng, enemyIds, kind);
  S.selected = null;
  S.screen = 'combat';
  const names = S.combat.enemies.map((e) => e.def.name).join(' + ');
  S.message = kind === 'boss' ? 'The Hollow Furnace awakens. End the run — or be ended.'
    : kind === 'elite' ? `Elite encounter: ${names}!`
    : `Enemies approach: ${names}. Read their intents!`;
}
function afterCombat() {
  const c = S.combat, run = S.run;
  finishCombat(run, c);
  S.combat = null; S.selected = null;
  if (!c.won) { run.over = true; run.won = false; S.screen = 'end'; sfx.defeat(); return; }
  if (c.kind === 'boss') { run.over = true; run.won = true; S.screen = 'end'; sfx.victory(); return; }
  const gold = goldReward(run, S.rng, c.kind);
  const reward = { gold, choices: cardChoices(S.rng, 3, c.kind === 'elite' ? 0.1 : 0), title: c.kind === 'elite' ? 'ELITE SLAIN!' : 'VICTORY!' };
  if (c.kind === 'elite') reward.relic = gainRelic(run, S.rng);
  else if (S.rng.chance(0.35)) reward.potion = gainPotion(run, S.rng);
  S.reward = reward;
  S.screen = 'reward';
  sfx.victory(); if (gold) setTimeout(() => sfx.gold(), 250);
}
function leaveToMap() {
  S.screen = 'map'; S.shop = null; S.event = null; S.pick = null; S.message = '';
}
function enterRoom(floor, idx) {
  const node = S.run.map[floor][idx];
  S.run.pos = { floor, idx };
  S.run.floor = floor;
  node.done = true;
  S.run.stats.rooms++;
  sfx.click();
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') startCombat(node.type);
  else if (node.type === 'shop') { S.shop = makeShop(S.run, S.rng); S.screen = 'shop'; }
  else if (node.type === 'rest') S.screen = 'rest';
  else if (node.type === 'event') { S.event = { def: S.rng.pick(EVENTS), result: null }; S.screen = 'event'; }
}
function tryPlay(handIdx, targetIdx = null) {
  const c = S.combat; if (!c) return;
  const entry = c.hand[handIdx]; if (!entry) return;
  if (CARDS[entry.id].cost > c.energy) { S.message = 'Not enough Energy for that card.'; return; }
  if (needsTarget(entry) && targetIdx === null) {
    S.selected = handIdx; S.needsTarget = true; sfx.click(); return;
  }
  const events = playCard(S.run, c, S.rng, handIdx, targetIdx ?? 0);
  S.selected = null; S.needsTarget = false;
  if (events) {
    S.message = `Played ${cardName(entry)}.`;
    applyEvents(events);
    if (c.over) setTimeout(afterCombat, 650);
  }
}
const actions = {
  start: () => { sfx.click(); newGame(); },
  help: () => { S.overlay = 'help'; sfx.click(); },
  deckView: () => { S.overlay = 'deck'; sfx.click(); },
  closeOverlay: () => { S.overlay = null; sfx.click(); },
  relicInfo: (id) => { S.infoText = `${RELICS[id].name} — ${RELICS[id].text}`; S.overlay = 'info'; },
  enterRoom: ({ floor, idx }) => enterRoom(floor, idx),
  card: (i) => tryPlay(i),
  enemy: (idx) => { if (S.selected !== null) tryPlay(S.selected, idx); },
  endTurn: () => {
    if (!S.combat || S.combat.over) return;
    S.selected = null; S.needsTarget = false;
    const events = endTurn(S.run, S.combat, S.rng);
    applyEvents(events); sfx.turn();
    S.message = S.combat.over ? '' : `Turn ${S.combat.turn} — new hand drawn, Energy refilled.`;
    if (S.combat.over) setTimeout(afterCombat, 800);
  },
  potion: (i) => {
    if (!S.combat || S.combat.over) return;
    const id = S.run.potions[i]; if (!id) return;
    S.run.potions.splice(i, 1);
    S.message = `Used ${POTIONS[id].name}.`;
    applyEvents(usePotion(S.run, S.combat, id));
    if (S.combat.over) setTimeout(afterCombat, 650);
  },
  rewardCard: (i) => {
    const id = S.reward.choices[i];
    S.run.deck.push({ id, up: false });
    sfx.gold(); leaveToMap();
  },
  rewardSkip: () => leaveToMap(),
  buyCard: (i) => {
    const item = S.shop.cards[i];
    if (S.run.gold < item.price || item.sold) return;
    S.run.gold -= item.price; item.sold = true;
    S.run.deck.push({ id: item.id, up: false }); sfx.gold();
  },
  buyRelic: () => {
    const r = S.shop.relic;
    if (!r || r.sold || S.run.gold < r.price) return;
    S.run.gold -= r.price; r.sold = true;
    S.run.relics.push(r.id);
    if (r.id === 'iron_lung') { S.run.maxHp += 14; heal(S.run, 14); }
    sfx.gold();
  },
  buyPotion: () => {
    const p = S.shop.potion;
    if (p.sold || S.run.gold < p.price || S.run.potions.length >= 3) return;
    S.run.gold -= p.price; p.sold = true; S.run.potions.push(p.id); sfx.gold();
  },
  buyRemove: () => {
    if (S.shop.removed || S.run.gold < S.shop.removePrice) return;
    S.pick = { mode: 'remove', returnTo: 'shop' }; S.screen = 'pick';
  },
  restHeal: () => { heal(S.run, Math.round(S.run.maxHp * 0.3)); sfx.heal(); leaveToMap(); },
  restUpgrade: () => { S.pick = { mode: 'upgrade', returnTo: 'map' }; S.screen = 'pick'; },
  pickCard: (i) => {
    if (S.pick.mode === 'upgrade') { S.run.deck[i].up = true; sfx.heal(); }
    else {
      S.run.deck.splice(i, 1);
      if (S.pick.returnTo === 'shop') { S.run.gold -= S.shop.removePrice; S.shop.removed = true; }
      if (S.pick.eventPaid) { /* gold already handled by event */ }
      sfx.click();
    }
    const back = S.pick.returnTo;
    S.pick = null;
    if (back === 'shop') S.screen = 'shop';
    else if (back === 'event') { S.screen = 'event'; }
    else leaveToMap();
  },
  pickCancel: () => {
    const back = S.pick?.returnTo;
    S.pick = null;
    S.screen = back === 'shop' ? 'shop' : back === 'event' ? 'event' : 'map';
  },
  eventChoice: (i) => {
    const choice = S.event.def.choices[i];
    if (choice.needsGold && S.run.gold < choice.needsGold) return;
    if (choice.removeCard) {
      S.run.gold -= choice.needsGold;
      S.event.result = 'The peddler pockets a card and your gold.';
      S.pick = { mode: 'remove', returnTo: 'event' }; S.screen = 'pick';
      return;
    }
    if (choice.upgradeCard) {
      S.event.result = choice.apply(S.run, S.rng);
      S.pick = { mode: 'upgrade', returnTo: 'event' }; S.screen = 'pick';
      return;
    }
    S.event.result = choice.apply(S.run, S.rng);
    sfx.click();
    if (S.run.hp <= 0) { S.run.over = true; S.run.won = false; S.screen = 'end'; sfx.defeat(); }
  },
  leaveRoom: () => leaveToMap(),
};

// ---------- input ----------
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
function toGameCoords(e) {
  const rect = canvas.getBoundingClientRect();
  return { x: (e.clientX - rect.left) * (W / rect.width), y: (e.clientY - rect.top) * (H / rect.height) };
}
canvas.addEventListener('mousemove', (e) => { S.mouse = toGameCoords(e); });
canvas.addEventListener('click', (e) => {
  const p = toGameCoords(e);
  // topmost hit wins; cards were pushed after enemy regions so they take priority
  for (let i = S.hits.length - 1; i >= 0; i--) {
    const h = S.hits[i];
    if (p.x >= h.x && p.x <= h.x + h.w && p.y >= h.y && p.y <= h.y + h.h) {
      actions[h.act]?.(h.data);
      return;
    }
  }
  if (S.selected !== null) { S.selected = null; S.needsTarget = false; }
});
canvas.addEventListener('contextmenu', (e) => {
  e.preventDefault();
  S.selected = null; S.needsTarget = false;
});
window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (k === 'm') { S.muted = toggleMute(); return; }
  if (k === 'escape' || k === 'p') {
    if (S.overlay) S.overlay = null;
    else if (S.selected !== null) { S.selected = null; S.needsTarget = false; }
    else S.overlay = 'help';
    return;
  }
  if (S.overlay) return;
  if (S.screen === 'title' && (k === 'enter' || k === ' ')) { e.preventDefault(); actions.start(); return; }
  if (S.screen === 'end' && (k === 'r' || k === 'enter')) { actions.start(); return; }
  if (k === 'd') { S.overlay = 'deck'; return; }
  if (k === 'h') { S.overlay = 'help'; return; }
  if (S.screen === 'combat') {
    if (k === 'e' || k === ' ') { e.preventDefault(); actions.endTurn(); }
    else if (/^[1-9]$/.test(k)) {
      const i = Number(k) - 1;
      if (S.combat.hand[i]) tryPlay(i);
    } else if (k === 'enter' && S.selected !== null) {
      tryPlay(S.selected, S.combat.enemies.findIndex((en) => !en.dead));
    }
  } else if (S.screen === 'reward' && /^[1-3]$/.test(k)) {
    actions.rewardCard(Number(k) - 1);
  }
});

// ---------- boot / loop ----------
if (shot) applyShot(S, shot, { newGame, startCombat, enterRoom });
window.__emberbound = S; // headless playtest / balance hooks
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  S.shake = Math.max(0, S.shake - dt * 26);
  S.heroFlash = Math.max(0, S.heroFlash - dt * 2.4);
  if (S.combat) for (const e of S.combat.enemies) e.flash = Math.max(0, e.flash - dt * 2.4);
  S.floaters = S.floaters.filter((f) => (f.age += dt) < 1.15);
  render(ctx, S, shot ? 2.4 : now / 1000); // frozen clock for deterministic screenshots
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
