// The persistent frame: hull, gold, relics and deck counts across the top,
// and the card face itself — cost badge, phase pill, stained-glass art window
// and two short rules lines that stay readable at thumbnail size.

import { CARDS, scaler } from './data-cards.js';
import { RELICS } from './data-foes.js';
import { iconSvg } from './art.js';
import { currentRow } from './state.js';

export function phasePill(phase) {
  if (phase === 'solar') return '<span class="pill pill-solar">☀ SOLAR</span>';
  if (phase === 'lunar') return '<span class="pill pill-lunar">☾ LUNAR</span>';
  if (phase === 'curse') return '<span class="pill pill-curse">CURSE</span>';
  return '<span class="pill pill-any">✦ ANY PHASE</span>';
}

export function cardHtml(card, opts = {}) {
  const def = CARDS[card.id];
  const v = scaler(card);
  const classes = [
    'card',
    `card-${def.phase}`,
    opts.playable === false ? 'card-dim' : '',
    opts.selected ? 'card-selected' : '',
    opts.small ? 'card-small' : '',
  ].join(' ');
  const style = opts.style ? ` style="${opts.style}"` : '';
  const data = opts.data ? ` data-action="${opts.data.action}" data-arg="${opts.data.arg}"` : '';
  return `<button type="button" class="${classes}"${style}${data} title="${def.name}">
    <span class="card-cost">${def.cost}</span>
    <span class="card-name">${def.name}${card.up ? '<em>+</em>' : ''}</span>
    <span class="card-art">${iconSvg(def.icon, 'card-icon')}</span>
    ${phasePill(def.phase)}
    <span class="card-type">${def.type.toUpperCase()}${def.burn ? ' · BURN' : ''}</span>
    <span class="card-text">${def.lines(v).join('<br>')}</span>
    ${opts.price ? `<span class="card-price">⚖ ${opts.price} gold</span>` : ''}
  </button>`;
}

export function relicRow(run) {
  return run.relics
    .map((id) => `<span class="relic" title="${RELICS[id].name}: ${RELICS[id].text}">${iconSvg(RELICS[id].icon, 'relic-icon')}</span>`)
    .join('');
}

export function hudHtml(run, ui) {
  const row = currentRow(run);
  const hpPct = Math.max(0, Math.round((run.hp / run.maxHp) * 100));
  return `<header class="hud">
    <div class="hud-title">⚙ THE SUNKEN ASTROLABE</div>
    <div class="hud-hp" title="Hull integrity">
      <span class="hud-heart">♥</span>
      <span class="hp-bar"><span class="hp-fill" style="width:${hpPct}%"></span></span>
      <b>${run.hp}/${run.maxHp}</b>
    </div>
    <div class="hud-stat" title="Gold">🪙 <b>${run.gold}</b></div>
    <div class="hud-stat" title="Depth">▼ Depth <b>${row + 1}/10</b></div>
    <div class="hud-relics">${relicRow(run)}</div>
    <div class="hud-buttons">
      <button type="button" class="hud-btn" data-action="view-deck">🂠 Deck ${run.deck.length}</button>
      <button type="button" class="hud-btn" data-action="view-map">✦ Map</button>
      <button type="button" class="hud-btn" data-action="toggle-mute">${ui.muted ? '🔇' : '🔊'}</button>
    </div>
  </header>`;
}

export function pileHtml(label, count, action) {
  return `<button type="button" class="pile" data-action="${action}" title="${label}: ${count} cards">
    <span class="pile-count">${count}</span><span class="pile-label">${label}</span>
  </button>`;
}
