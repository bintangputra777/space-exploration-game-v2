// Synthesized WebAudio feedback: scan ping, bearing lock, discovery chord,
// travel hum, medal chime, gate swell. No audio files, no network.

let ctx = null;
let muted = false;

function ac() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; }
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, delay = 0, slideTo = null) {
  if (muted) return;
  const a = ac();
  if (!a) return;
  const t0 = a.currentTime + delay;
  const osc = a.createOscillator();
  const g = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(a.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function setMuted(m) { muted = m; }
export function isMuted() { return muted; }

export function playScan() { tone(880, 0.5, 'sine', 0.1, 0, 1320); tone(440, 0.7, 'triangle', 0.05, 0.05); }
export function playLock() { tone(660, 0.18, 'square', 0.06); tone(990, 0.3, 'square', 0.06, 0.12); }
export function playReveal() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.7, 'sine', 0.1, i * 0.09)); }
export function playDiscovery() { tone(392, 0.5, 'triangle', 0.1); tone(587, 0.6, 'triangle', 0.09, 0.1); }
export function playTravel() { tone(110, 0.9, 'sawtooth', 0.045, 0, 196); tone(220, 0.9, 'sine', 0.05, 0, 330); }
export function playMedal() { [784, 988, 1175].forEach((f, i) => tone(f, 0.45, 'sine', 0.09, i * 0.08)); }
export function playGate() { [262, 392, 523, 784, 1046].forEach((f, i) => tone(f, 1.2, 'sine', 0.1, i * 0.14)); }
export function playDenied() { tone(160, 0.25, 'square', 0.07); }
