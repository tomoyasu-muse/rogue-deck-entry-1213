// Deterministic screenshot scenes (?shot=...&seed=...): real game states, staged mid-run.
import { makeRng } from './rng.js';
import { createCombat } from './combat.js';
import { cardChoices } from './run.js';

export function applyShot(S, shot, api) {
  api.newGame();
  const run = S.run;
  if (shot === 'title') { S.screen = 'title'; return; }
  if (shot === 'map') {
    // Show a run in progress: two rooms cleared, path lit toward the boss.
    run.deck.push({ id: 'twin_fangs', up: false }, { id: 'spark_lash', up: true }, { id: 'brace', up: false });
    run.relics.push('ember_charm', 'swift_spark');
    run.potions.push('surge_vial');
    run.hp = 58; run.gold = 143; run.stats.rooms = 2;
    const first = run.map[0][1] ? 1 : 0;
    run.map[0][first].done = true;
    const second = run.map[0][first].next[0];
    run.map[1][second].done = true;
    run.pos = { floor: 1, idx: second };
    run.floor = 1;
    S.screen = 'map';
    return;
  }
  if (shot === 'combat' || shot === 'boss') {
    // Mid-run hero: grown deck, relics, potions, some damage taken.
    run.deck.push(
      { id: 'twin_fangs', up: false }, { id: 'furnace_strike', up: true }, { id: 'soot_shroud', up: false },
      { id: 'pyroclasm', up: false }, { id: 'iron_resolve', up: false }, { id: 'phoenix_step', up: false },
      { id: 'ash_storm', up: false }, { id: 'bulwark', up: true },
    );
    run.relics.push('ember_charm', 'ashbound_heart', 'pyre_brand');
    run.potions.push('blast_flask', 'surge_vial');
    run.hp = shot === 'boss' ? 49 : 57;
    run.gold = 186;
    run.floor = shot === 'boss' ? 8 : 4;
    const rng = makeRng(S.seed + 77);
    S.rng = rng;
    S.combat = createCombat(run, rng, shot === 'boss' ? ['hollow_furnace'] : ['thorn_revenant', 'veil_acolyte'], shot === 'boss' ? 'boss' : 'battle');
    const c = S.combat;
    c.turn = shot === 'boss' ? 3 : 2;
    c.energy = 2;
    c.playerBlock = 9;
    c.playerStatus.might = 2;
    // Stage a readable hand: attack, AoE, skill, power, draw.
    c.hand = shot === 'boss'
      ? [{ id: 'meteor_brand', up: false }, { id: 'phoenix_step', up: false }, { id: 'eruption', up: false }, { id: 'bulwark', up: true }, { id: 'stoke_the_fire', up: false }]
      : [{ id: 'furnace_strike', up: true }, { id: 'pyroclasm', up: false }, { id: 'soot_shroud', up: false }, { id: 'iron_resolve', up: false }, { id: 'kindle', up: false }];
    c.enemies[0].hp = Math.round(c.enemies[0].maxHp * (shot === 'boss' ? 0.62 : 0.58));
    c.enemies[0].status.burn = 4;
    c.enemies[0].status.exposed = 1;
    if (c.enemies[1]) { c.enemies[1].hp = Math.round(c.enemies[1].maxHp * 0.8); c.enemies[1].block = 8; }
    S.message = shot === 'boss'
      ? 'The Hollow Furnace awakens. End the run — or be ended.'
      : 'Turn 2 — Thorn Revenant will strike twice. Block, burn, or finish it?';
    S.screen = 'combat';
    return;
  }
  if (shot === 'reward') {
    run.hp = 51; run.gold = 167; run.floor = 3;
    run.relics.push('ember_charm', 'coal_purse');
    run.potions.push('stone_draught');
    S.reward = {
      title: 'ELITE SLAIN!', gold: 52, relic: 'pyre_brand',
      choices: ['eruption', 'phoenix_step', 'executioner'],
    };
    S.screen = 'reward';
    return;
  }
  S.screen = 'title';
}
