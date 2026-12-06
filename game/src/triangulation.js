// Parallax triangulation: bearing cones, two-bearing intersection fixes with
// confidence, signal decay over expedition days, and jump fuel costs.

import { EDGES, nodeById, signalTarget } from './world-data.js';

export const BASE_CONE_DEG = 26;      // half-angle of a fresh bearing cone
export const DEEP_CONE_DEG = 13;      // with the Deep-Spectrum Array
export const DECAY_PER_DAY = 1.6;     // cone widening per expedition day
export const FIX_CONFIDENCE = 55;     // % needed for a fix to reveal a world

export function bearingAngle(from, to) {
  return Math.atan2(to.y - from.y, to.x - from.x);
}

export function coneHalfAngle(state, bearing) {
  const base = state.upgrades['deep-array'] ? DEEP_CONE_DEG : BASE_CONE_DEG;
  const decayRate = state.upgrades['stabilizer'] ? DECAY_PER_DAY / 2 : DECAY_PER_DAY;
  const age = Math.max(0, state.day - bearing.day);
  return ((base + decayRate * age) * Math.PI) / 180;
}

// Confidence that two bearings pin the hidden world: narrower cones and a
// wider crossing angle both help; near-parallel bearings fix poorly.
export function fixConfidence(state, b1, b2) {
  const a1 = coneHalfAngle(state, b1);
  const a2 = coneHalfAngle(state, b2);
  const cross = Math.abs(Math.sin(b1.angle - b2.angle)); // 0 parallel, 1 perpendicular
  const narrow = 1 - (a1 + a2) / (2 * ((BASE_CONE_DEG + 14) * Math.PI) / 180);
  const conf = Math.round(100 * (0.35 + 0.4 * cross + 0.25 * Math.max(0, narrow)));
  return Math.max(5, Math.min(99, conf));
}

// The geometric intersection of two bearing centre-lines (for the FIX marker).
export function intersectBearings(b1, b2) {
  const p1 = nodeById(b1.from), p2 = nodeById(b2.from);
  const d1 = { x: Math.cos(b1.angle), y: Math.sin(b1.angle) };
  const d2 = { x: Math.cos(b2.angle), y: Math.sin(b2.angle) };
  const den = d1.x * d2.y - d1.y * d2.x;
  if (Math.abs(den) < 1e-6) return null;
  const t = ((p2.x - p1.x) * d2.y - (p2.y - p1.y) * d2.x) / den;
  return { x: p1.x + d1.x * t, y: p1.y + d1.y * t };
}

// Best pair of bearings recorded for a signal target, and its confidence.
export function bestFix(state, targetId) {
  const list = state.bearings[targetId] || [];
  let best = null;
  for (let i = 0; i < list.length; i++) {
    for (let j = i + 1; j < list.length; j++) {
      if (list[i].from === list[j].from) continue;
      const conf = fixConfidence(state, list[i], list[j]);
      if (!best || conf > best.conf) best = { conf, pair: [list[i], list[j]], point: intersectBearings(list[i], list[j]) };
    }
  }
  return best;
}

export function lanesFrom(nodeId) {
  const out = [];
  for (const [a, b] of EDGES) {
    if (a === nodeId) out.push(b);
    else if (b === nodeId) out.push(a);
  }
  return out;
}

export function laneKey(a, b) { return a < b ? `${a}|${b}` : `${b}|${a}`; }

// Fuel cost of one jump: base 2–4 by distance, +hazard surcharges, −upgrades,
// −1 on lanes the player has already charted by flying them.
export function jumpCost(state, fromId, toId) {
  const from = nodeById(fromId), to = nodeById(toId);
  const dist = Math.hypot(to.x - from.x, to.y - from.y);
  let cost = dist < 170 ? 2 : dist < 280 ? 3 : 4;
  if (from.hazardFuel) cost += from.hazardFuel;
  if (to.hazardFuel) cost += to.hazardFuel;
  if (state.upgrades['ion-drive']) cost -= 1;
  if (state.chartedLanes[laneKey(fromId, toId)]) cost -= 1;
  if (state.upgrades['lane-charts'] && state.chartedLanes[laneKey(fromId, toId)]) cost -= 1;
  return Math.max(1, cost);
}

export function isHazardLane(fromId, toId) {
  return Boolean(nodeById(fromId).hazardFuel || nodeById(toId).hazardFuel);
}

export function signalLabel(targetId) {
  const s = signalTarget(targetId);
  return s ? s.label : 'Unknown Signal';
}
