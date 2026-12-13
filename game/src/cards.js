// Emberbound card catalogue: 32 original cards. Effects are data; combat.js resolves them.
// Fields: dmg/hits (per hit), block, draw, energy, burn (damage over time), weak (deals -25%),
// exposed (takes +50%), might (+damage on attacks), heal, aoe, exhaust, self (self damage), gold.
export const CARDS = {
  // --- starter deck ---
  ember_slash:  { name: 'Ember Slash', cost: 1, type: 'attack', rarity: 'starter', hue: 18,  fx: { dmg: 6 }, text: 'Deal 6 damage.' },
  ash_guard:    { name: 'Ash Guard', cost: 1, type: 'skill', rarity: 'starter', hue: 210, fx: { block: 5 }, text: 'Gain 5 Block.' },
  kindle:       { name: 'Kindle', cost: 1, type: 'skill', rarity: 'starter', hue: 45, fx: { draw: 2 }, text: 'Draw 2 cards.' },
  cinder_jab:   { name: 'Cinder Jab', cost: 0, type: 'attack', rarity: 'starter', hue: 28, fx: { dmg: 3 }, text: 'Deal 3 damage.' },
  // --- common ---
  twin_fangs:   { name: 'Twin Fangs', cost: 1, type: 'attack', rarity: 'common', hue: 8, fx: { dmg: 4, hits: 2 }, text: 'Deal 4 damage twice.' },
  soot_shroud:  { name: 'Soot Shroud', cost: 1, type: 'skill', rarity: 'common', hue: 260, fx: { block: 7, weak: 1 }, text: 'Gain 7 Block. Apply 1 Weakened.' },
  spark_lash:   { name: 'Spark Lash', cost: 1, type: 'attack', rarity: 'common', hue: 52, fx: { dmg: 5, burn: 2 }, text: 'Deal 5 damage. Apply 2 Scorched.' },
  brace:        { name: 'Brace', cost: 2, type: 'skill', rarity: 'common', hue: 200, fx: { block: 12 }, text: 'Gain 12 Block.' },
  quickstep:    { name: 'Quickstep', cost: 0, type: 'skill', rarity: 'common', hue: 160, fx: { block: 3, draw: 1 }, text: 'Gain 3 Block. Draw 1 card.' },
  coal_toss:    { name: 'Coal Toss', cost: 1, type: 'attack', rarity: 'common', hue: 14, fx: { dmg: 4, aoe: true }, text: 'Deal 4 damage to ALL enemies.' },
  deep_breath:  { name: 'Deep Breath', cost: 1, type: 'skill', rarity: 'common', hue: 180, fx: { energy: 1, draw: 1 }, text: 'Gain 1 Energy. Draw 1 card.' },
  rusty_hook:   { name: 'Rusty Hook', cost: 1, type: 'attack', rarity: 'common', hue: 32, fx: { dmg: 7, exposed: 1 }, text: 'Deal 7 damage. Apply 1 Exposed.' },
  ember_ward:   { name: 'Ember Ward', cost: 1, type: 'skill', rarity: 'common', hue: 36, fx: { block: 6, burn: 1, aoe: true }, text: 'Gain 6 Block. Apply 1 Scorched to ALL.' },
  second_wind:  { name: 'Second Wind', cost: 1, type: 'skill', rarity: 'common', hue: 130, fx: { heal: 4, exhaust: true }, text: 'Heal 4 HP. Exhaust.' },
  // --- uncommon ---
  furnace_strike:{ name: 'Furnace Strike', cost: 2, type: 'attack', rarity: 'uncommon', hue: 4, fx: { dmg: 14 }, text: 'Deal 14 damage.' },
  pyroclasm:    { name: 'Pyroclasm', cost: 2, type: 'attack', rarity: 'uncommon', hue: 22, fx: { dmg: 8, aoe: true, burn: 2 }, text: 'Deal 8 damage and 2 Scorched to ALL.' },
  iron_resolve: { name: 'Iron Resolve', cost: 1, type: 'power', rarity: 'uncommon', hue: 220, fx: { might: 2 }, text: 'Gain 2 Might. Attacks deal +2.' },
  smoke_veil:   { name: 'Smoke Veil', cost: 1, type: 'skill', rarity: 'uncommon', hue: 280, fx: { block: 5, weak: 2, aoe: true }, text: 'Gain 5 Block. Apply 2 Weakened to ALL.' },
  blood_kindling:{ name: 'Blood Kindling', cost: 0, type: 'skill', rarity: 'uncommon', hue: 350, fx: { energy: 2, self: 3, exhaust: true }, text: 'Lose 3 HP. Gain 2 Energy. Exhaust.' },
  flurry:       { name: 'Flurry of Sparks', cost: 2, type: 'attack', rarity: 'uncommon', hue: 48, fx: { dmg: 3, hits: 4 }, text: 'Deal 3 damage 4 times.' },
  bulwark:      { name: 'Bulwark', cost: 2, type: 'skill', rarity: 'uncommon', hue: 195, fx: { block: 10, draw: 1 }, text: 'Gain 10 Block. Draw 1 card.' },
  cauterize:    { name: 'Cauterize', cost: 1, type: 'attack', rarity: 'uncommon', hue: 16, fx: { dmg: 9, heal: 3 }, text: 'Deal 9 damage. Heal 3 HP.' },
  ash_storm:    { name: 'Ash Storm', cost: 1, type: 'skill', rarity: 'uncommon', hue: 240, fx: { burn: 4 }, text: 'Apply 4 Scorched.' },
  opportunist:  { name: 'Opportunist', cost: 1, type: 'attack', rarity: 'uncommon', hue: 90, fx: { dmg: 6, draw: 1, gold: 4 }, text: 'Deal 6 damage. Draw 1. Gain 4 gold.' },
  // --- rare ---
  heart_of_coals:{ name: 'Heart of Coals', cost: 2, type: 'power', rarity: 'rare', hue: 10, fx: { might: 3, block: 6 }, text: 'Gain 3 Might and 6 Block.' },
  eruption:     { name: 'Eruption', cost: 3, type: 'attack', rarity: 'rare', hue: 2, fx: { dmg: 18, aoe: true, exhaust: true }, text: 'Deal 18 damage to ALL. Exhaust.' },
  phoenix_step: { name: 'Phoenix Step', cost: 1, type: 'skill', rarity: 'rare', hue: 40, fx: { block: 8, energy: 1, draw: 1 }, text: 'Gain 8 Block, 1 Energy. Draw 1.' },
  executioner:  { name: 'Executioner', cost: 2, type: 'attack', rarity: 'rare', hue: 330, fx: { dmg: 11, exposed: 2, burn: 3 }, text: 'Deal 11 damage. Apply 2 Exposed, 3 Scorched.' },
  undying_flame:{ name: 'Undying Flame', cost: 2, type: 'power', rarity: 'rare', hue: 55, fx: { heal: 8, might: 1, exhaust: true }, text: 'Heal 8 HP. Gain 1 Might. Exhaust.' },
  meteor_brand: { name: 'Meteor Brand', cost: 3, type: 'attack', rarity: 'rare', hue: 26, fx: { dmg: 24 }, text: 'Deal 24 damage.' },
  wall_of_cinders:{ name: 'Wall of Cinders', cost: 2, type: 'skill', rarity: 'rare', hue: 205, fx: { block: 18, burn: 2, aoe: true }, text: 'Gain 18 Block. 2 Scorched to ALL.' },
  stoke_the_fire:{ name: 'Stoke the Fire', cost: 0, type: 'skill', rarity: 'rare', hue: 60, fx: { draw: 3, exhaust: true }, text: 'Draw 3 cards. Exhaust.' },
};
export const STARTER_DECK = [
  'ember_slash', 'ember_slash', 'ember_slash', 'ember_slash',
  'ash_guard', 'ash_guard', 'ash_guard', 'ash_guard',
  'kindle', 'cinder_jab',
];
export const REWARD_POOL = Object.keys(CARDS).filter((id) => CARDS[id].rarity !== 'starter');

