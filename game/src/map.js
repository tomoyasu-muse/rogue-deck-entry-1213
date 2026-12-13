// Branching room map: 8 floors of choices converging on the boss, which ends the run.
export const ROOM = {
  battle: { label: 'Battle', icon: '⚔', color: '#e5484d' },
  elite:  { label: 'Elite', icon: '☠', color: '#f2b13c' },
  rest:   { label: 'Rest Site', icon: '✦', color: '#5fce8a' },
  shop:   { label: 'Shop', icon: '◈', color: '#57b6e8' },
  event:  { label: 'Unknown', icon: '?', color: '#b07fe8' },
  boss:   { label: 'BOSS', icon: '♛', color: '#ff8a3c' },
};
export const FLOORS = 8; // floors 0..7, then boss floor 8

export function generateMap(rng) {
  const rows = [];
  for (let f = 0; f < FLOORS; f++) {
    const count = f === 0 ? 3 : rng.range(3, 4);
    const cols = rng.shuffle([0, 1, 2, 3, 4, 5]).slice(0, count).sort((a, b) => a - b);
    rows.push(cols.map((col) => ({ floor: f, col, type: roomType(rng, f), next: [], done: false })));
  }
  const boss = { floor: FLOORS, col: 2.5, type: 'boss', next: [], done: false };
  rows.push([boss]);
  // Edges: each node links to 1-2 nearest nodes on the next floor; ensure every next node is reachable.
  for (let f = 0; f < FLOORS; f++) {
    const cur = rows[f], nxt = rows[f + 1];
    for (const node of cur) {
      const sorted = nxt.slice().sort((a, b) => Math.abs(a.col - node.col) - Math.abs(b.col - node.col));
      node.next.push(nxt.indexOf(sorted[0]));
      if (sorted[1] && rng.chance(0.55)) node.next.push(nxt.indexOf(sorted[1]));
      node.next = [...new Set(node.next)].sort((a, b) => a - b);
    }
    nxt.forEach((node, i) => {
      if (!cur.some((c) => c.next.includes(i))) {
        const nearest = cur.slice().sort((a, b) => Math.abs(a.col - node.col) - Math.abs(b.col - node.col))[0];
        nearest.next = [...new Set([...nearest.next, i])].sort((a, b) => a - b);
      }
    });
  }
  return rows;
}
function roomType(rng, floor) {
  if (floor === 0) return 'battle';
  if (floor === FLOORS - 1) return rng.chance(0.75) ? 'rest' : 'shop';
  const roll = rng.next();
  if (floor >= 3 && roll < 0.14) return 'elite';
  if (roll < 0.52) return 'battle';
  if (roll < 0.70) return 'event';
  if (roll < 0.84) return 'shop';
  return 'rest';
}
// Nodes the player may enter now: floor 0 at start, else children of the current node.
export function reachableNodes(map, pos) {
  if (!pos) return map[0].map((node, i) => ({ node, floor: 0, idx: i }));
  const cur = map[pos.floor][pos.idx];
  return cur.next.map((i) => ({ node: map[pos.floor + 1][i], floor: pos.floor + 1, idx: i }));
}
