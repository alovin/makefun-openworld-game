// audio.js — tiny synthesized soundscape: wind, birdsong, hoofbeats, chimes.
// No audio files; everything is oscillators and filtered noise, started on
// the first user gesture so browsers allow it.

let ctx = null;
let master = null;

export function startAudio() {
  if (ctx) { ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
    startWind();
  } catch { ctx = null; }
}

function startWind() {
  const len = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02;
    data[i] = last * 3.2;
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 420;
  const gain = ctx.createGain();
  gain.gain.value = 0.05;
  src.connect(filter).connect(gain).connect(master);
  src.start();
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.07;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.025;
  lfo.connect(lfoGain).connect(gain.gain);
  lfo.start();
}

function tone(freq, dur, type = "sine", vol = 0.12, slideTo = null, delay = 0) {
  if (!ctx) return;
  const t = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(vol, t + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(master);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

export const sfx = {
  step() { tone(90 + Math.random() * 30, 0.07, "triangle", 0.03); },
  hoof() { tone(70 + Math.random() * 25, 0.09, "triangle", 0.07); },
  pickup() { tone(880, 0.18, "sine", 0.1); tone(1320, 0.24, "sine", 0.08, null, 0.07); },
  quest() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.34, "triangle", 0.1, null, i * 0.11)); },
  swing() { tone(600, 0.12, "sawtooth", 0.03, 180); },
  hit() { tone(160, 0.16, "square", 0.08, 70); },
  hurt() { tone(220, 0.22, "sawtooth", 0.09, 110); },
  mount() { tone(392, 0.2, "triangle", 0.09); tone(587, 0.28, "triangle", 0.09, null, 0.1); },
  bell() { tone(784, 1.4, "sine", 0.12); tone(1175, 1.0, "sine", 0.05); },
  bird() { tone(2100 + Math.random() * 600, 0.14, "sine", 0.025, 2600); },
};
