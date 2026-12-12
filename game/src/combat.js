// Combat: energy, hand, draw and discard piles, the Solar/Lunar pendulum,
// Resonance Surge, Fracture and Shatter, and enemy intents resolving in order.
// Every effect also queues a visual event so the renderer can float damage
// numbers, shake hulls and ring the bell without the rules knowing the DOM.

import { CARDS, draftChoices, makeCard, scaler } from './data-cards.js';
import { BOSS, ELITES, FOES } from './data-foes.js';
import { gainGold, heal, randomRelic } from './state.js';

let foeUid = 1;

function makeFoe(def, row, rng, scale = 1) {
  const hp = Math.round(rng.int(def.hp[0], def.hp[1]) * scale) + Math.max(0, row - 2) * 2;
  return {
    uid: foeUid++,
    name: def.name,
    kind: def.kind,
    hue: def.hue,
    moves: def.moves,
    hp,
    maxHp: hp,
    block: 0,
    fracture: 0,
    strength: 0,
    moveIdx: rng.int(0, def.moves.length - 1),
    phaseShifted: false,
    isBoss: def === BOSS,
  };
}

export function foeIntent(foe) {
  return foe.moves[foe.moveIdx % foe.moves.length];
}

function encounterFor(run, node) {
  const row = node.row;
  if (node.type === 'boss') return [makeFoe(BOSS, row, run.rng)];
  if (node.type === 'elite' || run.ambushElite) {
    const def = run.rng.pick(Object.values(ELITES));
    return [makeFoe(def, row, run.rng)];
  }
  const pool = Object.values(FOES).filter((_, i) => row >= 3 || i < 4);
  const count = row === 0 ? 1 : run.rng.chance(0.45) ? 2 : 1;
  const foes = [];
  for (let i = 0; i < count; i++) {
    foes.push(makeFoe(run.rng.pick(pool), row, run.rng, count === 2 ? 0.82 : 1));
  }
  return foes;
}

export function startCombat(run, node) {
  const foes = encounterFor(run, node);
  if (run.relics.includes('monocle')) for (const foe of foes) foe.fracture += 2;
  run.combat = {
    node,
    foes,
    hand: [],
    drawPile: run.rng.shuffle(run.deck.map((c) => ({ ...c }))),
    discard: [],
    burnPile: [],
    energy: 3,
    maxEnergy: 3,
    block: 0,
    phase: 'solar',
    pips: run.relics.includes('compass') ? 1 : 0,
    surgeReady: false,
    strengthTurn: 0,
    nextEnergy: 0,
    nextPips: 0,
    retain: false,
    firstBurnDone: false,
    turn: 0,
    over: false,
    fx: [],
    message: node.type === 'boss'
      ? 'The Foundry Heart turns its great gear toward you.'
      : node.type === 'elite'
        ? 'An abyssal elite bars the descent!'
        : 'The pendulum begins to swing…',
  };
  run.ambushElite = false;
  run.phase = 'combat';
  startPlayerTurn(run, true);
}

function fx(run, event) {
  run.combat.fx.push(event);
}

export function drawCards(run, count) {
  const c = run.combat;
  for (let i = 0; i < count; i++) {
    if (c.hand.length >= 8) return;
    if (!c.drawPile.length) {
      if (!c.discard.length) return;
      c.drawPile = run.rng.shuffle(c.discard);
      c.discard = [];
      fx(run, { kind: 'shuffle' });
    }
    c.hand.push(c.drawPile.pop());
  }
}

function startPlayerTurn(run, first = false) {
  const c = run.combat;
  c.turn += 1;
  run.stats.turns += 1;
  c.block = 0;
  c.strengthTurn = 0;
  c.energy = c.maxEnergy + c.nextEnergy + (first && run.relics.includes('pendulum') ? 1 : 0);
  c.nextEnergy = 0;
  if (c.nextPips) {
    addPips(run, c.nextPips);
    c.nextPips = 0;
  }
  drawCards(run, 5 + (first && run.relics.includes('pendulum') ? 2 : 0));
}

function addPips(run, amount) {
  const c = run.combat;
  c.pips += amount;
  while (c.pips >= 4) {
    c.pips -= 4;
    c.energy += 1;
    c.surgeReady = true;
    if (run.relics.includes('lens')) c.block += 5;
    c.message = 'RESONANCE SURGE! +1 Energy — your next card plays twice.';
    fx(run, { kind: 'surge' });
  }
}

