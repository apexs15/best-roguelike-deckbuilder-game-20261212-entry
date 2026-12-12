// Boot and input: owns the run, routes clicks and keys to the rules, renders
// the current screen, and turns combat's queued visual events into floating
// damage numbers, shakes and synthesized sounds. Also stages the four
// screenshot scenes (?shot=combat|map|reward|boss) from real game states.

import { CARDS, draftChoices, makeCard } from './data-cards.js';
import { EVENTS, RELICS } from './data-foes.js';
import { endTurn, playCard, startCombat } from './combat.js';
import { availableNodes, gainGold, heal, newRun, nodeById, randomRelic } from './state.js';
import { hudHtml } from './render-hud.js';
import { combatHtml } from './render-combat.js';
import { mapHtml } from './render-map.js';
import {
  deckModalHtml, endHtml, eventHtml, pickCardHtml, restHtml, rewardHtml, shopHtml, titleHtml,
} from './render-screens.js';
import { isMuted, setMuted, sfx } from './audio.js';

const app = document.getElementById('app');
const stage = document.getElementById('stage');
const fxLayer = document.getElementById('fx-layer');
const params = new URLSearchParams(location.search);

let run = newRun(params.get('seed') || 'astrolabe-1');
const ui = {
  selectedCard: null,
  modal: null,
  pickMode: null,
  pickReturn: null,
  muted: false,
  forceCombat: false,
};

function fitStage() {
  const scale = Math.min(innerWidth / 1280, innerHeight / 720);
  stage.style.transform = `scale(${scale})`;
}
addEventListener('resize', fitStage);
fitStage();

function screenHtml() {
  if (ui.forceCombat && run.combat) return combatHtml(run, ui);
  switch (run.phase) {
    case 'title': return titleHtml(run);
    case 'map': return mapHtml(run);
    case 'combat': return combatHtml(run, ui);
    case 'reward': return rewardHtml(run);
    case 'shop': return shopHtml(run);
    case 'rest': return restHtml(run);
    case 'event': return eventHtml(run);
    case 'pick': return pickCardHtml(run, ui.pickMode);
    case 'end': return endHtml(run);
    default: return mapHtml(run);
  }
}

function render() {
  const modal = ui.modal === 'map'
    ? `<div class="modal-backdrop" data-action="close-modal"><div class="modal">${mapHtml(run, { readOnly: true })}<button type="button" class="big-btn" data-action="close-modal">Close ✕</button></div></div>`
    : ui.modal
      ? deckModalHtml(ui.modal.title, ui.modal.cards)
      : '';
  app.innerHTML = (run.phase === 'title' ? '' : hudHtml(run, ui)) + screenHtml() + modal;
}

function stagePoint(selector) {
  const el = stage.querySelector(selector);
  if (!el) return { x: 640, y: 300 };
  const stageRect = stage.getBoundingClientRect();
  const rect = el.getBoundingClientRect();
  const scale = stageRect.width / 1280;
  return {
    x: (rect.left + rect.width / 2 - stageRect.left) / scale,
    y: (rect.top + rect.height / 3 - stageRect.top) / scale,
  };
}

function floatText(text, selector, cls = '', dx = 0) {
  const pos = stagePoint(selector);
  const el = document.createElement('div');
  el.className = `float-num ${cls}`;
  el.textContent = text;
  el.style.left = `${pos.x + dx}px`;
  el.style.top = `${pos.y}px`;
  fxLayer.appendChild(el);
  setTimeout(() => el.remove(), 1250);
}

function shakeEl(selector, cls = 'shake') {
  const el = stage.querySelector(selector);
  if (!el) return;
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
}

const foeSel = (uid) => `.foe[data-arg="${uid}"]`;

