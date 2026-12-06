// HUD and panels: resource bar with fuel gauge and expedition clock, the
// selected-destination card with its signal box, per-system atlas progress,
// the action bar, local site list, and the medals & upgrades wall.

import { MEDALS, SYSTEMS, UPGRADES, nodeById, signalFor, signalTarget } from './world-data.js';
import { chartedCount, fuelCapacity, systemProgress } from './game-state.js';
import { bestFix, jumpCost, lanesFrom } from './triangulation.js';
import { DESTINATIONS } from './world-data.js';

export function resourceBarHtml(state) {
  const cap = fuelCapacity(state);
  const pct = Math.round((state.fuel / cap) * 100);
  const low = state.fuel <= 3 ? ' low' : '';
  return `
    <div class="res fuel${low}"><span class="res-label">⛽ FUEL</span><strong>${state.fuel} / ${cap}</strong>
      <div class="gauge"><div class="gauge-fill" style="width:${pct}%"></div></div></div>
    <div class="res"><span class="res-label">🔬 RESEARCH</span><strong>${state.research}</strong></div>
    <div class="res"><span class="res-label">⬢ ALLOY</span><strong>${state.alloy}</strong></div>
    <div class="res"><span class="res-label">✦ ATLAS</span><strong>${chartedCount(state)} / ${DESTINATIONS.length} charted</strong></div>
    <div class="res"><span class="res-label">🗿 ARTIFACTS</span><strong>${state.artifacts}</strong></div>
    <div class="res"><span class="res-label">☀ EXPEDITION DAY</span><strong>${state.day}</strong></div>`;
}

export function systemChipsHtml(state) {
  return SYSTEMS.map((s) => {
    const p = systemProgress(state, s.id);
    const pips = Array.from({ length: p.total }, (_, i) => `<span class="pip${i < p.done ? ' on' : ''}" style="--tint:${s.tint}"></span>`).join('');
    return `<div class="sys-chip${p.complete ? ' complete' : ''}"><span class="sys-name" style="color:${s.tint}">${s.name.replace('The ', '')}</span><span class="pips">${pips}</span><span class="sys-count">${p.done}/${p.total}</span></div>`;
  }).join('');
}

function signalBoxHtml(state, node) {
  const signal = signalFor(node.id);
  if (!signal) return '';
  if (state.revealed[signal.target]) {
    return `<div class="signal-box done">◎ ${signal.label} fixed — <strong>${nodeById(signal.target).name}</strong> is on your atlas.</div>`;
  }
  const list = state.bearings[signal.target] || [];
  const fix = bestFix(state, signal.target);
  const fromNames = list.map((b) => nodeById(b.from).name).join(', ') || 'none yet';
  const fixLine = fix
    ? `Best fix so far: <strong>${fix.conf}%</strong> confidence${fix.conf >= 55 ? ' — enough to reveal!' : ' (needs 55%).'}`
    : 'One bearing alone can never fix a world.';
  return `<div class="signal-box">
    <div class="signal-title">◎ ${signal.label} detected</div>
    <p>Bearings recorded: ${list.length} (${fromNames}). ${fixLine}</p>
    <p class="dim">Scan here (1 fuel), then jump to another observation point and scan again. Where the cones cross, a hidden world appears. Bearings decay as days pass — fresh angles fix better.</p>
  </div>`;
}

