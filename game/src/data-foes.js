// Enemies, elites, the boss, relics and archive events. Each foe telegraphs
// its next move as an intent, cycling through a readable pattern so the player
// plans the hand around what is coming: a heavy hit, a curse, a charge.

export const FOES = {
  siltcrab: {
    name: 'Silt Crab', kind: 'crab', hp: [26, 32], hue: '#e07a5f',
    moves: [
      { kind: 'attack', dmg: 7, label: 'Pincer Snap' },
      { kind: 'guard', block: 6, dmg: 5, label: 'Bulwark Bash' },
      { kind: 'attack', dmg: 9, label: 'Crush' },
    ],
  },
  eellamp: {
    name: 'Eel-Lamp', kind: 'eel', hp: [22, 28], hue: '#2ec4b6',
    moves: [
      { kind: 'multi', dmg: 4, hits: 2, label: 'Twin Arc' },
      { kind: 'curse', label: 'Silt Curse' },
      { kind: 'multi', dmg: 3, hits: 3, label: 'Static Lash' },
    ],
  },
  kilnimp: {
    name: 'Kiln Imp', kind: 'imp', hp: [24, 30], hue: '#f4a261',
    moves: [
      { kind: 'charge', strength: 3, label: 'Pressure Charge' },
      { kind: 'attack', dmg: 11, label: 'Boiler Burst' },
      { kind: 'attack', dmg: 6, label: 'Cinder Toss' },
    ],
  },
  glassray: {
    name: 'Glass Ray', kind: 'ray', hp: [30, 38], hue: '#9db4ff',
    moves: [
      { kind: 'attack', dmg: 8, label: 'Wing Slice' },
      { kind: 'guard', block: 8, dmg: 4, label: 'Mirror Guard' },
      { kind: 'multi', dmg: 5, hits: 2, label: 'Shard Sweep' },
    ],
  },
  belldiver: {
    name: 'Drowned Belldiver', kind: 'diver', hp: [36, 44], hue: '#c9a86a',
    moves: [
      { kind: 'curse', label: 'Barnacle Hymn' },
      { kind: 'attack', dmg: 10, label: 'Anchor Swing' },
      { kind: 'guard', block: 10, dmg: 6, label: 'Bell Shelter' },
    ],
  },
  coralbrute: {
    name: 'Coral Brute', kind: 'brute', hp: [44, 54], hue: '#e63946',
    moves: [
      { kind: 'attack', dmg: 12, label: 'Reef Slam' },
      { kind: 'charge', strength: 4, label: 'Tide Swell' },
      { kind: 'multi', dmg: 6, hits: 2, label: 'Double Breaker' },
    ],
  },
};

export const ELITES = {
  gildedmaw: {
    name: 'The Gilded Maw', kind: 'maw', hp: [72, 80], hue: '#ffd166',
    moves: [
      { kind: 'multi', dmg: 6, hits: 2, label: 'Gilded Bite' },
      { kind: 'guard', block: 12, dmg: 8, label: 'Vault Jaw' },
      { kind: 'attack', dmg: 16, label: 'Devour' },
    ],
  },
  porcelainsaint: {
    name: 'Porcelain Saint', kind: 'saint', hp: [66, 74], hue: '#f1fa8c',
    moves: [
      { kind: 'curse', label: 'Cracked Blessing' },
      { kind: 'attack', dmg: 13, label: 'Halo Guillotine' },
      { kind: 'charge', strength: 4, label: 'Kiln Prayer' },
      { kind: 'multi', dmg: 7, hits: 2, label: 'Twin Halos' },
    ],
  },
};

export const BOSS = {
  name: 'Chrono-Kraken, the Foundry Heart', kind: 'kraken', hp: [145, 145], hue: '#e63946',
  moves: [
    { kind: 'sweep', dmg: 10, label: 'Piston Sweep' },
    { kind: 'overclock', block: 12, strength: 2, label: 'Overclock' },
    { kind: 'attack', dmg: 18, label: 'Boiler Slam' },
  ],
};

export const RELICS = {
  compass: { name: 'Brass Compass', icon: 'compass', text: 'Every combat starts Solar with 1 pip filled.' },
  lens: { name: 'Seafoam Lens', icon: 'lens', text: 'Whenever Surge triggers, gain 5 Block.' },
  stylus: { name: 'Diamond Stylus', icon: 'stylus', text: 'Shatter detonates Fracture for 4 each instead of 3.' },
  tongs: { name: 'Kiln Tongs', icon: 'tongs', text: 'First card you Burn each combat: draw 1, deal 5 to a random enemy.' },
  pendulum: { name: 'Tidal Pendulum', icon: 'pendulum', text: 'Turn 1 of each combat: draw +2 cards, gain +1 Energy.' },
  heart: { name: 'Porcelain Heart', icon: 'heart', text: 'End a combat at 0 Block: heal 4 HP.' },
  monocle: { name: 'Cracked Monocle', icon: 'monocle', text: 'Enemies start every combat with 2 Fracture.' },
};

export const EVENTS = [
  {
    id: 'archive',
    title: 'The Sunken Archive',
    body: 'Waterlogged star-charts drift in a brass reading cage. One chart still glows, priced in blood and patience.',
    choices: [
      { label: 'Bleed on the chart', detail: 'Lose 8 HP. Gain a relic.' },
      { label: 'Copy the margins', detail: 'Gain 45 gold. Take a Barnacle curse.' },
    ],
  },
  {
    id: 'furnace',
    title: 'A Sleeping Furnace',
    body: 'The kiln breathes in its sleep, coals arranged like a held note. It could temper your deck — or eat part of it.',
    choices: [
      { label: 'Wake it gently', detail: 'Temper a random card.' },
      { label: 'Feed it a card', detail: 'Remove a random card. Gain 30 gold.' },
    ],
  },
  {
    id: 'bell',
    title: 'The Listening Bell',
    body: 'A diving bell hangs in black water, humming with stored pressure. Ring it, and something answers.',
    choices: [
      { label: 'Ring the bell', detail: 'Heal 14 HP. The next fight is an elite ambush.' },
      { label: 'Siphon the pressure', detail: 'Gain 60 gold.' },
    ],
  },
];

export function intentText(move, strength = 0, phaseShifted = false) {
  if (!move) return '';
  if (move.kind === 'attack') return `⚔ ${move.dmg + strength}`;
  if (move.kind === 'multi') return `⚔ ${move.dmg + strength}×${move.hits}`;
  if (move.kind === 'guard') return `🛡 ${move.block} · ⚔ ${move.dmg + strength}`;
  if (move.kind === 'curse') return '🌀 Curse';
  if (move.kind === 'charge') return `▲ +${move.strength} power`;
  if (move.kind === 'sweep') return phaseShifted ? `⚔ ${7 + strength}×2 · 🌀` : `⚔ ${move.dmg + strength} · 🌀`;
  if (move.kind === 'overclock') return `🛡 ${move.block} · ▲ +${move.strength}`;
  return move.label;
}
