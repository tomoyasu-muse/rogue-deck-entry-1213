// Turn-based card combat: deck / hand / discard / exhaust piles, energy, enemy intents,
// Block, Scorched (damage over time), Weakened, Exposed and Might. Pure logic, no DOM.
import { CARDS, cardFx } from './cards.js';
import { ENEMIES } from './enemies.js';
import { hasRelic, heal } from './run.js';

export function createCombat(run, rng, enemyIds, kind) {
  const combat = {
    kind, turn: 0, energy: 3, maxEnergy: 3,
    drawPile: rng.shuffle(run.deck.map((c) => ({ ...c }))),
    hand: [], discard: [], exhaust: [],
    playerBlock: 0, playerStatus: { might: 0, weak: 0, exposed: 0, burn: 0 },
    enemies: enemyIds.map((id) => {
      const def = ENEMIES[id];
      const hp = rng.range(def.hp[0], def.hp[1]);
      return { id, def, hp, maxHp: hp, block: 0, status: { might: 0, weak: 0, exposed: 0, burn: 0 }, intent: null, flash: 0 };
    }),
    log: [], over: false, won: false,
  };
  if (hasRelic(run, 'ember_charm')) combat.playerStatus.might += 1;
  if (hasRelic(run, 'stone_skin')) combat.playerBlock += 8;
  if (hasRelic(run, 'pyre_brand')) combat.enemies.forEach((e) => { e.status.burn += 2; });
  for (const e of combat.enemies) e.intent = chooseIntent(rng, e);
  startPlayerTurn(run, combat, rng, true);
  return combat;
}
function chooseIntent(rng, enemy) {
  let move = rng.weighted(enemy.def.moves);
  if (enemy.lastKind === move.kind && enemy.def.moves.length > 2 && rng.chance(0.7)) {
    move = rng.weighted(enemy.def.moves.filter((m) => m.kind !== enemy.lastKind));
  }
  enemy.lastKind = move.kind;
  return move;
}
export function drawCards(combat, rng, n) {
  for (let i = 0; i < n; i++) {
    if (!combat.drawPile.length) {
      if (!combat.discard.length) return;
      combat.drawPile = rng.shuffle(combat.discard);
      combat.discard = [];
    }
    if (combat.hand.length < 10) combat.hand.push(combat.drawPile.pop());
    else combat.discard.push(combat.drawPile.pop());
  }
}
function startPlayerTurn(run, combat, rng, first = false) {
  combat.turn++;
  combat.energy = combat.maxEnergy + (first && hasRelic(run, 'second_spark') ? 1 : 0);
  if (!first) combat.playerBlock = 0;
  drawCards(combat, rng, 5 + (first && hasRelic(run, 'swift_spark') ? 1 : 0));
}
// Damage after Might / Weakened / Exposed modifiers, before Block.
export function modifiedDamage(base, attackerStatus, defenderStatus) {
  let dmg = base + (attackerStatus.might || 0);
  if (attackerStatus.weak > 0) dmg = Math.floor(dmg * 0.75);
  if (defenderStatus.exposed > 0) dmg = Math.floor(dmg * 1.5);
  return Math.max(0, dmg);
}
function dealToEnemy(run, combat, enemy, amount, events) {
  const blocked = Math.min(enemy.block, amount);
  enemy.block -= blocked;
  const dealt = amount - blocked;
  enemy.hp -= dealt;
  enemy.flash = 1;
  run.stats.damageDealt += dealt;
  events.push({ type: 'hitEnemy', enemy, amount: dealt, blocked });
  if (enemy.hp <= 0 && !enemy.dead) { enemy.dead = true; events.push({ type: 'enemyDown', enemy }); }
}
function dealToPlayer(run, combat, amount, events) {
  const blocked = Math.min(combat.playerBlock, amount);
  combat.playerBlock -= blocked;
  const dealt = amount - blocked;
  run.hp -= dealt;
  events.push({ type: 'hitPlayer', amount: dealt, blocked });
  if (run.hp <= 0) { run.hp = 0; combat.over = true; combat.won = false; }
}
export const livingEnemies = (combat) => combat.enemies.filter((e) => !e.dead);

