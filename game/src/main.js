// PARALLAX: Triangulate 30 Worlds — boot, input, render loop.
// The universe is not empty. The map is. You draw it by angle and patience.

import { NODES, nodeById } from './world-data.js';
import { freshState, load, resetSave, save } from './game-state.js';
import { buyUpgrade, callRecovery, investigateSite, jumpTo, refuel, scanSignal } from './ship-actions.js';
import { lanesFrom } from './triangulation.js';
import { CHART_H, CHART_W, drawChart, drawLocalMap } from './star-chart-render.js';
import { actionBarHtml, bannerHtml, destinationCardHtml, helpHtml, localSitesHtml, medalsUpgradesHtml, resourceBarHtml, systemChipsHtml } from './hud-ui.js';
import { discoveryCardHtml, logPanelHtml } from './discovery-log.js';
import { isMuted, playDenied, playDiscovery, playGate, playLock, playMedal, playReveal, playScan, playTravel, setMuted } from './sound-synth.js';
import { SHOTS } from './shot-scenes.js';

const canvas = document.getElementById('chart');
const ctx = canvas.getContext('2d');
canvas.width = CHART_W;
canvas.height = CHART_H;

const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
const shotMode = Boolean(shotName && SHOTS[shotName]);

let state = freshState();
let panel = null; // log | medals | help
let card = null;  // discovery card event
let fx = {};
let noticeTimer = 0;

if (shotMode) {
  const scene = SHOTS[shotName]();
  state = scene.state;
  panel = scene.panel;
  fx = normalizeFx(scene.fx || {});
  if (scene.discovery) card = scene.discovery;
  if (scene.revealCard) card = { reveal: scene.revealCard };
} else {
  state = load() || freshState();
}

function normalizeFx(raw) {
  const t = performance.now();
  const out = {};
  if (raw.travel) out.travel = { ...raw.travel, dur: 2400, start: t - (raw.travel.frozenK || 0.5) * 2400 };
  if (raw.burst) out.burst = { ...raw.burst, start: t - (raw.burst.frozenAge || 0.3) * 1600 };
  if (raw.scanPulse) out.scanPulse = { ...raw.scanPulse, start: t - (raw.scanPulse.frozenAge || 0.3) * 900 };
  return out;
}

function el(id) { return document.getElementById(id); }

function render() {
  el('resources').innerHTML = resourceBarHtml(state);
  const last = state.log[state.log.length - 1];
  el('ticker').innerHTML = last
    ? `<span class="ticker-kicker">DISCOVERY LOG ${last.no}</span><span class="ticker-title">${last.title}</span><span>${last.text.slice(0, 110)}…</span><span class="ticker-count">${state.log.length} / 57 entries · press L to read</span>`
    : '<span class="ticker-kicker">DISCOVERY LOG</span><span>Investigate sites to recover the story of the erased worlds.</span><span class="ticker-count">0 / 57 entries</span>';
  el('sys-chips').innerHTML = systemChipsHtml(state);
  el('ship-status').textContent = `The Wayfarer — ${nodeById(state.here).name}`;
  el('banner').innerHTML = bannerHtml(state);
  el('card').innerHTML = state.view === 'local' ? localSitesHtml(state) : destinationCardHtml(state);
  el('actions').innerHTML = actionBarHtml(state);
  el('notice').textContent = state.notice || '';
  el('notice').style.display = state.notice ? 'block' : 'none';
  const panelEl = el('panel');
  if (panel === 'log') { panelEl.innerHTML = logPanelHtml(state); panelEl.style.display = 'block'; }
  else if (panel === 'medals') { panelEl.innerHTML = medalsUpgradesHtml(state); panelEl.style.display = 'block'; }
  else if (panel === 'help') { panelEl.innerHTML = helpHtml(); panelEl.style.display = 'block'; }
  else panelEl.style.display = 'none';
  const cardEl = el('card-overlay');
  if (card && card.reveal) {
    const target = nodeById(card.reveal.target);
    cardEl.innerHTML = `<div class="discovery-card reveal">
      <div class="discovery-kicker">◎ TRIANGULATION FIX · ${card.reveal.conf}% CONFIDENCE</div>
      <h3>${target.name} revealed</h3>
      <p>${target.desc}</p>
      <div class="gains"><span class="gain">Hidden world charted</span><span class="gain">New destination</span></div>
      <button data-action="close-card">Chart it</button></div>`;
    cardEl.style.display = 'flex';
  } else if (card) {
    cardEl.innerHTML = discoveryCardHtml(card);
    cardEl.style.display = 'flex';
  } else cardEl.style.display = 'none';
  if (!shotMode) save(state);
}

