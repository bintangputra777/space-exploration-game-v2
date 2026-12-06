// Ship actions: jump, scan, investigate, refuel, buy upgrades, and the
// emergency recovery tug. Every action returns events for UI + sound.

import { UPGRADES, nodeById, signalFor } from './world-data.js';
import { addLog, awardMedal, checkMedals, enterSystem, fuelCapacity, allSystemsComplete } from './game-state.js';
import { FIX_CONFIDENCE, bearingAngle, bestFix, isHazardLane, jumpCost, laneKey, lanesFrom } from './triangulation.js';

export function canEnter(state, node) {
  if (node.needsDecoder && !state.upgrades['decoder']) {
    return { ok: false, why: `${node.name}’s gate transmission is undecodable. Buy the Meridian Decoder at a relay workshop.` };
  }
  return { ok: true };
}

// The Pyre Heart gate opens the moment the atlas is complete, whenever
// that happens — whether the gate site was investigated before or after
// the final world was charted.
export function checkGate(state, events) {
  if (state.gateOpen) return;
  if (state.investigated['final-gate'] && allSystemsComplete(state)) {
    state.gateOpen = true;
    events.push({ type: 'gate', text: 'The Pyre Heart Gate opens. The atlas is complete.' });
  }
}

export function jumpTo(state, targetId) {
  const events = [];
  const target = nodeById(targetId);
  const gate = canEnter(state, target);
  if (!gate.ok) { state.notice = gate.why; return events; }
  const cost = jumpCost(state, state.here, targetId);
  if (state.fuel < cost) {
    state.notice = `Not enough fuel: this jump needs ${cost}. Refuel, find a cache, or call the recovery tug.`;
    return events;
  }
  state.fuel -= cost;
  state.day += 1;
  state.chartedLanes[laneKey(state.here, targetId)] = true;
  if (isHazardLane(state.here, targetId)) state.hazardCrossings += 1;
  const from = state.here;
  state.here = targetId;
  state.selected = targetId;
  state.visited[targetId] = true;
  state.charted[targetId] = true;
  enterSystem(state, target);
  if (target.volcanic && !state.upgrades['thermal']) {
    state.fuel = Math.max(0, state.fuel - 1);
    events.push({ type: 'notice', text: 'Volcanic landing burns 1 extra fuel. Thermal Plating would prevent this.' });
  }
  events.push({ type: 'travel', from, to: targetId, cost });
  checkGate(state, events);
  checkMedals(state, events);
  return events;
}

export function scanSignal(state) {
  const events = [];
  const here = nodeById(state.here);
  const signal = signalFor(state.here);
  if (!signal) { state.notice = 'No mystery signal reaches this vantage. Scan at observation points and survey buoys.'; return events; }
  if (state.revealed[signal.target]) { state.notice = 'That signal is already fixed — its world is on your atlas.'; return events; }
  if (state.fuel < 1) { state.notice = 'Scanning needs 1 fuel.'; return events; }
  state.fuel -= 1;
  const target = nodeById(signal.target);
  const list = state.bearings[signal.target] || (state.bearings[signal.target] = []);
  const existing = list.findIndex((b) => b.from === state.here);
  const bearing = { from: state.here, angle: bearingAngle(here, target), day: state.day };
  if (existing >= 0) list[existing] = bearing; else list.push(bearing);
  events.push({ type: 'scan', target: signal.target, from: state.here });
  const fix = bestFix(state, signal.target);
  if (fix && fix.conf >= FIX_CONFIDENCE) {
    state.revealed[signal.target] = true;
    state.charted[signal.target] = false; // revealed, not yet visited
    delete state.charted[signal.target];
    state.lastFix = { target: signal.target, conf: fix.conf, point: fix.point, day: state.day };
    events.push({ type: 'reveal', target: signal.target, conf: fix.conf });
    if (fix.conf >= 90) awardMedal(state, 'deep-listener', events);
  } else if (fix) {
    events.push({ type: 'notice', text: `Bearings cross at only ${fix.conf}% confidence. Jump to a vantage with a wider crossing angle, or upgrade the array.` });
  } else {
    events.push({ type: 'notice', text: 'Bearing recorded. One bearing alone can never fix a world — jump to a different vantage and scan again.' });
  }
  checkMedals(state, events);
  return events;
}

