// Synthesized WebAudio effects — no audio files, works offline. M toggles mute.
let ctx = null;
export let muted = false;
export function toggleMute() { muted = !muted; return muted; }
function ensure() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.12, slide = 0, delay = 0) {
  if (muted) return;
  const ac = ensure(); if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator(), g = ac.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}
function noise(dur, gain = 0.1, delay = 0) {
  if (muted) return;
  const ac = ensure(); if (!ac) return;
  const t0 = ac.currentTime + delay;
  const buf = ac.createBuffer(1, ac.sampleRate * dur, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ac.createBufferSource(); src.buffer = buf;
  const g = ac.createGain(); g.gain.value = gain;
  const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900;
  src.connect(f).connect(g).connect(ac.destination);
  src.start(t0);
}
export const sfx = {
  click: () => tone(620, 0.07, 'triangle', 0.06),
  card: () => { noise(0.12, 0.05); tone(440, 0.1, 'triangle', 0.05, 220); },
  hit: () => { noise(0.16, 0.14); tone(150, 0.18, 'sawtooth', 0.08, -80); },
  block: () => tone(300, 0.14, 'square', 0.05, -60),
  hurt: () => tone(220, 0.22, 'sawtooth', 0.09, -120),
  heal: () => { tone(523, 0.16, 'sine', 0.08); tone(784, 0.22, 'sine', 0.08, 0, 0.1); },
  gold: () => { tone(988, 0.09, 'triangle', 0.07); tone(1319, 0.14, 'triangle', 0.07, 0, 0.07); },
  potion: () => tone(380, 0.2, 'sine', 0.08, 300),
  victory: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.28, 'triangle', 0.09, 0, i * 0.13)),
  defeat: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.34, 'triangle', 0.09, 0, i * 0.16)),
  turn: () => tone(500, 0.09, 'triangle', 0.05, 120),
};