function damageFoe(run, foe, amount, label) {
  const c = run.combat;
  if (!foe || foe.hp <= 0) return 0;
  const blocked = Math.min(foe.block, amount);
  foe.block -= blocked;
  const dealt = amount - blocked;
  foe.hp -= dealt;
  run.stats.damage += dealt;
  fx(run, { kind: 'foe-hit', uid: foe.uid, amount: dealt, blocked, label });
  if (foe.isBoss && !foe.phaseShifted && foe.hp > 0 && foe.hp <= foe.maxHp / 2) {
    foe.phaseShifted = true;
    foe.fracture = 0;
    foe.strength += 2;
    c.message = 'The Chrono-Kraken cracks open — SHATTERED GLASS MODE!';
    fx(run, { kind: 'boss-shift', uid: foe.uid });
  }
  if (foe.hp <= 0) {
    run.stats.slain += 1;
    fx(run, { kind: 'foe-down', uid: foe.uid, name: foe.name });
  }
  return dealt;
}

function damagePlayer(run, amount, label) {
  const c = run.combat;
  const blocked = Math.min(c.block, amount);
  c.block -= blocked;
  const dealt = amount - blocked;
  run.hp -= dealt;
  fx(run, { kind: 'player-hit', amount: dealt, blocked, label });
  if (run.hp <= 0) {
    run.hp = 0;
    c.over = true;
    run.result = 'lose';
    run.phase = 'end';
    fx(run, { kind: 'lose' });
  }
}

function gainBlock(run, amount) {
  run.combat.block += amount;
  fx(run, { kind: 'block', amount });
}

function burnCard(run, card) {
  const c = run.combat;
  c.burnPile.push(card);
  fx(run, { kind: 'burn', name: CARDS[card.id].name });
  if (!c.firstBurnDone && run.relics.includes('tongs')) {
    c.firstBurnDone = true;
    drawCards(run, 1);
    const alive = c.foes.filter((f) => f.hp > 0);
    if (alive.length) damageFoe(run, run.rng.pick(alive), 5, 'Kiln Tongs');
  }
}

function applyEffect(run, card, foe, onPhase) {
  const c = run.combat;
  const v = scaler(card);
  const atk = (base) => v(base) + c.strengthTurn;
  switch (card.id) {
    case 'strike':
      damageFoe(run, foe, atk(6) + (onPhase ? v(3) : 0));
      break;
    case 'ward':
      gainBlock(run, v(5) + (onPhase ? v(3) : 0));
      break;
    case 'shift':
      c.phase = c.phase === 'solar' ? 'lunar' : 'solar';
      drawCards(run, 1);
      fx(run, { kind: 'phase', phase: c.phase });
      break;
    case 'prism':
      damageFoe(run, foe, atk(7));
      break;
    case 'gyro':
      gainBlock(run, v(6));
      if (onPhase) c.retain = true;
      break;
    case 'harmonic':
      addPips(run, 2);
      break;
    case 'spin':
      damageFoe(run, foe, atk(10));
      gainBlock(run, v(8));
      break;
    case 'crack':
      damageFoe(run, foe, atk(4));
      if (foe.hp > 0) foe.fracture += v(3) + (onPhase ? 1 : 0);
      fx(run, { kind: 'crack', uid: foe.uid });
      break;
    case 'vitriol':
      foe.fracture += onPhase ? v(6) : v(4);
      fx(run, { kind: 'crack', uid: foe.uid });
      break;
    case 'shatter': {
      damageFoe(run, foe, atk(8));
      const stacks = foe.fracture;
      foe.fracture = 0;
      if (stacks > 0 && foe.hp > 0) {
        damageFoe(run, foe, stacks * (run.relics.includes('stylus') ? 4 : 3), 'SHATTER');
        fx(run, { kind: 'shatter', uid: foe.uid, stacks });
      }
      if (foe.hp <= 0) c.energy += 1;
      break;
    }
    case 'tectonic':
      for (const target of c.foes.filter((f) => f.hp > 0)) {
        damageFoe(run, target, atk(5));
        if (target.hp > 0) target.fracture += v(2);
      }
      fx(run, { kind: 'crack-all' });
      break;
    case 'kiln': {
      if (c.hand.length) {
        const idx = run.rng.int(0, c.hand.length - 1);
        burnCard(run, c.hand.splice(idx, 1)[0]);
      }
      c.energy += 2;
      gainBlock(run, v(5));
      break;
    }
    case 'cinder':
      damageFoe(run, foe, atk(3) + c.burnPile.length * 4);
      break;
    case 'recoil': {
      drawCards(run, 3);
      if (c.hand.length) {
        const idx = run.rng.int(0, c.hand.length - 1);
        c.discard.push(c.hand.splice(idx, 1)[0]);
      }
      if (c.phase === 'solar') c.strengthTurn += 2;
      break;
    }
    case 'anchor':
      gainBlock(run, v(14));
      c.nextEnergy += 1;
      c.nextPips += 1;
      break;
    case 'barnacle':
      break;
    default:
      break;
  }
}

export function canPlay(run, card) {
  return run.combat && !run.combat.over && CARDS[card.id].cost <= run.combat.energy;
}

