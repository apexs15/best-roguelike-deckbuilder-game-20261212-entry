// Every screen that is not combat or the map: title, card draft after a
// fight, the diving-bell shop, the thermal kiln, archive events, deck
// inspection, card picking, and the win/lose reckoning at the end of a run.

import { CARDS, makeCard } from './data-cards.js';
import { RELICS } from './data-foes.js';
import { heroArt, iconSvg } from './art.js';
import { cardHtml } from './render-hud.js';

export function titleHtml(run) {
  return `<section class="title-screen">
    <div class="title-hero">${heroArt()}</div>
    <div class="title-copy">
      <h1>THE SUNKEN<br>ASTROLABE</h1>
      <p class="title-tag">A roguelike deckbuilder in a flooded celestial foundry.</p>
      <ul class="title-rules">
        <li>☀/☾ Every card swings the <b>pendulum</b> between Solar and Lunar. Play a card in its own phase for a bonus and a <b>Resonance pip</b> — 4 pips trigger <b>Surge</b>: +1 Energy and your next card plays twice.</li>
        <li>❄ Crack enemies with <b>Fracture</b>, then <b>Shatter</b> them for burst damage.</li>
        <li>✦ Draft cards, gather relics, choose your road down 10 depths — and stop the <b>Chrono-Kraken, the Foundry Heart</b>.</li>
      </ul>
      <div class="title-actions">
        <button type="button" class="big-btn" data-action="start-run">▶ Begin the Descent</button>
        <label class="seed-label">Seed <input id="seed-input" type="text" value="${run.seed}" maxlength="24"></label>
      </div>
      <p class="title-hint">Mouse + keyboard: click cards and enemies, keys 1–8 select, E ends the turn. A run takes about five minutes.</p>
    </div>
  </section>`;
}

export function rewardHtml(run) {
  const reward = run.reward;
  const choices = reward.choices
    .map((id, i) => cardHtml(makeCard(id), { data: { action: 'draft-card', arg: i } }))
    .join('');
  return `<section class="panel-screen">
    <h2 class="screen-title">${reward.elite ? '♛ Elite Felled!' : '⚔ Victory!'}</h2>
    <p class="screen-sub">You salvage <b class="gold-text">🪙 ${reward.gold} gold</b>${reward.relic
      ? ` and pry loose a relic: <b>${RELICS[reward.relic].name}</b> — ${RELICS[reward.relic].text}`
      : ''}. Draft one card into your deck:</p>
    <div class="draft-row">${choices}</div>
    <button type="button" class="big-btn ghost-btn" data-action="skip-draft">Skip draft (+10 gold, keep the deck tight)</button>
  </section>`;
}

export function shopHtml(run) {
  const shop = run.shop;
  const cards = shop.cards
    .map((item, i) => (item.sold
      ? '<div class="sold-slot">SOLD</div>'
      : cardHtml(makeCard(item.id), { price: item.price, data: { action: 'buy-card', arg: i } })))
    .join('');
  const relics = shop.relics
    .map((item, i) => (item.sold
      ? '<div class="sold-slot">SOLD</div>'
      : `<button type="button" class="shop-relic" data-action="buy-relic" data-arg="${i}">
          ${iconSvg(RELICS[item.id].icon, 'shop-relic-icon')}
          <b>${RELICS[item.id].name}</b><span>${RELICS[item.id].text}</span>
          <span class="card-price">⚖ ${item.price} gold</span>
        </button>`))
    .join('');
  return `<section class="panel-screen">
    <h2 class="screen-title">⚖ The Diving Bell Shop</h2>
    <p class="screen-sub">A merchant in a brass helmet taps the glass. “Gold for glass, friend. You hold 🪙 <b>${run.gold}</b>.”</p>
    <div class="draft-row">${cards}</div>
    <div class="shop-relics">${relics}</div>
    <div class="panel-actions">
      <button type="button" class="big-btn ghost-btn" data-action="shop-remove" ${shop.removed ? 'disabled' : ''}>
        ${shop.removed ? 'Melted one card already' : 'Melt a card from your deck — 50 gold'}</button>
      <button type="button" class="big-btn" data-action="leave-room">Back to the chart ▶</button>
    </div>
  </section>`;
}