function drainFx(events) {
  events.forEach((event, i) => {
    setTimeout(() => {
      if (event.kind === 'foe-hit') {
        floatText(event.amount ? `-${event.amount}${event.label ? ' ' + event.label : ''}` : 'BLOCKED',
          foeSel(event.uid), event.amount >= 18 ? '' : 'small');
        shakeEl(foeSel(event.uid));
        shakeEl(`${foeSel(event.uid)} .foe-art`, 'flash-red');
        sfx(event.amount ? 'hit' : 'block');
      } else if (event.kind === 'player-hit') {
        floatText(event.amount ? `-${event.amount}` : 'BLOCKED', '.hero-zone', event.amount ? 'hurt' : 'good small');
        shakeEl('.hero-zone');
        sfx(event.amount ? 'hurt' : 'block');
      } else if (event.kind === 'block') {
        floatText(`🛡 +${event.amount}`, '.hero-zone', 'good small');
        sfx('block');
      } else if (event.kind === 'surge') {
        floatText('✦ SURGE ✦', '.pendulum-wrap', '');
        sfx('surge');
      } else if (event.kind === 'crack' || event.kind === 'crack-all') {
        floatText('❄ FRACTURE', event.uid ? foeSel(event.uid) : '.foe-zone', 'good small');
        sfx('crack');
      } else if (event.kind === 'shatter') {
        floatText('💥 SHATTER!', foeSel(event.uid), '');
        sfx('shatter');
      } else if (event.kind === 'foe-down') {
        floatText(`${event.name} down!`, '.foe-zone', 'good');
        sfx('bell');
      } else if (event.kind === 'boss-shift') {
        floatText('SHATTERED GLASS MODE', foeSel(event.uid), 'hurt');
        sfx('shatter');
      } else if (event.kind === 'curse') {
        floatText('🌀 BARNACLE!', '.piles-left', 'hurt small');
        sfx('crack');
      } else if (event.kind === 'play') {
        sfx('card');
      } else if (event.kind === 'gold') {
        sfx('gold');
      } else if (event.kind === 'win') {
        sfx('win');
      } else if (event.kind === 'lose') {
        sfx('lose');
      }
    }, i * 150);
  });
}

function afterCombatAction() {
  const events = run.combat ? run.combat.fx.splice(0) : [];
  ui.selectedCard = null;
  if ((run.phase === 'reward' || run.phase === 'end') && events.length) {
    ui.forceCombat = true;
    render();
    drainFx(events);
    setTimeout(() => {
      ui.forceCombat = false;
      render();
    }, 650 + events.length * 150);
  } else {
    render();
    drainFx(events);
  }
}

function completeNode() {
  const node = nodeById(run, run.at);
  if (node && !node.done) {
    node.done = true;
    run.stats.rooms += 1;
  }
}

function makeShop() {
  const cardIds = draftChoices(run.rng, 3);
  const relicPool = Object.keys(RELICS).filter((id) => id !== 'compass' && !run.relics.includes(id));
  run.shop = {
    cards: cardIds.map((id) => ({ id, price: run.rng.int(45, 65), sold: false })),
    relics: run.rng.sample(relicPool, Math.min(2, relicPool.length))
      .map((id) => ({ id, price: run.rng.int(110, 140), sold: false })),
    removed: false,
  };
}

function enterNode(id) {
  const node = nodeById(run, id);
  if (!node || !availableNodes(run).some((n) => n.id === id)) return;
  run.at = id;
  run.banner = '';
  if (node.type === 'fight' || node.type === 'elite' || node.type === 'boss') {
    startCombat(run, node);
    sfx(node.type === 'boss' ? 'bell' : 'card');
  } else if (node.type === 'rest') {
    run.phase = 'rest';
  } else if (node.type === 'shop') {
    makeShop();
    run.phase = 'shop';
  } else if (node.type === 'event') {
    run.event = run.rng.pick(EVENTS);
    run.phase = 'event';
  }
  render();
}

function applyEventChoice(index) {
  const event = run.event;
  let outcome = '';
  if (event.id === 'archive' && index === 0) {
    run.hp = Math.max(1, run.hp - 8);
    const relic = randomRelic(run);
    if (relic) outcome = `The chart drinks, then glows: you gain ${RELICS[relic].name}.`;
    else { gainGold(run, 70); outcome = 'No relic answers, but the chart is lined with gold: +70.'; }
  } else if (event.id === 'archive') {
    gainGold(run, 45);
    run.deck.push(makeCard('barnacle'));
    outcome = 'Copied margins, heavy pockets: +45 gold and a Barnacle curse joins your deck.';
  } else if (event.id === 'furnace' && index === 0) {
    const plain = run.deck.filter((c) => !c.up && c.id !== 'barnacle');
    if (plain.length) {
      const card = run.rng.pick(plain);
      card.up = true;
      outcome = `The furnace sighs and tempers your ${CARDS[card.id].name}+.`;
    } else outcome = 'Every card already gleams. The furnace sleeps on.';
  } else if (event.id === 'furnace') {
    if (run.deck.length > 5) {
      const [gone] = run.deck.splice(run.rng.int(0, run.deck.length - 1), 1);
      outcome = `It eats your ${CARDS[gone.id].name} and belches 30 gold.`;
      gainGold(run, 30);
    } else outcome = 'Your deck is too thin to feed it.';
  } else if (event.id === 'bell' && index === 0) {
    heal(run, 14);
    run.ambushElite = true;
    outcome = 'Warm pressure mends your hull (+14 HP) — but something heard the bell. Your next fight is an elite ambush!';
  } else {
    gainGold(run, 60);
    outcome = 'You siphon the stored pressure and sell it on: +60 gold.';
  }
  run.banner = outcome;
  run.event = { ...event, choices: [], outcome };
  sfx('gold');
  render();
}

