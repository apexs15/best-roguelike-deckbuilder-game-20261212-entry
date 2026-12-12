// Tiny synthesized sound effects: no audio files, just oscillators shaped
// into card snaps, brass hits, glass cracks and a low foundry bell.

let ctx = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gain, slideTo) {
  const ac = ensureCtx();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const now = ac.currentTime;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + dur);
  amp.gain.setValueAtTime(gain, now);
  amp.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(now);
  osc.stop(now + dur + 0.02);
}

export function sfx(name) {
  if (muted) return;
  if (name === 'card') tone(620, 0.09, 'triangle', 0.08, 940);
  else if (name === 'hit') tone(180, 0.16, 'square', 0.1, 70);
  else if (name === 'block') tone(320, 0.14, 'sine', 0.12, 210);
  else if (name === 'crack') tone(1400, 0.12, 'sawtooth', 0.05, 500);
  else if (name === 'shatter') {
    tone(1800, 0.25, 'sawtooth', 0.07, 300);
    tone(240, 0.3, 'square', 0.1, 60);
  } else if (name === 'surge') tone(520, 0.35, 'triangle', 0.12, 1560);
  else if (name === 'gold') tone(1180, 0.18, 'sine', 0.09, 1760);
  else if (name === 'hurt') tone(130, 0.25, 'sawtooth', 0.12, 55);
  else if (name === 'bell') tone(196, 0.9, 'sine', 0.14, 192);
  else if (name === 'win') {
    tone(523, 0.4, 'triangle', 0.1);
    setTimeout(() => tone(784, 0.55, 'triangle', 0.1), 140);
  } else if (name === 'lose') tone(220, 1.1, 'triangle', 0.12, 55);
}