export function restHtml(run) {
  const healAmount = Math.round(run.maxHp * 0.3);
  return `<section class="panel-screen">
    <h2 class="screen-title">♨ Thermal Kiln</h2>
    <p class="screen-sub">Warmth, at last. The kiln offers one kindness before the cold returns. Hull: ♥ ${run.hp}/${run.maxHp}</p>
    <div class="choice-row">
      <button type="button" class="choice-card" data-action="rest-heal">
        <span class="choice-glyph">♥</span><b>Rest &amp; Mend</b>
        <span>Heal ${healAmount} HP (30% of hull).</span>
      </button>
      <button type="button" class="choice-card" data-action="rest-temper">
        <span class="choice-glyph">♨</span><b>Temper</b>
        <span>Upgrade one card: its numbers grow by a third, forever.</span>
      </button>
      <button type="button" class="choice-card" data-action="rest-melt">
        <span class="choice-glyph">✂</span><b>Melt</b>
        <span>Permanently remove one card. A tight deck surges oftener.</span>
      </button>
    </div>
  </section>`;
}

export function eventHtml(run) {
  const event = run.event;
  if (event.outcome) {
    return `<section class="panel-screen">
    <h2 class="screen-title">? ${event.title}</h2>
    <p class="screen-sub event-body">${event.outcome}</p>
    <button type="button" class="big-btn" data-action="event-continue">Back to the chart ▶</button>
  </section>`;
  }
  const choices = event.choices
    .map((choice, i) => `<button type="button" class="choice-card" data-action="event-choice" data-arg="${i}">
        <b>${choice.label}</b><span>${choice.detail}</span>
      </button>`)
    .join('');
  return `<section class="panel-screen">
    <h2 class="screen-title">? ${event.title}</h2>
    <p class="screen-sub event-body">${event.body}</p>
    ${run.banner ? `<p class="banner-line">${run.banner}</p>` : ''}
    <div class="choice-row">${choices}</div>
  </section>`;
}

export function pickCardHtml(run, mode) {
  const title = mode === 'temper' ? '♨ Temper which card?' : '✂ Melt which card?';
  const cards = run.deck
    .map((card, i) => cardHtml(card, {
      small: true,
      data: { action: 'pick-card', arg: i },
    }))
    .join('');
  return `<section class="panel-screen">
    <h2 class="screen-title">${title}</h2>
    <p class="screen-sub">${mode === 'temper'
      ? 'Its printed numbers grow by a third for the rest of the run.'
      : 'It leaves your deck for good. Fewer cards, more Surge.'}</p>
    <div class="deck-grid">${cards}</div>
    <button type="button" class="big-btn ghost-btn" data-action="cancel-pick">← Back</button>
  </section>`;
}

export function deckModalHtml(title, cards) {
  const grid = cards.length
    ? cards.map((card) => cardHtml(card, { small: true })).join('')
    : '<p class="screen-sub">Empty.</p>';
  return `<div class="modal-backdrop" data-action="close-modal">
    <div class="modal">
      <h3>${title} (${cards.length})</h3>
      <div class="deck-grid">${grid}</div>
      <button type="button" class="big-btn" data-action="close-modal">Close ✕</button>
    </div>
  </div>`;
}

export function endHtml(run) {
  const won = run.result === 'win';
  const s = run.stats;
  const deckStrip = run.deck
    .map((card) => `<span class="deck-chip card-${CARDS[card.id].phase}">${CARDS[card.id].name}${card.up ? '+' : ''}</span>`)
    .join('');
  return `<section class="panel-screen end-screen">
    <h2 class="screen-title ${won ? 'end-win' : 'end-lose'}">${won ? '☀ THE HEART STOPS. DAWN, AT LAST.' : '☾ THE PENDULUM STILLS…'}</h2>
    <p class="screen-sub">${won
      ? 'The Chrono-Kraken folds its great gear and sleeps. The foundry drains, the astrolabe turns, and somewhere above, a bell rings for you.'
      : 'Your hull fills with black water and ticking gears. The foundry keeps your deck — this time.'}</p>
    <div class="end-stats">
      <div><b>${s.rooms}</b><span>rooms cleared</span></div>
      <div><b>${s.slain}</b><span>foes shattered</span></div>
      <div><b>${s.damage}</b><span>damage dealt</span></div>
      <div><b>${s.cards}</b><span>cards played</span></div>
      <div><b>${s.turns}</b><span>turns</span></div>
      <div><b>🪙 ${s.goldEarned}</b><span>gold salvaged</span></div>
    </div>
    <p class="screen-sub">Final deck (${run.deck.length} cards) · Relics: ${run.relics.map((id) => RELICS[id].name).join(', ')}</p>
    <div class="deck-strip">${deckStrip}</div>
    <div class="panel-actions">
      <button type="button" class="big-btn" data-action="restart-same">↻ Retry seed “${run.seed}”</button>
      <button type="button" class="big-btn ghost-btn" data-action="restart-new">✦ New descent</button>
    </div>
  </section>`;
}