function tryPlayCard(index, targetUid) {
  const c = run.combat;
  const card = c.hand[index];
  if (!card) return;
  const def = CARDS[card.id];
  if (def.cost > c.energy) {
    c.message = `Not enough Energy for ${def.name} (needs ${def.cost}).`;
    render();
    shakeEl('.energy-orb');
    return;
  }
  if (def.target === 'enemy' && targetUid === undefined
    && c.foes.filter((f) => f.hp > 0).length > 1 && ui.selectedCard !== index) {
    ui.selectedCard = index;
    render();
    return;
  }
  if (ui.selectedCard === index && targetUid === undefined
    && def.target === 'enemy' && c.foes.filter((f) => f.hp > 0).length > 1) {
    ui.selectedCard = null;
    render();
    return;
  }
  playCard(run, index, targetUid);
  afterCombatAction();
}

const actions = {
  'start-run': () => {
    const seedInput = document.getElementById('seed-input');
    const seed = seedInput && seedInput.value.trim() ? seedInput.value.trim() : run.seed;
    run = newRun(seed);
    run.phase = 'map';
    sfx('bell');
    render();
  },
  'enter-node': (arg) => enterNode(arg),
  'play-card': (arg) => tryPlayCard(Number(arg)),
  'target-foe': (arg) => {
    if (ui.selectedCard !== null) tryPlayCard(ui.selectedCard, Number(arg));
  },
  'end-turn': () => {
    endTurn(run);
    afterCombatAction();
  },
  'draft-card': (arg) => {
    run.deck.push(makeCard(run.reward.choices[Number(arg)]));
    run.reward = null;
    run.phase = 'map';
    sfx('card');
    render();
  },
  'skip-draft': () => {
    gainGold(run, 10);
    run.reward = null;
    run.phase = 'map';
    sfx('gold');
    render();
  },
  'buy-card': (arg) => {
    const item = run.shop.cards[Number(arg)];
    if (!item || item.sold || run.gold < item.price) return;
    run.gold -= item.price;
    item.sold = true;
    run.deck.push(makeCard(item.id));
    sfx('gold');
    render();
  },
  'buy-relic': (arg) => {
    const item = run.shop.relics[Number(arg)];
    if (!item || item.sold || run.gold < item.price) return;
    run.gold -= item.price;
    item.sold = true;
    run.relics.push(item.id);
    sfx('gold');
    render();
  },
  'shop-remove': () => {
    if (run.shop.removed || run.gold < 50) return;
    ui.pickMode = 'melt';
    ui.pickReturn = 'shop';
    run.phase = 'pick';
    render();
  },
  'leave-room': () => {
    completeNode();
    run.phase = 'map';
    render();
  },
  'rest-heal': () => {
    heal(run, Math.round(run.maxHp * 0.3));
    completeNode();
    run.phase = 'map';
    sfx('gold');
    render();
  },
  'rest-temper': () => {
    ui.pickMode = 'temper';
    ui.pickReturn = 'rest';
    run.phase = 'pick';
    render();
  },
  'rest-melt': () => {
    ui.pickMode = 'melt';
    ui.pickReturn = 'rest';
    run.phase = 'pick';
    render();
  },
  'pick-card': (arg) => {
    const index = Number(arg);
    if (ui.pickMode === 'temper') {
      if (run.deck[index].up) return;
      run.deck[index].up = true;
      completeNode();
      run.phase = 'map';
    } else if (ui.pickReturn === 'shop') {
      run.gold -= 50;
      run.shop.removed = true;
      run.deck.splice(index, 1);
      run.phase = 'shop';
    } else {
      run.deck.splice(index, 1);
      completeNode();
      run.phase = 'map';
    }
    ui.pickMode = null;
    ui.pickReturn = null;
    sfx('shatter');
    render();
  },
  'cancel-pick': () => {
    run.phase = ui.pickReturn || 'map';
    ui.pickMode = null;
    ui.pickReturn = null;
    render();
  },
  'event-choice': (arg) => applyEventChoice(Number(arg)),
  'event-continue': () => {
    completeNode();
    run.banner = '';
    run.phase = 'map';
    render();
  },
  'view-deck': () => {
    ui.modal = { title: 'Your Deck', cards: [...run.deck] };
    render();
  },
  'view-draw': () => {
    ui.modal = { title: 'Draw Pile', cards: [...run.combat.drawPile] };
    render();
  },
  'view-discard': () => {
    ui.modal = { title: 'Discard Pile', cards: [...run.combat.discard] };
    render();
  },
  'view-burn': () => {
    ui.modal = { title: 'Burn Pile', cards: [...run.combat.burnPile] };
    render();
  },
  'view-map': () => {
    ui.modal = 'map';
    render();
  },
  'close-modal': () => {
    ui.modal = null;
    render();
  },
  'toggle-mute': () => {
    ui.muted = !isMuted();
    setMuted(ui.muted);
    render();
  },
  'restart-same': () => {
    run = newRun(run.seed);
    run.phase = 'map';
    render();
  },
  'restart-new': () => {
    run = newRun(`descent-${Math.floor(Math.random() * 99999)}`);
    run.phase = 'map';
    render();
  },
};

