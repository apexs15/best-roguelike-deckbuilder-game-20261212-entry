// The card pool. Every card belongs to a phase: playing it while the pendulum
// rests in its own phase earns the printed bonus and a Resonance pip, and the
// pendulum swings to the other phase after each card. Text lines are functions
// of v(), the tempering scaler, so an upgraded card prints its real numbers.

export const CARDS = {
  strike: {
    name: 'Brass Strike', cost: 1, phase: 'solar', type: 'attack', target: 'enemy', icon: 'sun',
    lines: (v) => [`Deal ${v(6)} damage.`, `Solar: +${v(3)} damage.`],
  },
  ward: {
    name: 'Tide Ward', cost: 1, phase: 'lunar', type: 'skill', target: 'none', icon: 'moon',
    lines: (v) => [`Gain ${v(5)} Block.`, `Lunar: +${v(3)} Block.`],
  },
  shift: {
    name: 'Phase Shift', cost: 0, phase: 'any', type: 'skill', target: 'none', icon: 'pendulum', noFlip: true,
    lines: () => ['Flip the pendulum.', 'Draw 1 card.'],
  },
  prism: {
    name: 'Prism Bolt', cost: 1, phase: 'solar', type: 'attack', target: 'enemy', icon: 'prism', rarity: 'common',
    lines: (v) => [`Deal ${v(7)} damage.`, 'Solar: +1 extra pip.'],
  },
  gyro: {
    name: 'Gyroscope', cost: 1, phase: 'lunar', type: 'skill', target: 'none', icon: 'gyro', rarity: 'common',
    lines: (v) => [`Gain ${v(6)} Block.`, 'Lunar: +1 pip, retain a card.'],
  },
  harmonic: {
    name: 'Harmonic Pulse', cost: 0, phase: 'any', type: 'skill', target: 'none', icon: 'pulse', rarity: 'uncommon', burn: true,
    lines: () => ['Gain 2 Resonance pips.', 'Burn this card.'],
  },
  spin: {
    name: 'Astrolabe Spin', cost: 2, phase: 'any', type: 'attack', target: 'enemy', icon: 'rings', rarity: 'rare', noFlip: true,
    lines: (v) => [`Deal ${v(10)}, gain ${v(8)} Block.`, 'Pendulum stays put.'],
  },
  crack: {
    name: 'Hairline Crack', cost: 1, phase: 'lunar', type: 'attack', target: 'enemy', icon: 'crack', rarity: 'common',
    lines: (v) => [`Deal ${v(4)} damage.`, `Apply ${v(3)} Fracture. Lunar: +1.`],
  },
  vitriol: {
    name: 'Vitriol Lance', cost: 1, phase: 'lunar', type: 'skill', target: 'enemy', icon: 'lance', rarity: 'uncommon',
    lines: (v) => [`Apply ${v(4)} Fracture.`, `Lunar: apply ${v(6)} instead.`],
  },
  shatter: {
    name: 'Shatter Strike', cost: 2, phase: 'solar', type: 'attack', target: 'enemy', icon: 'shatter', rarity: 'rare',
    lines: (v) => [`Deal ${v(8)}, detonate Fracture ×3.`, 'Kill: refund 1 Energy.'],
  },
  tectonic: {
    name: 'Tectonic Ring', cost: 1, phase: 'solar', type: 'attack', target: 'all', icon: 'ring', rarity: 'common',
    lines: (v) => [`Deal ${v(5)} damage and apply`, `${v(2)} Fracture to ALL enemies.`],
  },
  kiln: {
    name: 'Kiln Furnace', cost: 1, phase: 'lunar', type: 'skill', target: 'none', icon: 'flame', rarity: 'common',
    lines: (v) => ['Burn a random card in hand.', `Gain 2 Energy and ${v(5)} Block.`],
  },
  cinder: {
    name: 'Cinder Volley', cost: 1, phase: 'solar', type: 'attack', target: 'enemy', icon: 'cinder', rarity: 'uncommon',
    lines: (v) => [`Deal ${v(3)} damage, +4 for`, 'each card in your Burn pile.'],
  },
  recoil: {
    name: 'Glass Recoil', cost: 1, phase: 'any', type: 'skill', target: 'none', icon: 'recoil', rarity: 'common',
    lines: () => ['Draw 3 cards, discard 1.', 'Solar: attacks +2 this turn.'],
  },
  anchor: {
    name: 'Aether Anchor', cost: 2, phase: 'lunar', type: 'skill', target: 'none', icon: 'anchor', rarity: 'uncommon',
    lines: (v) => [`Gain ${v(14)} Block.`, 'Next turn: +1 Energy, +1 pip.'],
  },
  barnacle: {
    name: 'Barnacle', cost: 1, phase: 'curse', type: 'curse', target: 'none', icon: 'barnacle', burn: true,
    lines: () => ['A clinging curse.', 'Burn this card.'],
  },
};

export const STARTER_DECK = [
  'strike', 'strike', 'strike', 'strike',
  'ward', 'ward', 'ward', 'ward',
  'shift', 'shift',
];

export const DRAFT_POOL = Object.keys(CARDS).filter((id) => CARDS[id].rarity);

// A card in a deck or hand: its definition id plus whether a kiln tempered it.
export function makeCard(id, upgraded = false) {
  return { id, up: upgraded };
}

// Tempering raises every printed number by about a third.
export function scaler(card) {
  return (n) => (card.up ? Math.round(n * 1.35) : n);
}

export function draftChoices(rng, count = 3) {
  const weighted = [];
  for (const id of DRAFT_POOL) {
    const weight = CARDS[id].rarity === 'rare' ? 1 : CARDS[id].rarity === 'uncommon' ? 2 : 3;
    for (let i = 0; i < weight; i++) weighted.push(id);
  }
  const chosen = [];
  while (chosen.length < count) {
    const id = rng.pick(weighted);
    if (!chosen.includes(id)) chosen.push(id);
  }
  return chosen;
}
