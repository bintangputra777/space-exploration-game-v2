// Game state: resources, atlas progress, bearings, medals, discovery log,
// expedition clock, and localStorage saves.

import { DESTINATIONS, MEDALS, NODES, SYSTEMS, TOTAL_LOG, nodeById, systemOf } from './world-data.js';

export const SAVE_KEY = 'parallax-30-worlds-save-v2';

export function freshState() {
  return {
    here: 'relay-zero',
    selected: 'keplers-wake',
    view: 'chart',           // chart | local
    fuel: 14,
    research: 10,
    alloy: 0,
    artifacts: 0,
    day: 1,
    systemStartDay: 1,
    currentSystem: 'helix',
    visited: { 'relay-zero': true },
    charted: { 'relay-zero': true },
    revealed: {},            // hidden node id -> true
    bearings: {},            // target id -> [{from, angle, day}]
    investigated: {},        // site id -> true
    log: [],                 // recovered log entries, in discovery order
    upgrades: {},
    medals: {},
    chartedLanes: {},
    recoveries: {},          // system id -> count
    hazardCrossings: 0,
    gateOpen: false,
    lastFix: null,           // {target, conf, point} for the reveal moment
    notice: '',
  };
}

export function fuelCapacity(state) {
  return state.upgrades['fuel-cells'] ? 20 : 14;
}

export function chartedCount(state) {
  return DESTINATIONS.filter((n) => state.charted[n.id]).length;
}

export function systemProgress(state, systemId) {
  const dests = DESTINATIONS.filter((n) => n.system === systemId);
  const done = dests.filter((n) => state.charted[n.id]).length;
  return { done, total: dests.length, complete: done === dests.length };
}

export function allSystemsComplete(state) {
  return SYSTEMS.every((s) => systemProgress(state, s.id).complete);
}

export function isVisible(state, node) {
  return !node.hidden || state.revealed[node.id];
}

export function addLog(state, site) {
  if (!site.log) return;
  if (state.log.some((e) => e.no === site.log.no)) return;
  state.log.push({ ...site.log, site: site.name });
  state.log.sort((a, b) => a.no.localeCompare(b.no));
}

export function awardMedal(state, id, events) {
  if (state.medals[id]) return;
  state.medals[id] = true;
  const medal = MEDALS.find((m) => m.id === id);
  events.push({ type: 'medal', medal });
}

export function checkMedals(state, events) {
  const revealedCount = Object.keys(state.revealed).length;
  if (revealedCount >= 1) awardMedal(state, 'first-contact', events);
  if (revealedCount >= 6) awardMedal(state, 'ghost-signal', events);
  if (chartedCount(state) >= DESTINATIONS.length) awardMedal(state, 'cartographer', events);
  if (state.artifacts >= 8) awardMedal(state, 'relic-hunter', events);
  if (state.hazardCrossings >= 5) awardMedal(state, 'storm-runner', events);
  if (state.log.length >= TOTAL_LOG) awardMedal(state, 'heir', events);
  if (state.gateOpen) awardMedal(state, 'beyond-map', events);
  for (const s of SYSTEMS) {
    const p = systemProgress(state, s.id);
    if (p.complete) {
      if (!state.recoveries[s.id]) awardMedal(state, 'fuel-whisperer', events);
      if (state.day - state.systemStartDay <= s.par) awardMedal(state, 'swift-surveyor', events);
    }
  }
}

export function enterSystem(state, node) {
  const sys = systemOf(node);
  if (sys && sys.id !== state.currentSystem) {
    state.currentSystem = sys.id;
    state.systemStartDay = state.day;
  }
}

export function save(state) {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch { /* offline save is best-effort */ }
}

export function load() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw);
    if (!s || !nodeById(s.here)) return null;
    return { ...freshState(), ...s };
  } catch { return null; }
}

export function resetSave() {
  try { localStorage.removeItem(SAVE_KEY); } catch { /* ignore */ }
}

export { NODES };
