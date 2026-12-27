import { SETTINGS } from './settings.js';

export const hzToMidi = hz => 69 + 12 * Math.log2(hz / 440);
export const midiToHz = midi => 440 * 2 ** ((midi - 69) / 12);

/**
 * McLeod pitch method. Compares the sound with delayed copies of itself; the
 * first delay that matches well is one period of the note.
 * Returns the pitch in Hz, or null for silence, noise and talking hiss.
 */
export function detectPitch(samples, sampleRate, opts = SETTINGS) {
  const n = samples.length;
  let energy = 0;
  for (let i = 0; i < n; i++) energy += samples[i] * samples[i];
  if (Math.sqrt(energy / n) < opts.minLoudness) return null;

  const maxLag = Math.min(Math.ceil(sampleRate / opts.minHz), n >> 1);
  const minLag = Math.floor(sampleRate / opts.maxHz);
  const window = n - maxLag - 1;
  const match = new Float32Array(maxLag + 2);
  for (let lag = 0; lag <= maxLag + 1; lag++) {
    let same = 0, power = 0;
    for (let i = 0; i < window; i++) {
      const a = samples[i], b = samples[i + lag];
      same += a * b;
      power += a * a + b * b;
    }
    match[lag] = power ? (2 * same) / power : 0;
  }

  // Highest point of each hump after the curve first dips below zero.
  const peaks = [];
  let lag = 1;
  while (lag <= maxLag && match[lag] > 0) lag++;
  while (lag <= maxLag) {
    while (lag <= maxLag && match[lag] <= 0) lag++;
    let best = 0;
    while (lag <= maxLag && match[lag] > 0) {
      if (match[lag] > match[lag - 1] && match[lag] >= match[lag + 1] && (!best || match[lag] > match[best])) best = lag;
      lag++;
    }
    if (best >= minLag) peaks.push(best);
  }
  if (!peaks.length) return null;

  const top = Math.max(...peaks.map(p => match[p]));
  if (top < opts.minClarity) return null;
  const p = peaks.find(q => match[q] >= top * 0.92); // the earliest good match avoids octave-low errors
  const [l, c, r] = [match[p - 1], match[p], match[p + 1]];
  const bend = l - 2 * c + r;
  const hz = sampleRate / (p + (bend ? (0.5 * (l - r)) / bend : 0));
  return hz >= opts.minHz && hz <= opts.maxHz ? hz : null;
}

/** Median of the last few readings, so one bad reading can't jerk the mochi. */
export class Smoother {
  constructor(size = 5) { this.size = size; this.recent = []; this.gaps = 0; }
  push(midi) {
    if (midi == null) {
      if (++this.gaps > 3) this.recent = [];
      return null;
    }
    this.gaps = 0;
    this.recent.push(midi);
    if (this.recent.length > this.size) this.recent.shift();
    return median(this.recent);
  }
}

export function median(list) {
  const s = [...list].sort((a, b) => a - b), m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}
