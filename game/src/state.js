// Run state and the branching descent map: ten rows of rooms from the first
// skirmish to the Foundry Boss, each node wired to the row below it so every
// route is a real choice between safety, gold, relics and risk.

import { makeRng } from './rng.js';
import { STARTER_DECK, makeCard } from './data-cards.js';

export const MAP_ROWS = 10;

function nodeTypeFor(rng, row) {
  if (row === 0) return 'fight';
  if (row === MAP_ROWS - 1) return 'boss';
  if (row === 8) return rng.chance(0.6) ? 'rest' : 'shop';
  const roll = rng.next();
  if (row >= 3 && roll < 0.16) return 'elite';
  if (roll < 0.3) return 'rest';
  if (roll < 0.42) return 'shop';
  if (roll < 0.56) return 'event';
  return 'fight';
}

export function generateMap(rng) {
  const rows = [];
  for (let row = 0; row < MAP_ROWS; row++) {
    const count = row === MAP_ROWS - 1 ? 1 : row === 0 ? 3 : rng.int(3, 4);
    const nodes = [];
    for (let i = 0; i < count; i++) {
      nodes.push({
        id: `r${row}n${i}`,
        row,
        col: i,
        // Spread across the chart with a little seeded wobble.
        x: count === 1 ? 0.5 : 0.14 + (i / (count - 1)) * 0.72 + (rng.next() - 0.5) * 0.05,
        type: nodeTypeFor(rng, row),
        next: [],
        done: false,
      });
    }
    rows.push(nodes);
  }
  // Guarantee the chart offers every kind of room at least once.
  const flat = rows.flat();
  for (const wanted of ['elite', 'shop', 'event', 'rest']) {
    if (!flat.some((n) => n.type === wanted)) {
      const candidates = flat.filter((n) => n.row >= 2 && n.row <= 7 && n.type === 'fight');
      if (candidates.length) rng.pick(candidates).type = wanted;
    }
  }
  for (let row = 0; row < MAP_ROWS - 1; row++) {
    const below = rows[row + 1];
    for (const node of rows[row]) {
      const sorted = [...below].sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.next = [sorted[0].id];
      if (sorted[1] && rng.chance(0.55)) node.next.push(sorted[1].id);
    }
    // No orphan rooms: every node below is reachable from somewhere above.
    for (const target of below) {
      if (!rows[row].some((n) => n.next.includes(target.id))) {
        const nearest = [...rows[row]].sort((a, b) => Math.abs(a.x - target.x) - Math.abs(b.x - target.x))[0];
        nearest.next.push(target.id);
      }
    }
  }
  return rows;
}

export function newRun(seed) {
  const rng = makeRng(seed);
  return {
    seed: String(seed),
    rng,
    phase: 'title',
    hp: 65,
    maxHp: 65,
    gold: 40,
    deck: STARTER_DECK.map((id) => makeCard(id)),
    relics: ['compass'],
    map: generateMap(rng),
    at: null,
    combat: null,
    reward: null,
    shop: null,
    event: null,
    ambushElite: false,
    result: null,
    banner: '',
    log: [],
    stats: { damage: 0, turns: 0, cards: 0, slain: 0, goldEarned: 0, rooms: 0 },
  };
}

export function nodeById(run, id) {
  for (const row of run.map) {
    const found = row.find((n) => n.id === id);
    if (found) return found;
  }
  return null;
}

export function availableNodes(run) {
  if (!run.at) return run.map[0];
  const here = nodeById(run, run.at);
  if (!here) return [];
  return here.next.map((id) => nodeById(run, id)).filter(Boolean);
}

export function currentRow(run) {
  const here = run.at ? nodeById(run, run.at) : null;
  return here ? here.row : -1;
}

export function gainGold(run, amount) {
  run.gold += amount;
  if (amount > 0) run.stats.goldEarned += amount;
}

export function heal(run, amount) {
  run.hp = Math.min(run.maxHp, run.hp + amount);
}

export function randomRelic(run) {
  const owned = new Set(run.relics);
  const pool = ['lens', 'stylus', 'tongs', 'pendulum', 'heart', 'monocle'].filter((id) => !owned.has(id));
  if (!pool.length) return null;
  const id = run.rng.pick(pool);
  run.relics.push(id);
  return id;
}