export function canPlay(combat, entry) {
  return !combat.over && CARDS[entry.id].cost <= combat.energy;
}
// Play hand[handIdx] at enemies[targetIdx] (ignored for untargeted cards). Returns events, or null if illegal.
export function playCard(run, combat, rng, handIdx, targetIdx = 0) {
  const entry = combat.hand[handIdx];
  if (!entry || !canPlay(combat, entry)) return null;
  const def = CARDS[entry.id];
  const fx = cardFx(entry);
  const targets = fx.aoe ? livingEnemies(combat)
    : (fx.dmg || fx.burn || fx.weak || fx.exposed)
      ? [combat.enemies[targetIdx] && !combat.enemies[targetIdx].dead ? combat.enemies[targetIdx] : livingEnemies(combat)[0]]
      : [];
  if ((fx.dmg || fx.burn || fx.weak || fx.exposed) && !targets[0]) return null;
  combat.energy -= def.cost;
  combat.hand.splice(handIdx, 1);
  run.stats.cardsPlayed++;
  const events = [{ type: 'play', entry }];
  if (fx.self) { run.hp = Math.max(1, run.hp - fx.self); events.push({ type: 'hitPlayer', amount: fx.self, blocked: 0 }); }
  if (fx.block) { combat.playerBlock += fx.block; events.push({ type: 'block', amount: fx.block }); }
  if (fx.might) { combat.playerStatus.might += fx.might; events.push({ type: 'buff', amount: fx.might }); }
  if (fx.energy) combat.energy += fx.energy;
  if (fx.heal) { heal(run, fx.heal); events.push({ type: 'heal', amount: fx.heal }); }
  if (fx.gold) { run.gold += fx.gold; run.stats.goldEarned += fx.gold; }
  for (const enemy of targets) {
    if (fx.weak) enemy.status.weak += fx.weak;
    if (fx.exposed) enemy.status.exposed += fx.exposed;
    if (fx.burn) enemy.status.burn += fx.burn;
    if (fx.dmg) {
      const hits = fx.hits || 1;
      for (let h = 0; h < hits && !enemy.dead; h++) {
        dealToEnemy(run, combat, enemy, modifiedDamage(fx.dmg, combat.playerStatus, enemy.status), events);
      }
    }
  }
  if (fx.draw) drawCards(combat, rng, fx.draw);
  (fx.exhaust || def.type === 'power' ? combat.exhaust : combat.discard).push(entry);
  checkVictory(combat);
  return events;
}
export function usePotion(run, combat, potionId) {
  const events = [{ type: 'potion', id: potionId }];
  if (potionId === 'ember_tonic') { heal(run, 16); events.push({ type: 'heal', amount: 16 }); }
  if (potionId === 'surge_vial') combat.energy += 2;
  if (potionId === 'stone_draught') { combat.playerBlock += 14; events.push({ type: 'block', amount: 14 }); }
  if (potionId === 'blast_flask') for (const e of livingEnemies(combat)) dealToEnemy(run, combat, e, 12, events);
  checkVictory(combat);
  return events;
}
function checkVictory(combat) {
  if (livingEnemies(combat).length === 0) { combat.over = true; combat.won = true; }
}
function tickBurnOnEnemy(run, combat, enemy, events) {
  if (enemy.status.burn > 0 && !enemy.dead) {
    const amount = enemy.status.burn;
    enemy.status.burn = Math.max(0, enemy.status.burn - 1);
    events.push({ type: 'burnTick', enemy, amount });
    enemy.hp -= amount; enemy.flash = 1; run.stats.damageDealt += amount; // scorched burns through Block
    if (enemy.hp <= 0 && !enemy.dead) { enemy.dead = true; events.push({ type: 'enemyDown', enemy }); }
  }
}
// End the player turn: discard hand, enemies act on their intents, statuses tick, new turn begins.
export function endTurn(run, combat, rng) {
  if (combat.over) return [];
  const events = [{ type: 'endTurn' }];
  combat.discard.push(...combat.hand);
  combat.hand = [];
  // Player scorched ticks at end of their turn.
  if (combat.playerStatus.burn > 0) {
    const amount = combat.playerStatus.burn;
    combat.playerStatus.burn = Math.max(0, combat.playerStatus.burn - 1);
    events.push({ type: 'burnTickPlayer', amount });
    run.hp -= amount; events.push({ type: 'hitPlayer', amount, blocked: 0 });
    if (run.hp <= 0) { run.hp = 0; combat.over = true; combat.won = false; }
    if (combat.over) return events;
  }
  for (const enemy of livingEnemies(combat)) {
    tickBurnOnEnemy(run, combat, enemy, events);
    if (enemy.dead) continue;
    enemy.block = 0;
    const move = enemy.intent;
    events.push({ type: 'enemyAct', enemy, move });
    if (move.kind === 'attack') {
      const hits = move.hits || 1;
      for (let h = 0; h < hits; h++) {
        dealToPlayer(run, combat, modifiedDamage(move.dmg, enemy.status, combat.playerStatus), events);
        if (combat.over) return events;
      }
    } else if (move.kind === 'defend') enemy.block += move.block;
    else if (move.kind === 'buff') enemy.status.might += move.might;
    else if (move.kind === 'hex') {
      if (move.weak) combat.playerStatus.weak += move.weak;
      if (move.exposed) combat.playerStatus.exposed += move.exposed;
    } else if (move.kind === 'burn') combat.playerStatus.burn += move.burn;
    enemy.intent = chooseIntent(rng, enemy);
  }
  checkVictory(combat);
  if (combat.over) return events;
  // Duration statuses decay after the enemy phase.
  for (const s of [combat.playerStatus, ...combat.enemies.map((e) => e.status)]) {
    s.weak = Math.max(0, s.weak - 1);
    s.exposed = Math.max(0, s.exposed - 1);
  }
  startPlayerTurn(run, combat, rng);
  return events;
}
export function finishCombat(run, combat) {
  run.stats.combats++;
  if (combat.kind === 'elite') run.stats.elites++;
  if (combat.won && hasRelic(run, 'ashbound_heart')) heal(run, 6);
}
