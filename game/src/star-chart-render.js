// Star-chart rendering: nebula backdrops per system, lanes (charted lanes
// glow), bearing cones with confidence, FIX markers, the ship with its
// engine trail, scan pulses and discovery bursts. Also draws the local
// planet-site map. The chart is the game's face: it must read as a rich,
// complete exploration game in a single frame.

import { EDGES, NODES, SYSTEMS, nodeById, signalFor } from './world-data.js';
import { isVisible } from './game-state.js';
import { bestFix, coneHalfAngle, laneKey } from './triangulation.js';
import { drawNodeBody, drawPlanetBody } from './planet-render.js';

export const CHART_W = 1400;
export const CHART_H = 780;

// Deterministic starfield (seeded, identical every run).
function seededStars() {
  const stars = [];
  let s = 1234567;
  const rnd = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
  for (let i = 0; i < 420; i++) stars.push({ x: rnd() * CHART_W, y: rnd() * CHART_H, r: rnd() * 1.4 + 0.3, a: 0.25 + rnd() * 0.65 });
  return stars;
}
const STARS = seededStars();

function systemBounds() {
  const out = {};
  for (const sys of SYSTEMS) {
    const nodes = NODES.filter((n) => n.system === sys.id);
    const xs = nodes.map((n) => n.x), ys = nodes.map((n) => n.y);
    out[sys.id] = {
      x: Math.min(...xs) - 62, y: Math.min(...ys) - 58,
      w: Math.max(...xs) - Math.min(...xs) + 124, h: Math.max(...ys) - Math.min(...ys) + 116,
    };
  }
  return out;
}
const BOUNDS = systemBounds();

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawNebula(ctx, sys, t) {
  const b = BOUNDS[sys.id];
  const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
  for (let i = 0; i < 3; i++) {
    const ox = Math.sin(t * 0.00011 + i * 2.1) * 26;
    const oy = Math.cos(t * 0.00009 + i * 1.7) * 18;
    const g = ctx.createRadialGradient(cx + ox, cy + oy, 10, cx + ox, cy + oy, b.w * 0.55);
    g.addColorStop(0, sys.tint + '1f');
    g.addColorStop(1, sys.tint + '00');
    ctx.fillStyle = g;
    ctx.fillRect(b.x - 40, b.y - 40, b.w + 80, b.h + 80);
  }
}

