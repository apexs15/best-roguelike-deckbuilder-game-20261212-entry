// The descent chart: a constellation of rooms wired row to row, the road
// already travelled lit in gold, the rooms you may enter next pulsing.

import { NODE_GLYPHS, NODE_NAMES } from './art.js';
import { availableNodes, nodeById } from './state.js';

const MAP_W = 860;
const MAP_H = 520;

function nodePos(node) {
  return {
    x: 60 + node.x * (MAP_W - 120),
    y: 34 + (node.row / 9) * (MAP_H - 68),
  };
}

export function mapHtml(run, opts = {}) {
  const available = new Set(availableNodes(run).map((n) => n.id));
  const edges = [];
  for (const row of run.map) {
    for (const node of row) {
      const from = nodePos(node);
      for (const nextId of node.next) {
        const target = nodeById(run, nextId);
        const to = nodePos(target);
        const travelled = node.done && target.done;
        const open = run.at === node.id && available.has(nextId);
        edges.push(`<line x1="${from.x}" y1="${from.y}" x2="${to.x}" y2="${to.y}" class="map-edge ${travelled ? 'edge-done' : ''} ${open ? 'edge-open' : ''}"/>`);
      }
    }
  }
  const nodes = run.map.flat().map((node) => {
    const pos = nodePos(node);
    const isHere = run.at === node.id;
    const canGo = available.has(node.id) && !opts.readOnly;
    const cls = [
      'map-node',
      `node-${node.type}`,
      node.done ? 'node-done' : '',
      isHere ? 'node-here' : '',
      canGo ? 'node-open' : '',
    ].join(' ');
    return `<button type="button" class="${cls}" style="left:${pos.x}px;top:${pos.y}px"
      ${canGo ? `data-action="enter-node" data-arg="${node.id}"` : 'disabled'}
      title="${NODE_NAMES[node.type]} — depth ${node.row + 1}">
      <span class="node-glyph">${NODE_GLYPHS[node.type]}</span>
      <span class="node-label">${node.type === 'boss' ? 'BOSS' : NODE_NAMES[node.type].split(' ').pop()}</span>
    </button>`;
  }).join('');
  return `<section class="map-screen">
    <h2 class="screen-title">✦ The Descent Chart ✦</h2>
    <p class="screen-sub">${opts.readOnly
      ? 'Your road so far, and the Foundry Heart waiting at the bottom.'
      : 'Choose the next room. Elites guard relics; kilns mend and temper; the Heart waits at depth 10.'}</p>
    <div class="map-board" style="width:${MAP_W}px;height:${MAP_H}px">
      <svg class="map-edges" viewBox="0 0 ${MAP_W} ${MAP_H}">${edges.join('')}</svg>
      ${nodes}
    </div>
    <div class="map-legend">
      <span>⚔ Skirmish</span><span>♛ Elite = relic</span><span>♨ Kiln: heal / temper / melt</span>
      <span>⚖ Shop</span><span>? Archive event</span><span>♥ Boss</span>
    </div>
  </section>`;
}
