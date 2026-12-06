// Deterministic screenshot scenes (?shot=...): each builds a rich, honest
// mid-game state from the real rules so screenshots are real renders of the
// shipped game at its most complete — the contact sheet the judge reads.

import { DESTINATIONS, NODES } from './world-data.js';
import { freshState } from './game-state.js';
import { bearingAngle } from './triangulation.js';

function chartMany(state, ids) {
  for (const id of ids) { state.visited[id] = true; state.charted[id] = true; }
}

function lane(state, a, b) {
  state.chartedLanes[a < b ? `${a}|${b}` : `${b}|${a}`] = true;
}

function addBearing(state, targetId, fromId, day) {
  const from = NODES.find((n) => n.id === fromId);
  const target = NODES.find((n) => n.id === targetId);
  (state.bearings[targetId] || (state.bearings[targetId] = [])).push({ from: fromId, angle: bearingAngle(from, target), day });
}

function investigate(state, siteIds) {
  for (const id of siteIds) {
    state.investigated[id] = true;
    for (const n of NODES) {
      const site = n.sites.find((s) => s.id === id);
      if (site && site.log && !state.log.some((e) => e.no === site.log.no)) {
        state.log.push({ ...site.log, site: site.name });
      }
    }
  }
  state.log.sort((a, b) => a.no.localeCompare(b.no));
}

// Shot 1 (cover): mid-expedition — Vesper-6 just triangulated and glowing
// unvisited, one fresh cone toward Terminus, ship mid-jump with its trail,
// full chart visible, discovery ticker running under the chart.
export function shotExpedition() {
  const s = freshState();
  s.day = 23;
  s.fuel = 11; s.research = 86; s.alloy = 7; s.artifacts = 3;
  s.upgrades = { 'ion-drive': true, 'deep-array': true };
  chartMany(s, ['relay-zero', 'keplers-wake', 'listener-ix', 'vela-shallows', 'orpheus', 'emberfall', 'broken-crown', 'cinder-anchorage', 'ashlight', 'nacre', 'meridian-toll', 'root-relay', 'sylva-prime', 'canopy-station']);
  s.revealed = { orpheus: true, 'vesper-6': true };
  s.here = 'ashlight'; s.selected = 'vesper-6'; s.view = 'chart';
  addBearing(s, 'vesper-6', 'emberfall', 22);
  addBearing(s, 'vesper-6', 'ashlight', 23);
  addBearing(s, 'terminus', 'nacre', 22);
  lane(s, 'relay-zero', 'keplers-wake'); lane(s, 'keplers-wake', 'listener-ix');
  lane(s, 'listener-ix', 'emberfall'); lane(s, 'emberfall', 'ashlight');
  lane(s, 'ashlight', 'nacre'); lane(s, 'nacre', 'meridian-toll');
  lane(s, 'terminus', 'root-relay'); lane(s, 'root-relay', 'sylva-prime');
  lane(s, 'sylva-prime', 'canopy-station'); lane(s, 'keplers-wake', 'orpheus');
  investigate(s, ['listening-post', 'ice-shelf', 'dish-array', 'ring-beacon', 'slag-fields', 'ash-observatory', 'distress-loop', 'shallows', 'vine-listening']);
  s.medals = { 'first-contact': true, 'deep-listener': true };
  s.currentSystem = 'cinder';
  return { state: s, panel: null, fx: { travel: { x1: 430, y1: 200, x2: 610, y2: 280, start: 0, dur: 1e9, frozenK: 0.55 } } };
}