function handleEvents(events) {
  for (const ev of events) {
    if (ev.type === 'travel') {
      const from = nodeById(ev.from), to = nodeById(ev.to);
      fx.travel = { x1: from.x, y1: from.y, x2: to.x, y2: to.y, start: performance.now(), dur: 1100 };
      playTravel();
    } else if (ev.type === 'scan') {
      const here = nodeById(ev.from);
      fx.scanPulse = { x: here.x, y: here.y, start: performance.now() };
      playScan();
    } else if (ev.type === 'reveal') {
      const target = nodeById(ev.target);
      fx.burst = { x: target.x, y: target.y, start: performance.now() };
      card = { reveal: { target: ev.target, conf: ev.conf } };
      playReveal();
    } else if (ev.type === 'discovery') {
      card = ev;
      playDiscovery();
    } else if (ev.type === 'medal') {
      state.notice = `Medal earned: ${ev.medal.name} — ${ev.medal.desc}`;
      playMedal();
    } else if (ev.type === 'gate') {
      playGate();
    } else if (ev.type === 'notice' || ev.type === 'refuel' || ev.type === 'recovery') {
      state.notice = ev.text;
      if (ev.type !== 'notice') playLock();
    } else if (ev.type === 'upgrade') {
      state.notice = `${ev.upgrade.name} installed. ${ev.upgrade.effect}`;
      playLock();
    }
  }
  render();
}

function doAction(action, dataset = {}) {
  state.notice = '';
  if (action === 'jump') handleEvents(jumpTo(state, state.selected));
  else if (action === 'scan') handleEvents(scanSignal(state));
  else if (action === 'open-local') { state.view = 'local'; render(); }
  else if (action === 'back-chart') { state.view = 'chart'; render(); }
  else if (action === 'investigate') handleEvents(investigateSite(state, state.here, dataset.site));
  else if (action === 'refuel') handleEvents(refuel(state));
  else if (action === 'buy') handleEvents(buyUpgrade(state, dataset.upgrade));
  else if (action === 'recovery') handleEvents(callRecovery(state));
  else if (action === 'open-log') { panel = 'log'; render(); }
  else if (action === 'open-medals' || action === 'open-upgrades') { panel = 'medals'; render(); }
  else if (action === 'open-help') { panel = 'help'; render(); }
  else if (action === 'close-panel') { panel = null; render(); }
  else if (action === 'close-card') { card = null; render(); }
  else if (action === 'mute') { setMuted(!isMuted()); el('mute-btn').textContent = isMuted() ? '🔇 Sound off' : '🔊 Sound on'; }
  else if (action === 'restart') { resetSave(); state = freshState(); panel = null; card = null; fx = {}; render(); }
  if (state.notice && action !== 'close-card') playDenied();
}

document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-action]');
  if (btn) { doAction(btn.dataset.action, btn.dataset); return; }
});

function canvasPos(e) {
  const rect = canvas.getBoundingClientRect();
  return { x: ((e.clientX - rect.left) / rect.width) * CHART_W, y: ((e.clientY - rect.top) / rect.height) * CHART_H };
}

function nodeAt(pos) {
  let best = null, bestD = 1e9;
  for (const n of NODES) {
    if (n.hidden && !state.revealed[n.id]) continue;
    const d = Math.hypot(n.x - pos.x, n.y - pos.y);
    if (d < Math.max(26, n.r + 10) && d < bestD) { best = n; bestD = d; }
  }
  return best;
}

canvas.addEventListener('click', (e) => {
  if (state.view !== 'chart') return;
  const n = nodeAt(canvasPos(e));
  if (n) { state.selected = n.id; state.notice = ''; render(); }
});

canvas.addEventListener('dblclick', (e) => {
  if (state.view !== 'chart') return;
  const n = nodeAt(canvasPos(e));
  if (n) {
    state.selected = n.id;
    if (n.id === state.here) doAction('open-local');
    else doAction('jump');
  }
});

function cycleSelection(dir) {
  const here = state.here;
  const options = [here, ...lanesFrom(here).filter((id) => {
    const n = nodeById(id);
    return !n.hidden || state.revealed[id];
  })];
  const idx = options.indexOf(state.selected);
  state.selected = options[(idx + dir + options.length) % options.length];
  render();
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { if (panel) { panel = null; render(); } else if (card) { card = null; render(); } else doAction('back-chart'); }
  else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') cycleSelection(1);
  else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') cycleSelection(-1);
  else if (e.key === 'Enter') doAction(state.here === state.selected ? 'open-local' : 'jump');
  else if (e.key === 's' || e.key === 'S') doAction('scan');
  else if (e.key === 'i' || e.key === 'I') {
    if (state.view !== 'local') doAction('open-local');
    const next = nodeById(state.here).sites.find((s) => s.kind === 'find' && !state.investigated[s.id]);
    if (next) handleEvents(investigateSite(state, state.here, next.id));
  } else if (e.key === 'l' || e.key === 'L') doAction(panel === 'log' ? 'close-panel' : 'open-log');
  else if (e.key === 'm' || e.key === 'M') doAction('mute');
});

function frame(t) {
  if (state.view === 'local') drawLocalMap(ctx, state, nodeById(state.here), t);
  else drawChart(ctx, state, fx, t);
  requestAnimationFrame(frame);
}

render();
requestAnimationFrame(frame);
if (shotMode) document.body.classList.add('shot-mode');
