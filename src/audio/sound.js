// Procedural battle audio: sound effects and the war drums, synthesized with the
// Web Audio API. The audio context starts on the first user gesture (unlock).
import { min } from '../core/math.js';
import { game } from '../state/game.js';

// ac and master stay unset until unlock; importers see them once set.
export let ac, master;
let noise,
  beat = 0,
  nextDrum = 0,
  lastLand = 0;
game.muted = false;
export function unlock() {
  if (!ac) {
    let C = window.AudioContext || window.webkitAudioContext;
    if (!C) return;
    ac = new C();
    master = ac.createGain();
    master.gain.value = game.muted ? 0 : 0.51;
    let compressor = ac.createDynamicsCompressor();
    master.connect(compressor);
    compressor.connect(ac.destination);
    noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    let d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ac.state === 'suspended') ac.resume();
}
export function note(start, end, length, gain, delay = 0, noisy = 0, type = 'sine') {
  if (!ac || game.muted || ac.state !== 'running') return;
  let t = ac.currentTime + delay,
    g = ac.createGain(),
    s = noisy ? ac.createBufferSource() : ac.createOscillator(),
    filter;
  if (noisy) {
    s.buffer = noise;
    filter = ac.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = noisy;
    s.connect(filter);
    filter.connect(g);
  } else {
    s.type = type;
    s.connect(g);
  }
  let f = (filter || s).frequency;
  f.setValueAtTime(start, t);
  f.exponentialRampToValueAtTime(end, t + length * 0.78);
  g.gain.setValueAtTime(0.001, t);
  g.gain.linearRampToValueAtTime(gain, t + min(0.03, length * 0.08));
  g.gain.exponentialRampToValueAtTime(0.0001, t + length);
  g.connect(master);
  s.start(t);
  s.stop(t + length + 0.02);
}
export function sfx(name) {
  if (name === 'swish') {
    note(510, 5100, 0.22, 0.48, 0, 0.6);
    note(1900, 133, 0.39, 0.69, 0.069, 0.9);
    note(255, 52, 0.36, 0.18, 0.04);
  }
  if (name === 'hit') {
    note(2410, 828, 0.28, 0.96, 0, 0.47);
    note(124, 32, 0.32, 0.75);
    for (let f of [1027, 1971, 2723]) note(f, f * 0.77, 0.21, 0.083, 0.01, '', 'triangle');
  }
  if (name === 'charge') {
    note(83, 446, 0.57, 0.65);
    note(109, 3200, 0.72, 0.67, 0, 1.6);
  }
  if (name === 'boom') {
    note(180, 24, 1.4, 1.15);
    note(3500, 51, 1.94, 1.53, 0, 0.46);
    note(141, 26, 1.52, 0.83, 0.16);
    note(867, 48, 1.58, 1.25, 0.23, 0.68);
  }
  if (name === 'land' && game.time > lastLand + 0.069) {
    lastLand = game.time;
    note(83, 54, 0.19, 0.34);
    note(619, 96, 0.28, 0.37, 0, 0.49);
  }
  if (name === 'win')
    for (let i = 0; i < 5; i++)
      note(
        [220, 277, 330, 440, 660][i],
        [220, 277, 330, 440, 660][i],
        1.25,
        0.27,
        0.16 * i,
        0,
        'triangle',
      );
}
export function drums() {
  if (!ac || ac.currentTime < nextDrum) return;
  nextDrum = ac.currentTime + 0.224;
  beat = (beat + 1) % 16;
  if ([1, 4, 7, 9, 12, 14, 15, 0].includes(beat)) {
    let heavy = beat === 1 || beat === 9;
    note(heavy ? 126 : 164, heavy ? 48 : 76, 0.59, heavy ? 0.72 : 0.32);
    note(720, 97, 0.285, 0.33, 0, 0.88);
    note(193, 108, 0.37, 0.11, 0.014);
  }
}
