// The combat stage: automaton on the left, telegraphing enemies on the right,
// the swinging pendulum between them, and the fanned hand along the bottom
// with the energy orb and End Turn lever where thumbs expect them.

import { CARDS } from './data-cards.js';
import { foeIntent } from './combat.js';
import { intentText } from './data-foes.js';
import { foeArt, fractureCracks, heroArt } from './art.js';
import { cardHtml, pileHtml } from './render-hud.js';

function foeHtml(foe, ui) {
  const intent = foeIntent(foe);
  const hpPct = Math.max(0, Math.round((foe.hp / foe.maxHp) * 100));
  const targeting = ui.selectedCard !== null;
  return `<div class="foe ${targeting ? 'foe-targetable' : ''} ${foe.isBoss ? 'foe-boss' : ''}" data-action="target-foe" data-arg="${foe.uid}">
    <div class="intent" title="Next move: ${intent.label}">
      <span class="intent-main">${intentText(intent, foe.strength, foe.phaseShifted)}</span>
      <span class="intent-label">${intent.label}</span>
    </div>
    <div class="foe-art">${foeArt(foe.kind, foe.hue)}${fractureCracks(foe.fracture)}</div>
    <div class="foe-name">${foe.name}</div>
    <div class="foe-hpbar"><span style="width:${hpPct}%"></span><b>${foe.hp}/${foe.maxHp}</b></div>
    <div class="foe-badges">
      ${foe.block ? `<span class="badge badge-block">🛡 ${foe.block}</span>` : ''}
      ${foe.fracture ? `<span class="badge badge-fracture">❄ Fracture ${foe.fracture}</span>` : ''}
      ${foe.strength ? `<span class="badge badge-strength">▲ +${foe.strength}</span>` : ''}
      ${foe.phaseShifted ? '<span class="badge badge-shift">SHATTERED GLASS</span>' : ''}
    </div>
  </div>`;
}

function pendulumHtml(combat) {
  const solar = combat.phase === 'solar';
  const pips = [0, 1, 2, 3]
    .map((i) => `<span class="pip ${i < combat.pips ? 'pip-on' : ''}"></span>`)
    .join('');
  return `<div class="pendulum-wrap">
    <div class="pendulum ${solar ? 'pendulum-solar' : 'pendulum-lunar'}">
      <div class="pendulum-arm"><div class="pendulum-bob">${solar ? '☀' : '☾'}</div></div>
    </div>
    <div class="phase-name ${solar ? 'phase-solar' : 'phase-lunar'}">${solar ? '☀ SOLAR' : '☾ LUNAR'}</div>
    <div class="pips" title="Resonance: 4 pips trigger Surge">${pips}</div>
    <div class="surge-label ${combat.surgeReady ? 'surge-on' : ''}">${combat.surgeReady ? '✦ SURGE: NEXT CARD ×2 ✦' : 'Resonance'}</div>
  </div>`;
}

export function combatHtml(run, ui) {
  const c = run.combat;
  const hand = c.hand
    .map((card, i) => {
      const mid = (c.hand.length - 1) / 2;
      const rot = (i - mid) * 4.2;
      const lift = Math.abs(i - mid) * 7;
      return cardHtml(card, {
        playable: CARDS[card.id].cost <= c.energy,
        selected: ui.selectedCard === i,
        style: `--rot:${rot}deg;--lift:${lift}px;z-index:${i + 1}`,
        data: { action: 'play-card', arg: i },
      });
    })
    .join('');
  const energyPips = Array.from({ length: Math.max(c.maxEnergy, c.energy) }, (_, i) =>
    `<span class="energy-pip ${i < c.energy ? 'energy-on' : ''}"></span>`).join('');
  return `<section class="combat">
    <div class="combat-message">${c.message}</div>
    <div class="stage-row">
      <div class="hero-zone">
        <div class="hero-art">${heroArt()}</div>
        <div class="hero-name">The Diving Automaton</div>
        <div class="hero-badges">
          <span class="badge badge-hp">♥ ${run.hp}/${run.maxHp}</span>
          ${c.block ? `<span class="badge badge-block">🛡 Block ${c.block}</span>` : ''}
          ${c.strengthTurn ? `<span class="badge badge-strength">⚔ +${c.strengthTurn} this turn</span>` : ''}
        </div>
      </div>
      ${pendulumHtml(c)}
      <div class="foe-zone">${c.foes.map((foe) => foeHtml(foe, ui)).join('')}</div>
    </div>
    <div class="hand-row">
      <div class="energy-orb" title="Energy">
        <span class="energy-num">${c.energy}</span>
        <span class="energy-pips">${energyPips}</span>
        <span class="energy-label">ENERGY</span>
      </div>
      <div class="piles-left">
        ${pileHtml('Draw', c.drawPile.length, 'view-draw')}
        ${pileHtml('Discard', c.discard.length, 'view-discard')}
        ${pileHtml('Burn', c.burnPile.length, 'view-burn')}
      </div>
      <div class="hand">${hand || '<div class="hand-empty">No cards in hand — end the turn.</div>'}</div>
      <button type="button" class="end-turn" data-action="end-turn">END<br>TURN ⏭</button>
    </div>
    <div class="combat-hint">${ui.selectedCard !== null
      ? 'Choose an enemy to strike — or click the card again to cancel.'
      : 'Click a card to play it. On-phase cards earn a Resonance pip; 4 pips = Surge. Keys 1–8 select, E ends turn.'}</div>
  </section>`;
}
