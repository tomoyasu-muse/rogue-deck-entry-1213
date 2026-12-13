// Run state: hero, deck, relics, potions, gold, map position and run statistics.
import { STARTER_DECK, REWARD_POOL, CARDS } from './cards.js';
import { generateMap } from './map.js';

export const RELICS = {
  ember_charm:   { name: 'Ember Charm', icon: '✺', text: 'Start each combat with 1 Might.' },
  ashbound_heart:{ name: 'Ashbound Heart', icon: '♥', text: 'Heal 6 HP after each combat.' },
  swift_spark:   { name: 'Swift Spark', icon: '⚡', text: 'Draw 1 extra card on turn 1.' },
  coal_purse:    { name: 'Coal Purse', icon: '◉', text: 'Gain 25% more gold.' },
  stone_skin:    { name: 'Stone Skin', icon: '⬢', text: 'Start each combat with 8 Block.' },
  pyre_brand:    { name: 'Pyre Brand', icon: '♨', text: 'Apply 2 Scorched to all enemies at combat start.' },
  iron_lung:     { name: 'Iron Lung', icon: '✚', text: '+14 Max HP (heal 14 now).' },
  second_spark:  { name: 'Second Spark', icon: '✧', text: 'Gain 1 Energy on turn 1.' },
};
export const POTIONS = {
  ember_tonic: { name: 'Ember Tonic', color: '#e5484d', text: 'Heal 16 HP.' },
  surge_vial:  { name: 'Surge Vial', color: '#f2b13c', text: 'Gain 2 Energy.' },
  blast_flask: { name: 'Blast Flask', color: '#ff8a3c', text: 'Deal 12 damage to ALL enemies.' },
  stone_draught:{ name: 'Stone Draught', color: '#57b6e8', text: 'Gain 14 Block.' },
};
export const EVENTS = [
  { id: 'shrine', title: 'Shrine of Cinders', body: 'A brazier still burns in the ruin. Its flame leans toward you, waiting.',
    choices: [
      { label: 'Offer 8 HP — gain a relic', apply: (run, rng) => { hurt(run, 8); const r = gainRelic(run, rng); return r ? `The flame takes its price. You gain ${RELICS[r].name}.` : 'The flame takes its price, but has nothing left to give.'; } },
      { label: 'Warm your hands — heal 12', apply: (run) => { heal(run, 12); return 'Warmth seeps into your bones. +12 HP.'; } },
      { label: 'Walk away', apply: () => 'You leave the flame to its waiting.' },
    ] },
  { id: 'peddler', title: 'The Ash Peddler', body: 'A hooded figure sorts glowing coals like coins. "One card, friend. I take the weight off."',
    choices: [
      { label: 'Pay 50 gold — remove a card', needsGold: 50, removeCard: true, apply: (run) => { run.gold -= 50; return 'The peddler pockets a card and your gold.'; } },
      { label: 'Buy a potion — 35 gold', needsGold: 35, apply: (run, rng) => { run.gold -= 35; const p = gainPotion(run, rng); return p ? `You gain ${POTIONS[p].name}.` : 'Your potion belt is full; the peddler shrugs and keeps the gold.'; } },
      { label: 'Decline', apply: () => 'The coals click softly as you pass.' },
    ] },
  { id: 'forge', title: 'Abandoned Forge', body: 'The bellows still work. One card could be reforged hotter and sharper.',
    choices: [
      { label: 'Reforge — upgrade a card', upgradeCard: true, apply: () => 'Sparks fly. The card comes back brighter.' },
      { label: 'Search the slag — gain 40 gold', apply: (run) => { run.gold += 40; return 'You pry 40 gold from the cooled slag.'; } },
    ] },
  { id: 'well', title: 'Ember Well', body: 'Something glitters at the bottom of a glowing well. The rim is scorched black.',
    choices: [
      { label: 'Reach in — 50% relic, 50% lose 10 HP', apply: (run, rng) => {
          if (rng.chance(0.5)) { const r = gainRelic(run, rng); return r ? `Your hand closes on ${RELICS[r].name}!` : 'Only warm stones. Nothing more.'; }
          hurt(run, 10); return 'The well bites back. −10 HP.';
        } },
      { label: 'Drink — heal 8, gain a card', apply: (run, rng) => { heal(run, 8); const c = randomRewardCard(rng); run.deck.push({ id: c, up: false }); return `Bitter and warm. +8 HP, and ${CARDS[c].name} joins your deck.`; } },
      { label: 'Leave it', apply: () => 'Some glitter is best left glowing.' },
    ] },
];

export function newRun(rng, seed) {
  return {
    seed, hp: 72, maxHp: 72, gold: 99,
    deck: STARTER_DECK.map((id) => ({ id, up: false })),
    relics: [], potions: ['ember_tonic'],
    map: generateMap(rng), pos: null, floor: 0,
    stats: { combats: 0, elites: 0, cardsPlayed: 0, damageDealt: 0, goldEarned: 0, rooms: 0 },
    over: false, won: false,
  };
}
export const heal = (run, n) => { run.hp = Math.min(run.maxHp, run.hp + n); };
export const hurt = (run, n) => { run.hp = Math.max(0, run.hp - n); };
export const hasRelic = (run, id) => run.relics.includes(id);

export function gainRelic(run, rng) {
  const pool = Object.keys(RELICS).filter((id) => !run.relics.includes(id));
  if (!pool.length) return null;
  const id = rng.pick(pool);
  run.relics.push(id);
  if (id === 'iron_lung') { run.maxHp += 14; heal(run, 14); }
  return id;
}
export function gainPotion(run, rng) {
  if (run.potions.length >= 3) return null;
  const id = rng.pick(Object.keys(POTIONS));
  run.potions.push(id);
  return id;
}
export function randomRewardCard(rng, rareBoost = 0) {
  const roll = rng.next();
  const rarity = roll < 0.06 + rareBoost ? 'rare' : roll < 0.38 + rareBoost ? 'uncommon' : 'common';
  const pool = REWARD_POOL.filter((id) => CARDS[id].rarity === rarity);
  return rng.pick(pool.length ? pool : REWARD_POOL);
}
export function cardChoices(rng, n = 3, rareBoost = 0) {
  const out = [];
  let guard = 0;
  while (out.length < n && guard++ < 60) {
    const id = randomRewardCard(rng, rareBoost);
    if (!out.includes(id)) out.push(id);
  }
  return out;
}
export function goldReward(run, rng, kind) {
  let g = kind === 'elite' ? rng.range(38, 55) : kind === 'boss' ? 0 : rng.range(14, 26);
  if (hasRelic(run, 'coal_purse')) g = Math.round(g * 1.25);
  run.gold += g; run.stats.goldEarned += g;
  return g;
}
export function makeShop(run, rng) {
  const price = { common: () => rng.range(42, 58), uncommon: () => rng.range(68, 88), rare: () => rng.range(130, 165) };
  const cards = cardChoices(rng, 4, 0.04).map((id) => ({ id, price: price[CARDS[id].rarity](), sold: false }));
  const relicPool = Object.keys(RELICS).filter((id) => !run.relics.includes(id));
  return {
    cards,
    relic: relicPool.length ? { id: rng.pick(relicPool), price: rng.range(140, 175), sold: false } : null,
    potion: { id: rng.pick(Object.keys(POTIONS)), price: 48, sold: false },
    removePrice: 75, removed: false,
  };
}