export function destinationCardHtml(state) {
  const node = nodeById(state.selected);
  const here = state.here === node.id;
  const lanes = lanesFrom(state.here);
  const reachable = lanes.includes(node.id);
  const cost = reachable ? jumpCost(state, state.here, node.id) : null;
  const finds = node.sites.filter((s) => s.kind === 'find');
  const doneFinds = finds.filter((s) => state.investigated[s.id]).length;
  const status = here
    ? '<div class="jump-status here">The Wayfarer is here. Open the local map to investigate its sites.</div>'
    : reachable
      ? `<div class="jump-status">Jump cost: ${cost} fuel${state.fuel >= cost ? '. Ready.' : ' — not enough fuel.'}</div>`
      : '<div class="jump-status dim">No direct lane from here. Travel lane by lane across the chart.</div>';
  const hiddenBadge = node.hidden && state.revealed[node.id] ? '<span class="badge">triangulated</span>' : '';
  return `
    <h2>${node.name} ${hiddenBadge}</h2>
    <div class="card-tag" style="color:${node.hue}">${node.tag.toUpperCase()}</div>
    <p>${node.desc}</p>
    ${status}
    <p class="dim">Sites charted here: ${doneFinds} / ${finds.length}. ${state.visited[node.id] ? 'Visited.' : 'Not yet visited.'}</p>
    ${signalBoxHtml(state, node)}`;
}

export function localSitesHtml(state) {
  const node = nodeById(state.here);
  const rows = node.sites.map((site) => {
    if (site.kind === 'service') {
      const isDock = site.id.endsWith('dock');
      return `<div class="site service"><div><h4>${site.name}</h4><p>${site.desc}</p></div>
        ${isDock ? '<button data-action="refuel">Refuel</button>' : '<button data-action="open-upgrades">Upgrades</button>'}</div>`;
    }
    const done = state.investigated[site.id];
    const rewards = [
      site.fuel ? `+${site.fuel} Fuel` : '',
      site.research ? `+${site.research} Research` : '',
      site.alloy ? `+${site.alloy} Alloy` : '',
      site.artifact ? 'Major artifact' : '',
    ].filter(Boolean).join(' · ');
    return `<div class="site${done ? ' done' : ''}"><div><h4>${done ? '✓ ' : ''}${site.name}</h4>
      <p class="dim">${done ? 'Investigated — its log entry is in your Discovery Log.' : rewards}</p></div>
      ${done ? '' : `<button data-action="investigate" data-site="${site.id}">Investigate (I)</button>`}</div>`;
  }).join('');
  return `<h3>${node.name} — local sites</h3>${rows}
    <button class="wide" data-action="back-chart">← Back to star chart (Esc)</button>`;
}

export function medalsUpgradesHtml(state) {
  const medals = MEDALS.map((m) => {
    const got = state.medals[m.id];
    return `<div class="medal${got ? ' earned' : ''}"><span class="medal-icon">${m.icon}</span>
      <div><h4>${m.name}</h4><p>${m.desc}</p></div><span class="medal-state">${got ? 'EARNED' : 'locked'}</span></div>`;
  }).join('');
  const atRelay = nodeById(state.here).kind === 'relay';
  const upgrades = UPGRADES.map((u) => {
    const owned = state.upgrades[u.id];
    const afford = state.research >= u.research && state.alloy >= u.alloy;
    return `<div class="upgrade${owned ? ' owned' : ''}"><span class="medal-icon">${u.icon}</span>
      <div><h4>${u.name}</h4><p>${u.effect}</p><p class="dim">${u.research} Research · ${u.alloy} Alloy</p></div>
      ${owned ? '<span class="medal-state">INSTALLED</span>' : `<button data-action="buy" data-upgrade="${u.id}" ${atRelay && afford ? '' : 'disabled'}>Install</button>`}</div>`;
  }).join('');
  const earned = Object.keys(state.medals).length;
  return `
    <div class="panel-head"><h3>Medals &amp; Upgrades</h3>
      <span class="panel-count">${earned} / ${MEDALS.length} medals · ${Object.keys(state.upgrades).length} / ${UPGRADES.length} upgrades</span>
      <button class="panel-close" data-action="close-panel">✕</button></div>
    <div class="medal-grid">${medals}</div>
    <h3 class="panel-sub">Wayfarer upgrades ${atRelay ? '' : '<span class="dim">(fit at relay workshops)</span>'}</h3>
    <div class="upgrade-list">${upgrades}</div>`;
}

