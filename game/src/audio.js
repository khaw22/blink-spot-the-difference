// BLINK sound: tiny WebAudio synth, no audio files. A soft click for taps,
// a bright two-note chime when a difference is found, a low buzz for a
// wrong click, and a little arpeggio when a level clears.

let ctx = null;
let muted = false;

function ensureContext() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function tone(freq, start, dur, type = 'sine', gain = 0.08) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.setValueAtTime(gain, ac.currentTime + start);
  g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + start + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(ac.currentTime + start);
  osc.stop(ac.currentTime + start + dur + 0.02);
}

export function playClick() {
  tone(620, 0, 0.06, 'triangle', 0.05);
}

export function playFound() {
  tone(880, 0, 0.12, 'sine', 0.09);
  tone(1318, 0.09, 0.18, 'sine', 0.09);
}

export function playWrong() {
  tone(160, 0, 0.18, 'sawtooth', 0.05);
}

export function playHint() {
  tone(1046, 0, 0.1, 'sine', 0.06);
  tone(1568, 0.08, 0.14, 'sine', 0.05);
}

export function playLevelClear() {
  [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.11, 0.22, 'triangle', 0.08));
}