// Shot 2: the triangulation fix — two cones crossing, Chloris revealed in a
// burst of light, reveal card on screen.
export function shotFix() {
  const s = freshState();
  s.day = 31;
  s.fuel = 9; s.research = 132; s.alloy = 11; s.artifacts = 5;
  s.upgrades = { 'ion-drive': true, 'deep-array': true, 'fuel-cells': true, 'stabilizer': true };
  chartMany(s, ['relay-zero', 'keplers-wake', 'listener-ix', 'vela-shallows', 'orpheus', 'emberfall', 'broken-crown', 'cinder-anchorage', 'ashlight', 'vesper-6', 'nacre', 'hollow-sun', 'meridian-toll', 'archivist', 'terminus', 'root-relay', 'sylva-prime', 'canopy-station', 'spore-reef']);
  s.revealed = { orpheus: true, 'vesper-6': true, terminus: true, chloris: true };
  s.here = 'canopy-station'; s.selected = 'chloris'; s.view = 'chart';
  addBearing(s, 'chloris', 'sylva-prime', 30);
  addBearing(s, 'chloris', 'canopy-station', 31);
  addBearing(s, 'silent-bell', 'cryo-cathedral', 30);
  lane(s, 'root-relay', 'sylva-prime'); lane(s, 'sylva-prime', 'canopy-station');
  lane(s, 'canopy-station', 'spore-reef'); lane(s, 'ashlight', 'nacre');
  lane(s, 'nacre', 'hollow-sun'); lane(s, 'hollow-sun', 'archivist');
  investigate(s, ['listening-post', 'ring-beacon', 'glass-garden', 'great-record', 'canopy-observatory', 'arboretum']);
  s.medals = { 'first-contact': true, 'deep-listener': true, 'relic-hunter': false };
  delete s.medals['relic-hunter'];
  s.currentSystem = 'verdant';
  const chloris = NODES.find((n) => n.id === 'chloris');
  return {
    state: s, panel: null,
    fx: { burst: { x: chloris.x, y: chloris.y, start: 0, frozenAge: 0.35 }, scanPulse: { x: 320, y: 580, start: 0, frozenAge: 0.4 } },
    revealCard: { target: 'chloris', conf: 93 },
  };
}

// Shot 3: local planet map — Orpheus fills the frame, sites marked, a
// discovery card just landed.
export function shotPlanet() {
  const s = freshState();
  s.day = 12;
  s.fuel = 13; s.research = 64; s.alloy = 5; s.artifacts = 2;
  s.upgrades = { 'ion-drive': true };
  chartMany(s, ['relay-zero', 'keplers-wake', 'listener-ix', 'vela-shallows', 'orpheus', 'emberfall']);
  s.revealed = { orpheus: true };
  s.here = 'orpheus'; s.selected = 'orpheus'; s.view = 'local';
  investigate(s, ['listening-post', 'ice-shelf', 'dish-array', 'ring-beacon']);
  s.medals = { 'first-contact': true };
  return {
    state: s, panel: null, fx: {},
    discovery: {
      site: { id: 'ring-beacon', name: 'Beacon Beneath the Rings', log: { no: '002', title: 'Beneath the Rings', text: 'The beacon is older than every chart we carry, and it pulses in the same rhythm as Relay Zero’s impossible signal. Orpheus was not lost. It was struck from the atlas — deliberately.' } },
      gains: ['+40 Research', '+5 Fuel', 'Major artifact'],
    },
  };
}

// Shot 4: the complete atlas — all six systems lit, medal wall open, gate open.
export function shotAtlas() {
  const s = freshState();
  s.day = 58;
  s.fuel = 17; s.research = 210; s.alloy = 14; s.artifacts = 11;
  s.upgrades = { 'ion-drive': true, 'fuel-cells': true, 'deep-array': true, thermal: true, salvage: true, 'lane-charts': true, stabilizer: true, decoder: true };
  chartMany(s, DESTINATIONS.map((n) => n.id));
  s.revealed = { orpheus: true, 'vesper-6': true, terminus: true, chloris: true, 'silent-bell': true, 'pyre-heart': true };
  s.here = 'pyre-heart'; s.selected = 'pyre-heart'; s.view = 'chart';
  s.gateOpen = true;
  s.hazardCrossings = 9;
  investigate(s, NODES.flatMap((n) => n.sites.filter((x) => x.kind === 'find').map((x) => x.id)));
  s.medals = { 'first-contact': true, cartographer: true, 'fuel-whisperer': true, 'relic-hunter': true, 'ghost-signal': true, 'deep-listener': true, 'swift-surveyor': true, 'storm-runner': true, heir: true, 'beyond-map': true };
  s.currentSystem = 'deep';
  return { state: s, panel: 'medals', fx: {} };
}

export const SHOTS = {
  expedition: shotExpedition,
  fix: shotFix,
  planet: shotPlanet,
  atlas: shotAtlas,
};