app.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el || el.disabled) return;
  const action = actions[el.dataset.action];
  if (action) action(el.dataset.arg);
});

addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    ui.modal = null;
    ui.selectedCard = null;
    render();
    return;
  }
  if (run.phase !== 'combat' || ui.modal) return;
  if (event.key >= '1' && event.key <= '8') tryPlayCard(Number(event.key) - 1);
  else if (event.key === 'e' || event.key === 'E' || event.key === ' ') {
    event.preventDefault();
    actions['end-turn']();
  }
});

// ---- screenshot staging: real states, arranged at their most readable ----
function stageShot(kind) {
  run = newRun(params.get('seed') || 'astrolabe-7');
  run.gold = 128;
  run.hp = 47;
  run.relics = ['compass', 'lens', 'stylus'];
  run.deck = [
    ...run.deck,
    makeCard('prism'), makeCard('crack', true), makeCard('shatter'), makeCard('gyro'),
  ];
  if (kind === 'map') {
    // Walk a golden road to depth 5 so the chart shows done, here and open.
    let node = run.map[0][1];
    for (let depth = 0; depth < 4; depth++) {
      node.done = true;
      run.at = node.id;
      const options = node.next.map((id) => nodeById(run, id));
      options.sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node = options[0];
    }
    run.at = node.id;
    node.done = true;
    run.phase = 'map';
  } else if (kind === 'reward') {
    run.at = run.map[4][1].id;
    run.reward = { gold: 36, relic: 'monocle', choices: ['shatter', 'spin', 'anchor'], elite: true };
    run.relics.push('monocle');
    run.phase = 'reward';
  } else {
    const boss = kind === 'boss';
    const node = boss ? run.map[9][0] : { ...run.map[3][1], type: 'fight', row: 3 };
    run.at = boss ? run.map[9][0].id : run.map[3][1].id;
    startCombat(run, node);
    const c = run.combat;
    if (boss) {
      const foe = c.foes[0];
      foe.hp = 68;
      foe.fracture = 6;
      foe.phaseShifted = true;
      foe.strength = 2;
      foe.moveIdx = 2;
      c.hand = [makeCard('shatter'), makeCard('strike', true), makeCard('anchor'), makeCard('harmonic'), makeCard('ward')];
      c.phase = 'solar';
      c.pips = 3;
      c.surgeReady = true;
      c.energy = 3;
      c.block = 8;
      c.message = 'SURGE ready — Shatter the cracked Heart before the Boiler Slam lands!';
    } else {
      c.foes[0].hp = Math.round(c.foes[0].maxHp * 0.55);
      c.foes[0].fracture = 5;
      if (!c.foes[1]) {
        // Stage a second telegraphing foe so the cover shows target choice.
        c.foes.push({
          ...c.foes[0],
          uid: 9999,
          name: 'Eel-Lamp',
          kind: 'eel',
          hue: '#2ec4b6',
          hp: 21,
          maxHp: 28,
          block: 6,
          fracture: 2,
          strength: 0,
          moveIdx: 0,
          moves: [{ kind: 'curse', label: 'Silt Curse' }],
          isBoss: false,
        });
      } else c.foes[1].block = 6;
      c.hand = [makeCard('shatter'), makeCard('strike', true), makeCard('ward'), makeCard('prism'), makeCard('harmonic')];
      c.phase = 'solar';
      c.pips = 3;
      c.energy = 3;
      c.block = 9;
      c.message = 'One pip from Surge — and that Fracture is begging to Shatter.';
    }
    c.turn = boss ? 6 : 3;
    c.fx = [];
  }
  render();
  if (kind === 'combat' || kind === 'boss') {
    setTimeout(() => {
      floatText('-24!', '.foe', '', 104);
      floatText('🛡 +9', '.hero-zone', 'good small', 30);
    }, 350);
  }
}

const shot = params.get('shot');
if (shot) stageShot(shot);
else render();
