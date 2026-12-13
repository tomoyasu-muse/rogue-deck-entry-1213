// Enemy bestiary: 9 regular/elite foes plus the boss. Moves drive the intent display.
// Move kinds: attack (dmg x hits), defend (block), buff (might), hex (weak/exposed on player), burn (scorched on player).
export const ENEMIES = {
  ash_imp:      { name: 'Ash Imp', hp: [24, 30], art: 'imp', hue: 24, scale: 0.82,
    moves: [{ kind: 'attack', dmg: 6, w: 3 }, { kind: 'attack', dmg: 4, hits: 2, w: 2 }, { kind: 'defend', block: 6, w: 1 }] },
  cinder_hound: { name: 'Cinder Hound', hp: [30, 38], art: 'hound', hue: 12, scale: 0.9,
    moves: [{ kind: 'attack', dmg: 8, w: 3 }, { kind: 'attack', dmg: 5, hits: 2, w: 2 }, { kind: 'buff', might: 2, w: 1 }] },
  gloom_wisp:   { name: 'Gloom Wisp', hp: [22, 28], art: 'wisp', hue: 265, scale: 0.8,
    moves: [{ kind: 'hex', weak: 1, w: 2 }, { kind: 'attack', dmg: 7, w: 3 }, { kind: 'burn', burn: 2, w: 1 }] },
  rust_golem:   { name: 'Rust Golem', hp: [46, 56], art: 'golem', hue: 28, scale: 1.05,
    moves: [{ kind: 'attack', dmg: 11, w: 3 }, { kind: 'defend', block: 12, w: 2 }, { kind: 'buff', might: 2, w: 1 }] },
  veil_acolyte: { name: 'Veil Acolyte', hp: [34, 42], art: 'acolyte', hue: 290, scale: 0.95,
    moves: [{ kind: 'attack', dmg: 9, w: 3 }, { kind: 'hex', exposed: 1, w: 2 }, { kind: 'defend', block: 8, w: 1 }] },
  thorn_revenant:{ name: 'Thorn Revenant', hp: [40, 48], art: 'revenant', hue: 140, scale: 1.0,
    moves: [{ kind: 'attack', dmg: 6, hits: 2, w: 3 }, { kind: 'attack', dmg: 13, w: 2 }, { kind: 'hex', weak: 1, w: 1 }] },
  pyre_serpent: { name: 'Pyre Serpent', hp: [44, 54], art: 'serpent', hue: 6, scale: 1.05,
    moves: [{ kind: 'attack', dmg: 10, w: 3 }, { kind: 'burn', burn: 3, w: 2 }, { kind: 'attack', dmg: 7, hits: 2, w: 2 }] },
  magma_brute:  { name: 'Magma Brute', hp: [78, 92], art: 'brute', hue: 16, scale: 1.25, elite: true,
    moves: [{ kind: 'attack', dmg: 15, w: 3 }, { kind: 'attack', dmg: 8, hits: 2, w: 2 }, { kind: 'buff', might: 3, w: 1 }, { kind: 'defend', block: 14, w: 1 }] },
  obsidian_knight:{ name: 'Obsidian Knight', hp: [72, 86], art: 'knight', hue: 230, scale: 1.2, elite: true,
    moves: [{ kind: 'attack', dmg: 12, w: 3 }, { kind: 'defend', block: 16, w: 2 }, { kind: 'hex', exposed: 1, w: 1 }, { kind: 'attack', dmg: 6, hits: 3, w: 2 }] },
  hollow_furnace:{ name: 'The Hollow Furnace', hp: [168, 168], art: 'boss', hue: 20, scale: 1.02, boss: true,
    moves: [{ kind: 'attack', dmg: 16, w: 3 }, { kind: 'attack', dmg: 9, hits: 2, w: 2 }, { kind: 'burn', burn: 3, w: 2 },
            { kind: 'buff', might: 2, w: 1 }, { kind: 'defend', block: 20, w: 1 }, { kind: 'hex', weak: 1, exposed: 1, w: 1 }] },
};

// Encounter tables by depth tier (map floor). Returns enemy id list.
export function encounterFor(rng, floor, kind) {
  if (kind === 'boss') return ['hollow_furnace'];
  if (kind === 'elite') return [rng.pick(['magma_brute', 'obsidian_knight'])];
  const early = [['ash_imp'], ['cinder_hound'], ['ash_imp', 'gloom_wisp'], ['gloom_wisp', 'ash_imp']];
  const mid = [['rust_golem'], ['veil_acolyte', 'ash_imp'], ['thorn_revenant'], ['cinder_hound', 'gloom_wisp'], ['veil_acolyte']];
  const late = [['pyre_serpent'], ['thorn_revenant', 'veil_acolyte'], ['rust_golem', 'gloom_wisp'], ['pyre_serpent', 'ash_imp'], ['thorn_revenant', 'cinder_hound']];
  return rng.pick(floor <= 2 ? early : floor <= 5 ? mid : late).slice();
}
export function intentLabel(move, might = 0) {
  if (!move) return '';
  switch (move.kind) {
    case 'attack': return `ATK ${move.dmg + might}${move.hits ? `×${move.hits}` : ''}`;
    case 'defend': return `DEF ${move.block}`;
    case 'buff': return `BUFF +${move.might}`;
    case 'hex': return 'HEX';
    case 'burn': return `SCORCH ${move.burn}`;
    default: return '?';
  }
}
export function intentColor(move) {
  return { attack: '#e5484d', defend: '#57b6e8', buff: '#f2b13c', hex: '#b07fe8', burn: '#ff8a3c' }[move?.kind] || '#ccc';
}