export function investigateSite(state, nodeId, siteId) {
  const events = [];
  const node = nodeById(nodeId);
  const site = node.sites.find((s) => s.id === siteId);
  if (!site || site.kind !== 'find' || state.investigated[siteId]) return events;
  state.investigated[siteId] = true;
  const gains = [];
  if (site.fuel) { state.fuel = Math.min(fuelCapacity(state), state.fuel + site.fuel); gains.push(`+${site.fuel} Fuel`); }
  if (site.research) { state.research += site.research; gains.push(`+${site.research} Research`); }
  if (site.alloy) {
    const bonus = state.upgrades['salvage'] && /debris|wreck|shard/i.test(site.name) ? 2 : 0;
    state.alloy += site.alloy + bonus;
    gains.push(`+${site.alloy + bonus} Alloy`);
  }
  if (site.artifact) { state.artifacts += 1; gains.push('Major artifact'); }
  addLog(state, site);
  events.push({ type: 'discovery', node: nodeId, site, gains });
  if (site.id === 'final-gate' && !allSystemsComplete(state)) {
    events.push({ type: 'notice', text: 'The gate reads your atlas and stays shut: it opens only for all 30 worlds charted. Return when the atlas is complete — no need to investigate again.' });
  }
  checkGate(state, events);
  checkMedals(state, events);
  return events;
}

export function refuel(state) {
  const events = [];
  const here = nodeById(state.here);
  if (here.kind === 'relay') {
    state.fuel = fuelCapacity(state);
    events.push({ type: 'refuel', text: 'Refuelled free at the relay.' });
  } else if (here.sites.some((s) => s.id.endsWith('dock') && s.kind === 'service')) {
    if (state.research < 8) { state.notice = 'Station refuel costs 8 Research.'; return events; }
    state.research -= 8;
    state.fuel = fuelCapacity(state);
    events.push({ type: 'refuel', text: 'Refuelled for 8 Research.' });
  } else {
    state.notice = 'No refuel service here. Relays refuel free; stations charge 8 Research.';
  }
  return events;
}

export function buyUpgrade(state, upgradeId) {
  const events = [];
  const up = UPGRADES.find((u) => u.id === upgradeId);
  if (!up || state.upgrades[upgradeId]) return events;
  if (nodeById(state.here).kind !== 'relay') { state.notice = 'Upgrades are fitted at relay workshops.'; return events; }
  if (state.research < up.research || state.alloy < up.alloy) {
    state.notice = `${up.name} needs ${up.research} Research and ${up.alloy} Alloy.`;
    return events;
  }
  state.research -= up.research;
  state.alloy -= up.alloy;
  state.upgrades[upgradeId] = true;
  if (upgradeId === 'fuel-cells') state.fuel = fuelCapacity(state);
  events.push({ type: 'upgrade', upgrade: up });
  return events;
}

// Emergency recovery: never a soft-lock, but it costs Research and the
// current system's Fuel Whisperer / Swift Surveyor medals.
export function callRecovery(state) {
  const events = [];
  const here = nodeById(state.here);
  const relay = { helix: 'relay-zero', cinder: 'relay-zero', meridian: 'relay-zero', verdant: 'root-relay', choir: 'aurora-relay', deep: 'cinder-relay' }[here.system];
  state.research = Math.max(0, state.research - 15);
  state.recoveries[here.system] = (state.recoveries[here.system] || 0) + 1;
  state.day += 2;
  state.here = relay;
  state.selected = relay;
  state.fuel = fuelCapacity(state);
  state.view = 'chart';
  events.push({ type: 'recovery', text: `Recovery tug towed the Wayfarer to ${nodeById(relay).name} (−15 Research, +2 days).` });
  return events;
}

// True when no affordable jump exists from here (the recovery tug is the way out).
export function stranded(state) {
  return lanesFrom(state.here).every((id) => jumpCost(state, state.here, id) > state.fuel);
}
