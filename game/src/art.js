// Original procedural art: concentric astrolabe rings, stained-glass geometry
// and glowing fracture cracks, drawn as inline SVG so the game ships no images.

const BRASS = '#d4a373';
const SEAFOAM = '#2ec4b6';
const AMBER = '#f4a261';
const CRIMSON = '#e63946';

function rings(cx, cy, radii, color, opacity = 0.5) {
  return radii
    .map((r, i) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${color}" stroke-width="${i % 2 ? 1.4 : 2.6}" opacity="${opacity}" stroke-dasharray="${i % 2 ? '5 7' : 'none'}"/>`)
    .join('');
}

function eye(cx, cy, r, color) {
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#0b1021"/><circle cx="${cx}" cy="${cy}" r="${r * 0.45}" fill="${color}"/>`;
}

export function heroArt() {
  return `<svg viewBox="0 0 200 220" class="art-svg" aria-label="Brass diving automaton">
    ${rings(100, 92, [86, 70, 54], BRASS, 0.35)}
    <circle cx="100" cy="78" r="42" fill="#1b2a4a" stroke="${BRASS}" stroke-width="5"/>
    <circle cx="100" cy="78" r="30" fill="#0e3a45" stroke="${SEAFOAM}" stroke-width="2.5"/>
    ${eye(86, 74, 7, AMBER)}${eye(114, 74, 7, AMBER)}
    <path d="M84 96 Q100 106 116 96" fill="none" stroke="${SEAFOAM}" stroke-width="3" stroke-linecap="round"/>
    <path d="M58 122 L142 122 L154 196 L46 196 Z" fill="#24365e" stroke="${BRASS}" stroke-width="4"/>
    <circle cx="100" cy="152" r="20" fill="#0b1021" stroke="${AMBER}" stroke-width="3.5"/>
    <path d="M100 136 L108 152 L100 168 L92 152 Z" fill="${AMBER}"/>
    <path d="M52 132 Q22 150 30 184" fill="none" stroke="${BRASS}" stroke-width="9" stroke-linecap="round"/>
    <path d="M148 132 Q180 116 172 84" fill="none" stroke="${BRASS}" stroke-width="9" stroke-linecap="round"/>
    <circle cx="172" cy="78" r="13" fill="#0e3a45" stroke="${SEAFOAM}" stroke-width="3"/>
    <circle cx="172" cy="78" r="5" fill="${SEAFOAM}"/>
    <path d="M70 196 L64 214 M130 196 L136 214" stroke="${BRASS}" stroke-width="10" stroke-linecap="round"/>
  </svg>`;
}

const FOE_BODIES = {
  crab: (c) => `<ellipse cx="100" cy="118" rx="58" ry="40" fill="#2a1e3f" stroke="${c}" stroke-width="5"/>
    <path d="M48 96 Q14 70 26 40 Q52 34 58 66" fill="#2a1e3f" stroke="${c}" stroke-width="5"/>
    <path d="M152 96 Q186 70 174 40 Q148 34 142 66" fill="#2a1e3f" stroke="${c}" stroke-width="5"/>
    <path d="M52 148 L26 182 M74 154 L58 190 M148 148 L174 182 M126 154 L142 190" stroke="${c}" stroke-width="7" stroke-linecap="round"/>
    ${eye(82, 104, 8, c)}${eye(118, 104, 8, c)}
    <path d="M78 132 Q100 120 122 132" fill="none" stroke="${c}" stroke-width="4"/>`,
  eel: (c) => `<path d="M30 168 Q70 96 104 138 Q136 178 150 92 Q158 48 128 34" fill="none" stroke="${c}" stroke-width="17" stroke-linecap="round"/>
    <path d="M30 168 Q70 96 104 138 Q136 178 150 92" fill="none" stroke="#0e3a45" stroke-width="7" stroke-linecap="round"/>
    <circle cx="126" cy="36" r="17" fill="#123" stroke="${c}" stroke-width="4"/>
    <circle cx="126" cy="36" r="8" fill="${AMBER}"/>
    ${eye(112, 62, 6, c)}
    <path d="M60 128 l-16 -12 M92 132 l-6 -20 M132 140 l8 -20" stroke="${c}" stroke-width="4" stroke-linecap="round"/>`,
  imp: (c) => `<path d="M100 34 L142 92 L128 168 L72 168 L58 92 Z" fill="#331d2e" stroke="${c}" stroke-width="5"/>
    <path d="M66 52 Q44 22 30 34 Q44 58 62 70 M134 52 Q156 22 170 34 Q156 58 138 70" fill="none" stroke="${c}" stroke-width="6"/>
    ${eye(84, 96, 8, AMBER)}${eye(116, 96, 8, AMBER)}
    <path d="M78 130 Q100 146 122 130 L114 142 L104 132 L94 142 L84 132 Z" fill="${AMBER}"/>
    <circle cx="100" cy="168" r="10" fill="${CRIMSON}"/>`,
  ray: (c) => `<path d="M100 52 Q178 76 188 118 Q140 104 116 132 L100 196 L84 132 Q60 104 12 118 Q22 76 100 52 Z" fill="#1d2b52" stroke="${c}" stroke-width="5"/>
    ${eye(84, 96, 7, c)}${eye(116, 96, 7, c)}
    <path d="M40 108 Q100 84 160 108" fill="none" stroke="${c}" stroke-width="3" opacity="0.7"/>
    <path d="M100 132 L100 196" stroke="${c}" stroke-width="4"/>`,
  diver: (c) => `<circle cx="100" cy="72" r="40" fill="#26304d" stroke="${c}" stroke-width="6"/>
    <circle cx="100" cy="72" r="24" fill="#0a1428" stroke="${SEAFOAM}" stroke-width="3"/>
    ${eye(100, 70, 9, SEAFOAM)}
    <path d="M62 112 L138 112 L148 190 L52 190 Z" fill="#2e3a5c" stroke="${c}" stroke-width="5"/>
    <path d="M58 128 Q24 146 34 180 M142 128 Q176 146 166 180" fill="none" stroke="${c}" stroke-width="9" stroke-linecap="round"/>
    <circle cx="100" cy="148" r="13" fill="none" stroke="${AMBER}" stroke-width="4"/>`,
  brute: (c) => `<path d="M52 190 L46 104 Q50 52 100 46 Q150 52 154 104 L148 190 Z" fill="#33203a" stroke="${c}" stroke-width="6"/>
    <path d="M60 66 L44 30 M84 54 L78 18 M118 54 L126 18 M142 68 L160 34" stroke="${c}" stroke-width="8" stroke-linecap="round"/>
    ${eye(80, 102, 9, AMBER)}${eye(120, 102, 9, AMBER)}
    <path d="M70 142 Q100 126 130 142 L120 156 L108 144 L96 156 L84 144 Z" fill="#f1faee"/>
    <path d="M50 140 Q18 156 28 190 M150 140 Q182 156 172 190" fill="none" stroke="${c}" stroke-width="11" stroke-linecap="round"/>`,
  maw: (c) => `<circle cx="100" cy="104" r="72" fill="#2b2140" stroke="${c}" stroke-width="7"/>
    <circle cx="100" cy="104" r="48" fill="#12081f" stroke="${CRIMSON}" stroke-width="4"/>
    ${Array.from({ length: 12 }, (_, i) => {
      const a = (i / 12) * Math.PI * 2;
      const x1 = 100 + Math.cos(a) * 48, y1 = 104 + Math.sin(a) * 48;
      const x2 = 100 + Math.cos(a) * 30, y2 = 104 + Math.sin(a) * 30;
      return `<path d="M${x1.toFixed(0)} ${y1.toFixed(0)} L${x2.toFixed(0)} ${y2.toFixed(0)}" stroke="#f1faee" stroke-width="6" stroke-linecap="round"/>`;
    }).join('')}
    ${eye(66, 40, 8, c)}${eye(134, 40, 8, c)}`,
  saint: (c) => `<circle cx="100" cy="44" r="30" fill="none" stroke="${c}" stroke-width="6"/>
    <path d="M100 66 L140 118 L128 196 L72 196 L60 118 Z" fill="#2a2f4a" stroke="${c}" stroke-width="5"/>
    ${eye(86, 104, 7, CRIMSON)}${eye(114, 104, 7, CRIMSON)}
    <path d="M88 136 L112 136" stroke="${c}" stroke-width="4" stroke-linecap="round"/>
    <path d="M64 128 Q28 118 22 84 M136 128 Q172 118 178 84" fill="none" stroke="${c}" stroke-width="8" stroke-linecap="round"/>
    <path d="M100 150 L100 186 M86 166 L114 166" stroke="${AMBER}" stroke-width="5"/>`,
  kraken: (c) => `${rings(100, 96, [88, 72], BRASS, 0.45)}
    <path d="M100 30 L146 66 L138 128 L100 158 L62 128 L54 66 Z" fill="#3a1730" stroke="${c}" stroke-width="6"/>
    <circle cx="100" cy="96" r="30" fill="#160a24" stroke="${AMBER}" stroke-width="5"/>
    <path d="M100 74 L116 96 L100 120 L84 96 Z" fill="${CRIMSON}"/>
    ${eye(72, 62, 8, AMBER)}${eye(128, 62, 8, AMBER)}
    <path d="M58 128 Q18 150 34 192 Q52 206 58 178 M142 128 Q182 150 166 192 Q148 206 142 178" fill="none" stroke="${c}" stroke-width="13" stroke-linecap="round"/>
    <path d="M82 154 Q70 190 88 204 M118 154 Q130 190 112 204" fill="none" stroke="${BRASS}" stroke-width="10" stroke-linecap="round"/>`,
};

export function foeArt(kind, hue) {
  const body = FOE_BODIES[kind] || FOE_BODIES.crab;
  return `<svg viewBox="0 0 200 220" class="art-svg">${rings(100, 104, [92], hue, 0.28)}${body(hue)}</svg>`;
}

export function fractureCracks(stacks) {
  if (!stacks) return '';
  const lines = [
    'M100 40 L88 78 L104 104 L90 148',
    'M104 104 L140 92 L162 118',
    'M88 78 L52 66 L34 92',
    'M90 148 L58 172 M90 148 L124 178',
    'M100 40 L132 58',
  ].slice(0, Math.min(5, 1 + Math.ceil(stacks / 2)));
  return `<svg viewBox="0 0 200 220" class="cracks">${lines
    .map((d) => `<path d="${d}" fill="none" stroke="#aef3ff" stroke-width="3" stroke-linecap="round" opacity="0.9"/>`)
    .join('')}</svg>`;
}

const ICONS = {
  sun: `<circle cx="24" cy="24" r="10" fill="${AMBER}"/>${Array.from({ length: 8 }, (_, i) => {
    const a = (i / 8) * Math.PI * 2;
    return `<path d="M${24 + Math.cos(a) * 14} ${24 + Math.sin(a) * 14} L${24 + Math.cos(a) * 20} ${24 + Math.sin(a) * 20}" stroke="${AMBER}" stroke-width="3.4" stroke-linecap="round"/>`;
  }).join('')}`,
  moon: `<path d="M34 8 A17 17 0 1 0 34 40 A13 13 0 1 1 34 8Z" fill="${SEAFOAM}"/>`,
  pendulum: `<path d="M24 4 L24 30" stroke="${BRASS}" stroke-width="3"/><circle cx="24" cy="36" r="8" fill="${BRASS}"/><path d="M8 44 A18 18 0 0 0 40 44" fill="none" stroke="${SEAFOAM}" stroke-width="2.6"/>`,
  prism: `<path d="M24 6 L42 40 L6 40 Z" fill="none" stroke="${AMBER}" stroke-width="3.4"/><path d="M24 6 L24 40 M10 28 L38 28" stroke="${SEAFOAM}" stroke-width="2.6"/>`,
  gyro: `<circle cx="24" cy="24" r="17" fill="none" stroke="${SEAFOAM}" stroke-width="3.4"/><ellipse cx="24" cy="24" rx="17" ry="7" fill="none" stroke="${BRASS}" stroke-width="2.6"/><circle cx="24" cy="24" r="4.5" fill="${SEAFOAM}"/>`,
  pulse: `<path d="M4 24 L16 24 L21 12 L28 38 L33 24 L44 24" fill="none" stroke="${AMBER}" stroke-width="3.6" stroke-linejoin="round"/>`,
  rings: `<circle cx="24" cy="24" r="18" fill="none" stroke="${BRASS}" stroke-width="3.2"/><circle cx="24" cy="24" r="11" fill="none" stroke="${SEAFOAM}" stroke-width="2.6" stroke-dasharray="4 4"/><circle cx="24" cy="24" r="4" fill="${AMBER}"/>`,
  crack: `<path d="M26 4 L18 18 L28 26 L16 44 M28 26 L40 32 M18 18 L6 24" fill="none" stroke="#aef3ff" stroke-width="3.4" stroke-linecap="round"/>`,
  lance: `<path d="M8 42 L34 14 M34 14 L42 6 L40 20 L28 24 Z" fill="${SEAFOAM}"/>`,
  shatter: `<path d="M24 6 L30 20 L44 18 L34 28 L40 42 L24 34 L10 42 L15 28 L5 18 L19 20 Z" fill="${CRIMSON}"/>`,
  ring: `<circle cx="24" cy="24" r="16" fill="none" stroke="${AMBER}" stroke-width="5"/><circle cx="24" cy="24" r="6" fill="${CRIMSON}"/>`,
  flame: `<path d="M24 4 Q38 20 34 32 Q31 44 24 44 Q15 44 13 32 Q12 20 24 4Z" fill="${AMBER}"/><path d="M24 24 Q30 32 27 38 Q24 42 20 38 Q17 32 24 24Z" fill="${CRIMSON}"/>`,
  cinder: `<circle cx="15" cy="32" r="7" fill="${AMBER}"/><circle cx="30" cy="24" r="9" fill="${CRIMSON}"/><circle cx="36" cy="38" r="6" fill="${AMBER}"/>`,
  recoil: `<path d="M10 38 Q24 8 40 16 M40 16 L32 12 M40 16 L38 26" fill="none" stroke="${SEAFOAM}" stroke-width="3.6" stroke-linecap="round"/>`,
  anchor: `<circle cx="24" cy="10" r="5" fill="none" stroke="${BRASS}" stroke-width="3.2"/><path d="M24 15 L24 42 M10 30 Q12 44 24 44 Q36 44 38 30 M10 30 L6 38 M10 30 L18 32 M38 30 L42 38 M38 30 L30 32" fill="none" stroke="${BRASS}" stroke-width="3.4" stroke-linecap="round"/>`,
  barnacle: `<path d="M8 40 Q10 18 24 14 Q38 18 40 40 Z" fill="#5b7553" stroke="#2f4030" stroke-width="3"/><circle cx="24" cy="28" r="6" fill="#16241a"/>`,
  compass: `<circle cx="24" cy="24" r="18" fill="none" stroke="${BRASS}" stroke-width="3.4"/><path d="M24 10 L29 24 L24 38 L19 24 Z" fill="${AMBER}"/>`,
  lens: `<circle cx="24" cy="24" r="15" fill="none" stroke="${SEAFOAM}" stroke-width="4"/><path d="M14 18 Q24 10 34 18" fill="none" stroke="#aef3ff" stroke-width="3"/>`,
  stylus: `<path d="M12 40 L34 12 L40 18 L20 42 L10 44 Z" fill="#aef3ff"/>`,
  tongs: `<path d="M16 6 L22 34 M32 6 L26 34 M22 34 Q24 44 26 34" fill="none" stroke="${BRASS}" stroke-width="4" stroke-linecap="round"/>`,
  heart: `<path d="M24 42 Q6 28 10 16 Q14 6 24 14 Q34 6 38 16 Q42 28 24 42Z" fill="#f7ede2" stroke="${CRIMSON}" stroke-width="3"/>`,
  monocle: `<circle cx="22" cy="22" r="14" fill="none" stroke="${BRASS}" stroke-width="3.6"/><path d="M30 12 L24 24 L32 34" fill="none" stroke="#aef3ff" stroke-width="2.6"/><path d="M32 32 L40 44" stroke="${BRASS}" stroke-width="3.4"/>`,
};

export function iconSvg(name, cls = 'icon-svg') {
  return `<svg viewBox="0 0 48 48" class="${cls}">${ICONS[name] || ICONS.rings}</svg>`;
}

export const NODE_GLYPHS = {
  fight: '⚔',
  elite: '♛',
  rest: '♨',
  shop: '⚖',
  event: '?',
  boss: '♥',
};

export const NODE_NAMES = {
  fight: 'Depth Skirmish',
  elite: 'Abyssal Elite',
  rest: 'Thermal Kiln',
  shop: 'Diving Bell Shop',
  event: 'Sunken Archive',
  boss: 'Foundry Boss',
};