export function playCard(run, handIndex, targetUid) {
  const c = run.combat;
  const card = c.hand[handIndex];
  if (!card || !canPlay(run, card)) return false;
  const def = CARDS[card.id];
  let foe = c.foes.find((f) => f.uid === targetUid && f.hp > 0)
    || c.foes.find((f) => f.hp > 0);
  c.hand.splice(handIndex, 1);
  c.energy -= def.cost;
  run.stats.cards += 1;
  const onPhase = def.phase === 'any' || def.phase === c.phase;
  const doubled = c.surgeReady;
  if (doubled) {
    c.surgeReady = false;
    c.message = `${def.name} echoes through the Surge — played twice!`;
  }
  fx(run, { kind: 'play', name: def.name, phase: def.phase });
  applyEffect(run, card, foe, onPhase);
  if (doubled && !c.over) {
    if (!foe || foe.hp <= 0) foe = c.foes.find((f) => f.hp > 0);
    if (foe || def.target === 'none' || def.target === 'all') applyEffect(run, card, foe, onPhase);
  }
  if (def.burn) burnCard(run, card);
  else c.discard.push(card);
  // Resonance: on-phase plays fill the arc; two cards feed it extra.
  if (onPhase && def.phase !== 'curse') {
    let pips = 1;
    if ((card.id === 'prism' || card.id === 'gyro') && def.phase === c.phase) pips += 1;
    addPips(run, pips);
  }
  if (!def.noFlip) {
    c.phase = c.phase === 'solar' ? 'lunar' : 'solar';
    fx(run, { kind: 'phase', phase: c.phase });
  }
  checkCombatEnd(run);
  return true;
}

function foeActs(run, foe) {
  const c = run.combat;
  const move = foeIntent(foe);
  foe.block = 0;
  foe.moveIdx += 1;
  fx(run, { kind: 'foe-move', uid: foe.uid, label: move.label });
  const hit = (dmg) => damagePlayer(run, dmg + foe.strength, move.label);
  if (move.kind === 'attack') hit(move.dmg);
  else if (move.kind === 'multi') for (let i = 0; i < move.hits && run.hp > 0; i++) hit(move.dmg);
  else if (move.kind === 'guard') {
    foe.block += move.block;
    hit(move.dmg);
  } else if (move.kind === 'curse') {
    c.discard.push(makeCard('barnacle'));
    c.message = `${foe.name} shuffles a Barnacle into your discard!`;
    fx(run, { kind: 'curse' });
  } else if (move.kind === 'charge') {
    foe.strength += move.strength;
    c.message = `${foe.name} charges pressure (+${move.strength} power)!`;
  } else if (move.kind === 'sweep') {
    if (foe.phaseShifted) {
      hit(7);
      if (run.hp > 0) hit(7);
    } else hit(move.dmg);
    c.discard.push(makeCard('barnacle'));
  } else if (move.kind === 'overclock') {
    foe.block += move.block;
    foe.strength += move.strength;
    c.message = 'The Foundry Heart overclocks: armored and stronger.';
  }
}

export function endTurn(run) {
  const c = run.combat;
  if (!c || c.over) return;
  const kept = c.retain && c.hand.length ? [c.hand[c.hand.length - 1]] : [];
  c.discard.push(...c.hand.filter((card) => !kept.includes(card)));
  c.hand = kept;
  c.retain = false;
  for (const foe of c.foes.filter((f) => f.hp > 0)) {
    foeActs(run, foe);
    if (run.hp <= 0) return;
  }
  c.foes = c.foes.filter((f) => f.hp > 0);
  startPlayerTurn(run);
  c.message = `Turn ${c.turn}: the pendulum rests ${c.phase === 'solar' ? 'SOLAR ☀' : 'LUNAR ☾'}.`;
}

function checkCombatEnd(run) {
  const c = run.combat;
  if (c.over || run.hp <= 0) return;
  c.foes = c.foes.filter((f) => f.hp > 0);
  if (c.foes.length) return;
  c.over = true;
  const node = c.node;
  node.done = true;
  run.stats.rooms += 1;
  if (run.relics.includes('heart') && c.block === 0) heal(run, 4);
  if (node.type === 'boss') {
    run.result = 'win';
    run.phase = 'end';
    fx(run, { kind: 'win' });
    return;
  }
  const gold = node.type === 'elite' ? run.rng.int(32, 40) : run.rng.int(15, 24);
  gainGold(run, gold);
  const relic = node.type === 'elite' ? randomRelic(run) : null;
  run.reward = {
    gold,
    relic,
    choices: draftChoices(run.rng, 3),
    elite: node.type === 'elite',
  };
  run.phase = 'reward';
  fx(run, { kind: 'gold', amount: gold });
}