// A deck entry is {id, up}. Upgrading boosts the headline numbers.
export function cardFx(entry) {
  const base = CARDS[entry.id];
  if (!entry.up) return { ...base.fx };
  const fx = { ...base.fx };
  if (fx.dmg) fx.dmg += fx.hits && fx.hits > 2 ? 1 : 3;
  if (fx.block) fx.block += 3;
  if (fx.burn) fx.burn += 1;
  if (fx.heal) fx.heal += 2;
  if (fx.might) fx.might += 1;
  if (!fx.dmg && !fx.block && fx.draw) fx.draw += 1;
  return fx;
}
export function cardName(entry) { return CARDS[entry.id].name + (entry.up ? '+' : ''); }
export function cardText(entry) {
  if (!entry.up) return CARDS[entry.id].text;
  const fx = cardFx(entry); const parts = [];
  if (fx.dmg) parts.push(`Deal ${fx.dmg} damage${fx.hits ? ` ${fx.hits} times` : ''}${fx.aoe ? ' to ALL' : ''}.`);
  if (fx.block) parts.push(`Gain ${fx.block} Block.`);
  if (fx.burn) parts.push(`Apply ${fx.burn} Scorched${fx.aoe && !fx.dmg ? ' to ALL' : ''}.`);
  if (fx.weak) parts.push(`Apply ${fx.weak} Weakened${fx.aoe ? ' to ALL' : ''}.`);
  if (fx.exposed) parts.push(`Apply ${fx.exposed} Exposed.`);
  if (fx.might) parts.push(`Gain ${fx.might} Might.`);
  if (fx.energy) parts.push(`Gain ${fx.energy} Energy.`);
  if (fx.draw) parts.push(`Draw ${fx.draw} card${fx.draw > 1 ? 's' : ''}.`);
  if (fx.heal) parts.push(`Heal ${fx.heal} HP.`);
  if (fx.self) parts.push(`Lose ${fx.self} HP.`);
  if (fx.gold) parts.push(`Gain ${fx.gold} gold.`);
  if (fx.exhaust) parts.push('Exhaust.');
  return parts.join(' ');
}
export function needsTarget(entry) {
  const fx = cardFx(entry);
  return !fx.aoe && (fx.dmg || fx.burn || fx.weak || fx.exposed) ? true : false;
}
export const RARITY_COLOR = { starter: '#9aa3ad', common: '#c8cfd6', uncommon: '#57b6e8', rare: '#f2b13c' };
export const TYPE_LABEL = { attack: 'ATTACK', skill: 'SKILL', power: 'POWER' };
