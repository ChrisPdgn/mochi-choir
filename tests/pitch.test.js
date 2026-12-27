import test from 'node:test';
import assert from 'node:assert/strict';
import { detectPitch, hzToMidi, Smoother } from '../js/pitch.js';

let seed = 7;
const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
const tone = (hz, { rate = 48000, harmonics = [1], noise = 0, vol = 0.2 } = {}) =>
  Float32Array.from({ length: 2048 }, (_, i) =>
    vol * (harmonics.reduce((s, a, k) => s + a * Math.sin((2 * Math.PI * hz * (k + 1) * i) / rate + k), 0) + noise * rand()));
const check = (hz, opts) => {
  const got = detectPitch(tone(hz, opts), opts?.rate ?? 48000);
  assert.ok(got, `${hz} Hz not heard`);
  const off = Math.abs(hzToMidi(got) - hzToMidi(hz));
  assert.ok(off < 0.3, `${hz} Hz heard as ${got.toFixed(1)}`);
};
const sweep = f => { for (let hz = 65; hz <= 1050; hz *= 1.031) f(hz); };

test('plain tones', () => sweep(hz => check(hz)));
test('plain tones at 44.1 kHz', () => sweep(hz => check(hz, { rate: 44100 })));
test('voice-like tones', () => sweep(hz => check(hz, { harmonics: [1, 0.7, 0.5, 0.35, 0.2] })));
test('voices whose second harmonic is louder than the note', () => sweep(hz => check(hz, { harmonics: [0.5, 1, 0.6, 0.3] })));
test('noisy voices', () => sweep(hz => check(hz, { harmonics: [1, 0.6, 0.3], noise: 0.3 })));
test('silence and noise are not notes', () => {
  assert.equal(detectPitch(new Float32Array(2048), 48000), null);
  for (let i = 0; i < 100; i++) assert.equal(detectPitch(tone(200, { harmonics: [0], noise: 1 }), 48000), null);
  assert.equal(detectPitch(tone(220, { vol: 0.001 }), 48000), null);
});
test('smoothing hides a single bad reading and forgets after a gap', () => {
  const s = new Smoother();
  [60, 60, 60].forEach(m => s.push(m));
  assert.equal(s.push(72), 60);
  for (let i = 0; i < 5; i++) assert.equal(s.push(null), null);
  assert.equal(s.push(50), 50);
});