export function helpHtml() {
  return `
    <div class="panel-head"><h3>How to play</h3><button class="panel-close" data-action="close-panel">✕</button></div>
    <ol class="help-list">
      <li><strong>Navigate the star chart.</strong> Click a destination (or cycle with arrow keys) and jump. Jumps cost 2–4 fuel by distance; hazard fields add surcharges. Lanes you have flown become cheaper. Relays refuel free; stations charge 8 Research.</li>
      <li><strong>Triangulate hidden worlds.</strong> Six worlds broadcast mystery signals. At observation points and survey buoys, press <strong>Scan</strong> (1 fuel) to record a bearing cone. Two bearings from different vantages cross at a fix; at 55%+ confidence the hidden world appears on your atlas. Bearings decay as expedition days pass, so fresh, wide-angle pairs fix best.</li>
      <li><strong>Investigate local sites.</strong> Open the local map at each destination and investigate its sites for Fuel, Research, Alloy and major artifacts. Every find writes the next entry of one 57-entry discovery log: the worlds were erased on purpose, and the log uncovers why.</li>
      <li><strong>Upgrade the Wayfarer.</strong> Spend Research + Alloy at relay workshops on 8 upgrades whose effects you can see — narrower cones, cheaper lanes, slower bearing decay, and the Meridian Decoder that opens the gates.</li>
      <li><strong>Finish the atlas.</strong> Chart all 30 destinations across 6 star systems, earn 10 medals, reveal all 6 hidden worlds, and open the Pyre Heart gate. Stranded? The recovery tug tows you to a relay for −15 Research and +2 days — no soft-locks, but that system's Fuel Whisperer medal is lost.</li>
    </ol>
    <p class="dim">Controls: click selects · double-click jumps · arrows cycle · Enter jump/open · S scan · I investigate · L log · M mute · Esc back. Progress saves automatically.</p>`;
}

export function actionBarHtml(state) {
  const sel = nodeById(state.selected);
  const here = nodeById(state.here);
  const reachable = lanesFrom(state.here).includes(sel.id) && sel.id !== state.here;
  const cost = reachable ? jumpCost(state, state.here, sel.id) : null;
  const signal = signalFor(state.here);
  const canScan = signal && !state.revealed[signal.target];
  const stranded = lanesFrom(state.here).every((id) => jumpCost(state, state.here, id) > state.fuel);
  if (state.view === 'local') {
    return `<button class="primary" data-action="back-chart">← Star chart (Esc)</button>
      <button data-action="open-log">☰ Discovery log</button>
      <button data-action="open-medals">🏅 Medals &amp; upgrades</button>
      ${stranded ? '<button class="danger" data-action="recovery">🛟 Call recovery tug</button>' : ''}`;
  }
  return `
    ${here.id === sel.id
      ? '<button class="primary" data-action="open-local">✦ Open local map (Enter)</button>'
      : `<button class="primary" data-action="jump" ${reachable && state.fuel >= cost ? '' : 'disabled'}>➤ Jump to ${sel.name}${reachable ? ` — ${cost} fuel` : ''} (Enter)</button>`}
    <button data-action="scan" ${canScan && state.fuel >= 1 ? '' : 'disabled'}>◎ Scan signal — 1 fuel (S)</button>
    <button data-action="open-local">✦ Local map</button>
    <button data-action="open-log">☰ Discovery log</button>
    <button data-action="open-medals">🏅 Medals &amp; upgrades</button>
    <button data-action="open-help">? How to play</button>
    ${stranded ? '<button class="danger" data-action="recovery">🛟 Call recovery tug</button>' : ''}`;
}

export function bannerHtml(state) {
  if (state.gateOpen) {
    return `<div class="banner"><h2>ATLAS COMPLETE — PYRE HEART GATE OPEN</h2>
      <p>30 / 30 destinations · 6 systems · 6 hidden worlds · ${Object.keys(state.medals).length} / ${MEDALS.length} medals</p></div>`;
  }
  return '';
}
