// Tiny WebAudio synth: no audio files, everything is oscillators and filtered noise.
let ctx = null, muted = false;
export const isMuted = () => muted;
export function toggleMute() { muted = !muted; return muted; }
function ac() { if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); return ctx; }
function tone(freq, t0, dur, type = 'sine', vol = .16, slide = 0) {
  const c = ac(), o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, c.currentTime + t0);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), c.currentTime + t0 + dur);
  g.gain.setValueAtTime(vol, c.currentTime + t0);
  g.gain.exponentialRampToValueAtTime(.0001, c.currentTime + t0 + dur);
  o.connect(g).connect(c.destination); o.start(c.currentTime + t0); o.stop(c.currentTime + t0 + dur + .02);
}
export function sfx(name) {
  if (muted) return;
  try {
    if (name === 'play') { tone(520, 0, .16, 'triangle', .18, 340); tone(880, .07, .18, 'sine', .12); }
    else if (name === 'hit') { tone(160, 0, .2, 'sawtooth', .14, -90); tone(72, 0, .26, 'sine', .22, -30); }
    else if (name === 'draw') tone(700, 0, .1, 'triangle', .08, 220);
    else if (name === 'select') tone(990, 0, .07, 'sine', .07);
    else if (name === 'turn') { tone(392, 0, .14, 'triangle', .12); tone(587, .11, .2, 'triangle', .12); }
    else if (name === 'win') [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * .14, .42, 'triangle', .17));
    else if (name === 'loss') [440, 349, 294, 220].forEach((f, i) => tone(f, i * .2, .5, 'sine', .16));
  } catch (e) { /* audio is decoration; never break the duel */ }
}
