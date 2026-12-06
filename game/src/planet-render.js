// Planet and node rendering: every destination is drawn as a place with a
// silhouette you can recognise in one frame — banded giants, ringed worlds,
// volcanic crusts, ice spires, canopy greens, stations with rings and
// spokes, shattered belts, gates. Pure Canvas 2D, no image assets.

function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.round(((n >> 16) & 255) * f));
  const g = Math.min(255, Math.round(((n >> 8) & 255) * f));
  const b = Math.min(255, Math.round((n & 255) * f));
  return `rgb(${r},${g},${b})`;
}

export function drawPlanetBody(ctx, node, x, y, r, t) {
  const hue = node.hue;
  // Atmosphere glow
  const glow = ctx.createRadialGradient(x, y, r * 0.6, x, y, r * 2.1);
  glow.addColorStop(0, hue + '55');
  glow.addColorStop(1, hue + '00');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(x, y, r * 2.1, 0, Math.PI * 2); ctx.fill();

  // Sphere with light from upper-left
  const body = ctx.createRadialGradient(x - r * 0.45, y - r * 0.45, r * 0.15, x, y, r * 1.15);
  body.addColorStop(0, shade(hue, 1.35));
  body.addColorStop(0.55, hue);
  body.addColorStop(1, shade(hue, 0.42));
  ctx.fillStyle = body;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();

  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.clip();
  const style = node.style;
  if (style === 'ice' || style === 'ocean') {
    // Polar caps + latitude bands
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath(); ctx.ellipse(x, y - r * 0.82, r * 0.55, r * 0.22, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    for (const dy of [-0.35, 0.05, 0.45]) { ctx.beginPath(); ctx.ellipse(x, y + r * dy, r * 0.95, r * 0.1, 0, 0, Math.PI * 2); ctx.fill(); }
    if (style === 'ice') {
      ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1;
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 + 0.4;
        ctx.beginPath(); ctx.moveTo(x, y - r * 0.5);
        ctx.lineTo(x + Math.cos(a) * r * 0.7, y + Math.sin(a) * r * 0.7); ctx.stroke();
      }
    }
  } else if (style === 'volcanic') {
    ctx.fillStyle = 'rgba(40,10,8,0.55)';
    for (const [dx, dy, rr] of [[-0.3, 0.1, 0.32], [0.25, -0.25, 0.24], [0.1, 0.4, 0.2]]) {
      ctx.beginPath(); ctx.arc(x + dx * r, y + dy * r, rr * r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = '#ffd76e'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(x - r * 0.6, y + r * 0.3); ctx.lineTo(x - r * 0.1, y + r * 0.05); ctx.lineTo(x + r * 0.35, y + r * 0.35); ctx.stroke();
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath(); ctx.arc(x + r * 0.25, y - r * 0.25, r * 0.1, 0, Math.PI * 2); ctx.fill();
  } else if (style === 'jungle') {
    ctx.fillStyle = 'rgba(10,70,30,0.5)';
    for (const [dx, dy, rr] of [[-0.35, -0.2, 0.3], [0.2, 0.25, 0.36], [0.35, -0.35, 0.2], [-0.1, 0.45, 0.22]]) {
      ctx.beginPath(); ctx.arc(x + dx * r, y + dy * r, rr * r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = 'rgba(190,255,200,0.35)';
    ctx.beginPath(); ctx.ellipse(x, y - r * 0.55, r * 0.8, r * 0.16, 0, 0, Math.PI * 2); ctx.fill();
  } else if (style === 'crystal') {
    ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 1.1;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.3;
      ctx.beginPath(); ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(a) * r * 0.92, y + Math.sin(a) * r * 0.92); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath(); ctx.arc(x, y, r * 0.16, 0, Math.PI * 2); ctx.fill();
  } else if (style === 'ringed' || style === 'vault') {
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    for (const dy of [-0.4, -0.05, 0.3]) { ctx.beginPath(); ctx.ellipse(x, y + r * dy, r * 0.98, r * 0.09, 0, 0, Math.PI * 2); ctx.fill(); }
  }
  // Terminator shadow
  const term = ctx.createLinearGradient(x - r, y, x + r, y);
  term.addColorStop(0.55, 'rgba(0,0,0,0)');
  term.addColorStop(1, 'rgba(2,4,14,0.5)');
  ctx.fillStyle = term;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();

  if (style === 'ringed') {
    ctx.strokeStyle = hue + 'cc'; ctx.lineWidth = r * 0.14;
    ctx.beginPath(); ctx.ellipse(x, y, r * 1.75, r * 0.5, -0.28, Math.PI * 0.05, Math.PI * 0.95); ctx.stroke();
    ctx.strokeStyle = hue + '88'; ctx.lineWidth = r * 0.08;
    ctx.beginPath(); ctx.ellipse(x, y, r * 2.0, r * 0.58, -0.28, Math.PI * 0.05, Math.PI * 0.95); ctx.stroke();
    ctx.strokeStyle = hue + 'cc'; ctx.lineWidth = r * 0.14;
    ctx.beginPath(); ctx.ellipse(x, y, r * 1.75, r * 0.5, -0.28, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
  }
  if (style === 'star') {
    ctx.strokeStyle = hue; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, y, r * 1.35, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([4, 5]);
    ctx.beginPath(); ctx.arc(x, y, r * 1.6, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
  }
}

export function drawStationBody(ctx, node, x, y, r, t) {
  const hue = node.hue;
  const glow = ctx.createRadialGradient(x, y, r * 0.4, x, y, r * 2);
  glow.addColorStop(0, hue + '44'); glow.addColorStop(1, hue + '00');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(x, y, r * 2, 0, Math.PI * 2); ctx.fill();
  // Ring + spokes + hub: reads as a station, not a planet.
  ctx.strokeStyle = hue; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + t * 0.0002;
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); ctx.stroke();
  }
  ctx.fillStyle = shade(hue, 1.25);
  ctx.beginPath(); ctx.arc(x, y, r * 0.32, 0, Math.PI * 2); ctx.fill();
  // Blinking beacon
  if (Math.floor(t / 700) % 2 === 0) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(x, y - r, 2.2, 0, Math.PI * 2); ctx.fill();
  }
}

export function drawHazardBody(ctx, node, x, y, r, t) {
  const hue = node.hue;
  if (node.style === 'nebula') {
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2 + Math.sin(t * 0.0004 + i) * 0.2;
      const d = r * (0.4 + (i % 3) * 0.3);
      const g = ctx.createRadialGradient(x + Math.cos(a) * d, y + Math.sin(a) * d, 2, x + Math.cos(a) * d, y + Math.sin(a) * d, r * 0.9);
      g.addColorStop(0, hue + '66'); g.addColorStop(1, hue + '00');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, r * 0.9, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = shade(hue, 1.2);
    ctx.beginPath(); ctx.arc(x, y, r * 0.22, 0, Math.PI * 2); ctx.fill();
    return;
  }
  // Shattered / shard belt: a ring of tumbling rocks around a broken core.
  ctx.fillStyle = shade(hue, 0.8);
  ctx.beginPath(); ctx.arc(x, y, r * 0.42, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = hue; ctx.lineWidth = 1.2;
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + t * 0.00025 * (i % 2 ? 1 : -1);
    const d = r * (0.85 + (i % 3) * 0.22);
    const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d * 0.72;
    const s = r * (0.14 + (i % 3) * 0.05);
    ctx.fillStyle = shade(hue, 0.9 + (i % 3) * 0.2);
    ctx.beginPath();
    ctx.moveTo(px - s, py + s * 0.6); ctx.lineTo(px, py - s); ctx.lineTo(px + s, py + s * 0.6); ctx.closePath();
    ctx.fill();
  }
}

export function drawGateBody(ctx, node, x, y, r, t, open) {
  const hue = node.hue;
  const pulse = 0.75 + 0.25 * Math.sin(t * 0.003);
  const glow = ctx.createRadialGradient(x, y, r * 0.3, x, y, r * 2.4);
  glow.addColorStop(0, hue + (open ? '88' : '44')); glow.addColorStop(1, hue + '00');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(x, y, r * 2.4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = hue; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.arc(x, y, r * 0.68, 0, Math.PI * 2); ctx.stroke();
  // Triangle key motif (the Cartographer's mark)
  ctx.beginPath();
  for (let i = 0; i < 3; i++) {
    const a = -Math.PI / 2 + (i / 3) * Math.PI * 2;
    const px = x + Math.cos(a) * r * 0.5 * pulse, py = y + Math.sin(a) * r * 0.5 * pulse;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath(); ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(x, y, r * 0.14, 0, Math.PI * 2); ctx.fill();
}

export function drawNodeBody(ctx, node, x, y, r, t, opts = {}) {
  if (node.kind === 'station' || node.kind === 'relay') drawStationBody(ctx, node, x, y, r, t);
  else if (node.kind === 'hazard') drawHazardBody(ctx, node, x, y, r, t);
  else if (node.style === 'gate') drawGateBody(ctx, node, x, y, r, t, opts.gateOpen);
  else if (node.kind === 'survey') {
    ctx.strokeStyle = node.hue; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = node.hue;
    ctx.beginPath(); ctx.arc(x, y, r * 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x, y - r * 1.7); ctx.stroke();
  } else drawPlanetBody(ctx, node, x, y, r, t);
}
