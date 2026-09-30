// Tiny synthesized sound effects — no audio files to license or ship.
let ctx = null;
let enabled = true;

export function setSound(v) { enabled = v; }

function ac() {
  if (!ctx) {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    ctx = new C();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, { type = 'sine', vol = 0.18, slide = 0, delay = 0 } = {}) {
  const a = ac();
  if (!a) return;
  const t = a.currentTime + delay;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

export const sfx = {
  tap() { if (enabled) tone(520, 0.06, { type: 'triangle', vol: 0.08 }); },
  mark() { if (enabled) tone(300, 0.05, { type: 'square', vol: 0.04 }); },
  meow() {
    if (!enabled) return;
    const f = 620 + Math.random() * 180;
    tone(f, 0.09, { type: 'sine', vol: 0.14, slide: 260 });
    tone(f + 250, 0.22, { type: 'sine', vol: 0.12, slide: -380, delay: 0.08 });
  },
  error() { if (enabled) tone(180, 0.18, { type: 'sawtooth', vol: 0.06, slide: -60 }); },
  coin() { if (enabled) { tone(988, 0.07, { type: 'square', vol: 0.05 }); tone(1319, 0.16, { type: 'square', vol: 0.05, delay: 0.07 }); } },
  win() {
    if (!enabled) return;
    [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.22, { type: 'triangle', vol: 0.13, delay: i * 0.09 }));
    setTimeout(() => sfx.meow(), 520);
  },
  hint() { if (enabled) [880, 1175].forEach((f, i) => tone(f, 0.14, { type: 'sine', vol: 0.1, delay: i * 0.08 })); },
};