function drawCone(ctx, state, bearing, targetNode) {
  const from = nodeById(bearing.from);
  const half = coneHalfAngle(state, bearing);
  const len = Math.hypot(targetNode.x - from.x, targetNode.y - from.y) * 1.12;
  const g = ctx.createRadialGradient(from.x, from.y, 4, from.x, from.y, len);
  g.addColorStop(0, 'rgba(94,225,255,0.34)');
  g.addColorStop(1, 'rgba(94,225,255,0.02)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.arc(from.x, from.y, len, bearing.angle - half, bearing.angle + half);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(140,235,255,0.5)';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(from.x, from.y);
  ctx.lineTo(from.x + Math.cos(bearing.angle) * len, from.y + Math.sin(bearing.angle) * len); ctx.stroke();
}

function drawShip(ctx, x, y, angle, t, thrust) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  if (thrust) {
    const flicker = 8 + Math.sin(t * 0.05) * 3;
    const g = ctx.createLinearGradient(-8, 0, -8 - flicker * 2.2, 0);
    g.addColorStop(0, 'rgba(160,240,255,0.95)');
    g.addColorStop(0.4, 'rgba(94,180,255,0.55)');
    g.addColorStop(1, 'rgba(94,120,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-7, -3.4); ctx.lineTo(-8 - flicker * 2.2, 0); ctx.lineTo(-7, 3.4); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#eaf6ff';
  ctx.beginPath();
  ctx.moveTo(13, 0); ctx.lineTo(-8, -6.5); ctx.lineTo(-4.5, 0); ctx.lineTo(-8, 6.5); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5ee1ff';
  ctx.beginPath(); ctx.arc(3, 0, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawChart(ctx, state, fx, t) {
  ctx.clearRect(0, 0, CHART_W, CHART_H);
  const bg = ctx.createLinearGradient(0, 0, 0, CHART_H);
  bg.addColorStop(0, '#060a1c'); bg.addColorStop(1, '#0a0f26');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, CHART_W, CHART_H);
  for (const s of STARS) {
    ctx.globalAlpha = s.a * (0.75 + 0.25 * Math.sin(t * 0.001 + s.x));
    ctx.fillStyle = '#cfe8ff';
    ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;

  // System panels + nebulas
  for (const sys of SYSTEMS) {
    drawNebula(ctx, sys, t);
    const b = BOUNDS[sys.id];
    ctx.fillStyle = 'rgba(10,16,38,0.42)';
    ctx.strokeStyle = sys.tint + '55';
    ctx.lineWidth = 1.2;
    roundRect(ctx, b.x, b.y, b.w, b.h, 18);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = sys.tint;
    ctx.font = '700 15px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(sys.name.toUpperCase(), b.x + 14, b.y + 24);
  }

  // Lanes
  for (const [a, b] of EDGES) {
    const na = nodeById(a), nb = nodeById(b);
    if (!isVisible(state, na) || !isVisible(state, nb)) continue;
    const charted = state.chartedLanes[laneKey(a, b)];
    const active = (state.here === a && state.selected === b) || (state.here === b && state.selected === a);
    ctx.strokeStyle = active ? 'rgba(140,235,255,0.95)' : charted ? 'rgba(120,200,255,0.5)' : 'rgba(120,150,200,0.22)';
    ctx.lineWidth = active ? 2.4 : charted ? 1.6 : 1.1;
    ctx.setLineDash(charted || active ? [] : [4, 5]);
    ctx.beginPath(); ctx.moveTo(na.x, na.y); ctx.lineTo(nb.x, nb.y); ctx.stroke();
    ctx.setLineDash([]);
  }

  // Bearing cones + FIX markers for unrevealed signals
  for (const [targetId, list] of Object.entries(state.bearings)) {
    if (state.revealed[targetId]) continue;
    const target = nodeById(targetId);
    for (const b of list) drawCone(ctx, state, b, target);
    const fix = bestFix(state, targetId);
    if (fix && fix.point) {
      const p = fix.point;
      ctx.strokeStyle = fix.conf >= 55 ? '#7dff9a' : '#ffd76e';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(p.x, p.y, 10 + Math.sin(t * 0.006) * 2, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(p.x - 15, p.y); ctx.lineTo(p.x + 15, p.y);
      ctx.moveTo(p.x, p.y - 15); ctx.lineTo(p.x, p.y + 15); ctx.stroke();
      ctx.fillStyle = fix.conf >= 55 ? '#7dff9a' : '#ffd76e';
      ctx.font = '700 13px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`FIX ${fix.conf}%`, p.x, p.y - 20);
    }
  }

  // Signal hints at observation points
  const hereSignal = signalFor(state.here);
  if (hereSignal && !state.revealed[hereSignal.target]) {
    const here = nodeById(state.here);
    ctx.fillStyle = '#5ee1ff';
    ctx.font = '600 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('signal here — SCAN (S)', here.x, here.y - here.r - 16);
  }

  // Nodes
  for (const node of NODES) {
    if (!isVisible(state, node)) continue;
    const charted = state.charted[node.id];
    const visited = state.visited[node.id];
    const r = node.r;
    if (!charted && node.kind !== 'survey') {
      // Uncharted: dim silhouette with a ? — still a place worth reaching.
      ctx.globalAlpha = 0.55;
      drawNodeBody(ctx, node, node.x, node.y, r, t, { gateOpen: state.gateOpen });
      ctx.globalAlpha = 1;
      ctx.fillStyle = 'rgba(230,240,255,0.85)';
      ctx.font = '700 13px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('?', node.x, node.y + 4);
    } else {
      drawNodeBody(ctx, node, node.x, node.y, r, t, { gateOpen: state.gateOpen });
    }
    if (node.id === state.selected) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([5, 4]);
      ctx.beginPath(); ctx.arc(node.x, node.y, r + 9, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
    }
    if (node.hidden && state.revealed[node.id] && !visited) {
      ctx.strokeStyle = '#7dff9a';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(node.x, node.y, r + 5 + Math.sin(t * 0.005) * 1.5, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = charted ? '#eaf6ff' : 'rgba(200,215,240,0.75)';
    ctx.font = `${charted ? '600' : '500'} 12.5px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(node.name, node.x, node.y + r + 15);
    if (!charted && node.kind !== 'survey') {
      ctx.fillStyle = 'rgba(170,190,220,0.6)';
      ctx.font = '10.5px system-ui, sans-serif';
      ctx.fillText('uncharted', node.x, node.y + r + 28);
    }
  }

  // Scan pulse + discovery burst effects
  if (fx.scanPulse) {
    const p = fx.scanPulse;
    const age = (t - p.start) / 900;
    if (age < 1) {
      ctx.strokeStyle = `rgba(94,225,255,${0.8 * (1 - age)})`;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(p.x, p.y, 12 + age * 130, 0, Math.PI * 2); ctx.stroke();
    }
  }
  if (fx.burst) {
    const b = fx.burst;
    const age = (t - b.start) / 1600;
    if (age < 1) {
      for (let i = 0; i < 26; i++) {
        const a = (i / 26) * Math.PI * 2;
        const d = 14 + age * 90 * (0.6 + (i % 5) * 0.12);
        ctx.fillStyle = `rgba(255,240,180,${1 - age})`;
        ctx.beginPath(); ctx.arc(b.x + Math.cos(a) * d, b.y + Math.sin(a) * d, 2.4 * (1 - age) + 0.6, 0, Math.PI * 2); ctx.fill();
      }
      ctx.strokeStyle = `rgba(125,255,154,${0.9 * (1 - age)})`;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(b.x, b.y, 16 + age * 70, 0, Math.PI * 2); ctx.stroke();
    }
  }

  // Ship (animated along the lane while travelling)
  const hereNode = nodeById(state.here);
  if (fx.travel) {
    const tr = fx.travel;
    const k = Math.min(1, (t - tr.start) / tr.dur);
    const ease = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    const x = tr.x1 + (tr.x2 - tr.x1) * ease;
    const y = tr.y1 + (tr.y2 - tr.y1) * ease;
    const angle = Math.atan2(tr.y2 - tr.y1, tr.x2 - tr.x1);
    // Trail
    for (let i = 1; i <= 7; i++) {
      const kk = Math.max(0, ease - i * 0.035);
      ctx.fillStyle = `rgba(94,200,255,${0.3 - i * 0.035})`;
      ctx.beginPath(); ctx.arc(tr.x1 + (tr.x2 - tr.x1) * kk, tr.y1 + (tr.y2 - tr.y1) * kk, 3.4 - i * 0.3, 0, Math.PI * 2); ctx.fill();
    }
    drawShip(ctx, x, y, angle, t, true);
  } else {
    const sel = nodeById(state.selected);
    const angle = sel && sel.id !== state.here ? Math.atan2(sel.y - hereNode.y, sel.x - hereNode.x) : -0.6;
    const bob = Math.sin(t * 0.002) * 2;
    drawShip(ctx, hereNode.x + hereNode.r + 14, hereNode.y - hereNode.r - 6 + bob, angle, t, false);
  }
}

// Local planet-site map: the destination fills the frame, its sites marked.
export function drawLocalMap(ctx, state, node, t) {
  ctx.clearRect(0, 0, CHART_W, CHART_H);
  const bg = ctx.createLinearGradient(0, 0, 0, CHART_H);
  bg.addColorStop(0, '#070b20'); bg.addColorStop(1, '#0c1230');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, CHART_W, CHART_H);
  for (const s of STARS) {
    ctx.globalAlpha = s.a * 0.7;
    ctx.fillStyle = '#cfe8ff';
    ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;

  const cx = 430, cy = 400, R = 235;
  // Surface disc
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.clip();
  const surf = ctx.createRadialGradient(cx - R * 0.4, cy - R * 0.4, R * 0.1, cx, cy, R * 1.2);
  surf.addColorStop(0, node.hue);
  surf.addColorStop(1, '#0a1028');
  ctx.fillStyle = surf;
  ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
  // Terrain texture: bright bands + dark continents for surface contrast
  ctx.globalAlpha = 0.22;
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 9; i++) {
    ctx.beginPath();
    ctx.ellipse(cx + Math.sin(i * 2.3) * R * 0.4, cy - R + i * (R * 2 / 9), R * 0.75, R * 0.07, 0.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 0.3;
  ctx.fillStyle = '#04061a';
  for (const [dx, dy, rr] of [[-0.35, -0.25, 0.3], [0.3, 0.3, 0.36], [0.42, -0.38, 0.2], [-0.15, 0.5, 0.24], [0.05, -0.55, 0.18]]) {
    ctx.beginPath(); ctx.arc(cx + dx * R, cy + dy * R, rr * R, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.restore();
  drawPlanetBody(ctx, node, cx, cy, R, t);
  ctx.strokeStyle = node.hue + '88';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(cx, cy, R + 4, 0, Math.PI * 2); ctx.stroke();

  ctx.fillStyle = '#eaf6ff';
  ctx.font = '700 30px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(node.name, 60, 70);
  ctx.fillStyle = node.hue;
  ctx.font = '600 15px system-ui, sans-serif';
  ctx.fillText(node.tag.toUpperCase(), 60, 96);

  // Sites around the disc
  const finds = node.sites.filter((s) => s.kind === 'find');
  finds.forEach((site, i) => {
    const a = -Math.PI / 2 + (i / Math.max(1, finds.length)) * Math.PI * 2 + 0.5;
    const sx = cx + Math.cos(a) * R * 0.66;
    const sy = cy + Math.sin(a) * R * 0.66;
    const done = state.investigated[site.id];
    ctx.fillStyle = done ? 'rgba(125,255,154,0.9)' : '#ffd76e';
    ctx.strokeStyle = '#0a1028';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(sx, sy, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#0a1028';
    ctx.font = '700 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(done ? '✓' : '!', sx, sy + 4);
    ctx.fillStyle = '#eaf6ff';
    ctx.font = '600 13px system-ui, sans-serif';
    ctx.fillText(site.name, sx, sy - 18);
  });

  // Ship in orbit
  const oa = t * 0.00035;
  const ox = cx + Math.cos(oa) * (R + 46), oy = cy + Math.sin(oa) * (R + 46) * 0.62;
  ctx.strokeStyle = 'rgba(160,200,255,0.3)';
  ctx.setLineDash([3, 6]);
  ctx.beginPath(); ctx.ellipse(cx, cy, R + 46, (R + 46) * 0.62, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
  drawShip(ctx, ox, oy, oa + Math.PI / 2, t, true);
}
