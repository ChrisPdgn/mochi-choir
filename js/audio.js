// Microphone in, silly noises out. Everything you hear is synthesised here.
// The microphone is only ever measured for pitch: nothing is recorded, stored
// or sent anywhere.
import { SETTINGS } from './settings.js';
import { detectPitch, hzToMidi, midiToHz, Smoother } from './pitch.js';

export class Audio {
  constructor({ fake = false } = {}) {
    this.fake = fake;
    this.muted = false;
    this.deafUntil = 0;
    this.lastRead = 0;
    this.midi = null;
    this.smoother = new Smoother();
  }

  /** Call from a tap: phones refuse sound and the mic otherwise. */
  async start() {
    if (!this.ctx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new Ctx({ latencyHint: 'interactive' });
      this.out = this.ctx.createGain();
      const limiter = this.ctx.createDynamicsCompressor();
      this.out.connect(limiter).connect(this.ctx.destination);
      this.setMuted(this.muted);
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 2048;
      this.samples = new Float32Array(2048);
      const len = this.ctx.sampleRate;
      this.noiseBuffer = this.ctx.createBuffer(1, len, len);
      const d = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      document.addEventListener('visibilitychange', () => { if (!document.hidden) this.wake(); });
      document.addEventListener('pointerdown', () => this.wake());
    }
    this.ctx.resume();
    if (this.fake) this.#startFake(); else await this.#startMic();
  }

  // Coming back from a phone call or another app can stop sound and the mic.
  wake() {
    if (this.ctx && this.ctx.state !== 'running') this.ctx.resume().catch(() => {});
    if (this.stream && !this.fake && this.stream.getAudioTracks().every(t => t.readyState === 'ended')) {
      this.stream = null;
      this.#startMic().catch(() => {});
    }
  }

  async #startMic() {
    if (this.stream) return;
    if (!navigator.mediaDevices?.getUserMedia) throw new DOMException('No microphone access here', 'NotSupportedError');
    try { if (navigator.audioSession) navigator.audioSession.type = 'play-and-record'; } catch { /* older Safari */ }
    this.stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
    });
    this.source?.disconnect();
    this.source = this.ctx.createMediaStreamSource(this.stream);
    this.source.connect(this.analyser); // not to the speakers
  }

  #startFake() {
    if (this.fakeOsc) return;
    this.fakeOsc = this.ctx.createOscillator();
    this.fakeOsc.type = 'triangle';
    this.fakeGain = this.ctx.createGain();
    this.fakeGain.gain.value = 0;
    this.fakeOsc.connect(this.fakeGain).connect(this.analyser);
    this.fakeOsc.start();
  }
  /** Test voice: a MIDI note, or null for silence. */
  fakeSing(midi) {
    if (!this.fakeOsc) return;
    if (midi != null) this.fakeOsc.frequency.setTargetAtTime(midiToHz(midi), this.ctx.currentTime, 0.02);
    this.fakeGain.gain.setTargetAtTime(midi == null ? 0 : 0.3, this.ctx.currentTime, 0.01);
  }

  stopMic() {
    this.stream?.getTracks().forEach(t => t.stop());
    this.source?.disconnect();
    this.stream = this.source = null;
  }

  setMuted(on) {
    this.muted = on;
    if (this.out) this.out.gain.value = on ? 0 : 0.9;
  }

  /** True while the game is making noise it might mistake for singing. */
  get deaf() { return !this.ctx || this.ctx.state !== 'running' || this.ctx.currentTime < this.deafUntil; }
  #cover(secs) { if (!this.muted) this.deafUntil = Math.max(this.deafUntil, this.ctx.currentTime + secs + 0.15); }

  /** The note being sung right now, or null. */
  read(now = performance.now()) {
    if (this.deaf) { this.smoother.recent = []; return (this.midi = null); }
    if (now - this.lastRead >= 28) {
      this.lastRead = now;
      this.analyser.getFloatTimeDomainData(this.samples);
      const hz = detectPitch(this.samples, this.ctx.sampleRate, SETTINGS);
      this.midi = this.smoother.push(hz && hzToMidi(hz));
    }
    return this.midi;
  }

  // ---------- sound building blocks ----------

  #env(at, dur, vol, attack = 0.02, release = 0.08) {
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(vol, at + attack);
    g.gain.setValueAtTime(vol, Math.max(at + attack, at + dur - release));
    g.gain.linearRampToValueAtTime(0, at + dur);
    g.connect(this.out);
    return g;
  }
  #osc(type, hz, at, dur, to) {
    const o = this.ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(hz, at);
    o.connect(to);
    o.start(at);
    o.stop(at + dur + 0.05);
    return o;
  }
  #noise(at, dur, vol, filter, hz, to = hz, q = 1) {
    const n = this.ctx.createBufferSource(), f = this.ctx.createBiquadFilter();
    n.buffer = this.noiseBuffer; n.loop = true;
    f.type = filter; f.Q.value = q;
    f.frequency.setValueAtTime(hz, at);
    f.frequency.exponentialRampToValueAtTime(to, at + dur);
    n.connect(f).connect(this.#env(at, dur, vol, 0.01, dur * 0.6));
    n.start(at, Math.random() * 0.5); n.stop(at + dur + 0.05);
  }
  #slide(type, points, at, dur, vol, attack = 0.02) {
    const o = this.#osc(type, points[0], at, dur, this.#env(at, dur, vol, attack));
    points.slice(1).forEach((hz, i) => o.frequency.exponentialRampToValueAtTime(hz, at + (dur * (i + 1)) / (points.length - 1)));
    return o;
  }
  /** A little sung vowel: buzz pushed through two mouth-shaped filters. */
  #sing(midi, at, dur, vol, [f1, f2] = [820, 1250], wobble = 0.12) {
    const env = this.#env(at, dur, vol, 0.06, 0.18), hz = midiToHz(midi);
    const mix = this.ctx.createGain();
    for (const [f, g, q] of [[f1, 1, 4], [f2, 0.7, 6]]) {
      const b = this.ctx.createBiquadFilter(), amp = this.ctx.createGain();
      b.type = 'bandpass'; b.frequency.value = Math.max(f, hz); b.Q.value = q; amp.gain.value = g;
      mix.connect(b).connect(amp).connect(env);
    }
    const saw = this.#osc('sawtooth', hz, at, dur, mix);
    const soft = this.ctx.createGain(); soft.gain.value = 0.35; soft.connect(env);
    const body = this.#osc('triangle', hz, at, dur, soft);
    const lfo = this.ctx.createOscillator(), depth = this.ctx.createGain();
    lfo.frequency.value = 5.5;
    depth.gain.setValueAtTime(0, at);
    depth.gain.linearRampToValueAtTime(wobble * 100, at + Math.min(0.5, dur));
    lfo.connect(depth); depth.connect(saw.detune); depth.connect(body.detune);
    lfo.start(at); lfo.stop(at + dur + 0.05);
  }

  /** Plays a sound by name. Returns how long it lasts, in seconds. */
  play(name, arg) {
    if (!this.ctx || !SOUNDS[name]) return 0;
    const secs = SOUNDS[name](this.#kit, this.ctx.currentTime + 0.02, arg) ?? 0.3;
    this.#cover(secs);
    return secs;
  }
  #kit = {
    sing: (...a) => this.#sing(...a), slide: (...a) => this.#slide(...a), noise: (...a) => this.#noise(...a),
    ping: (midi, at, dur = 0.4, vol = 0.16) => this.#slide('sine', [midiToHz(midi), midiToHz(midi)], at, dur, vol, 0.005),
  };
}

const SOUNDS = {
  // The note to copy, sung by one of the choir.
  note(k, t, { midi, long }) { const d = long ? 2 : 1.2; k.sing(midi, t, d, 0.55); return d; },
  // Your wrong note, handed back by a very small balloon.
  squeak(k, t, midi) {
    let m = midi; while (m < 82) m += 12;
    k.sing(m, t, 1.1, 0.5, [1700, 2900], 0.5);
    return 1.1;
  },
  cough(k, t) { k.noise(t, 0.09, 0.4, 'bandpass', 1500, 700, 2); k.noise(t + 0.22, 0.13, 0.5, 'bandpass', 1300, 500, 2); return 0.4; },
  boop(k, t) { const f = 420 + Math.random() * 260; k.slide('sine', [f, f * 1.9], t, 0.09, 0.3); k.slide('sine', [f * 2, f * 2.5], t + 0.09, 0.07, 0.18); return 0.18; },
  giggle(k, t) { const m = 79 + Math.random() * 6; [0, 1, 2, 3].forEach(i => k.sing(m - i * 1.2, t + i * 0.085, 0.07, 0.3, [1100, 2300], 0)); return 0.36; },
  happy(k, t) { [72, 76, 79, 84].forEach((m, i) => k.ping(m, t + i * 0.09, 0.5)); [60, 64, 67].forEach(m => k.sing(m, t + 0.3, 1.2, 0.16)); return 1.5; },
  melt(k, t) { k.slide('sine', [700, 260, 150], t, 0.9, 0.14); return 0.9; },
  cricket(k, t) { for (let c = 0; c < 3; c++) for (let i = 0; i < 3; i++) k.slide('square', [4300, 4200], t + c * 0.75 + i * 0.05, 0.03, 0.035, 0.004); return 1.7; },
  blink(k, t) { k.slide('sine', [900, 500], t, 0.05, 0.2, 0.003); return 0.05; },
  inflate(k, t) { k.slide('triangle', [130, 210, 420, 900], t, 1.1, 0.16); k.noise(t, 1.1, 0.06, 'bandpass', 400, 2200, 2); return 1.1; },
  deflate(k, t) {
    const o = k.slide('sawtooth', [900, 500, 760, 380, 520, 180, 90], t, 1.7, 0.11);
    o.detune.setValueAtTime(0, t); for (let i = 0; i < 40; i++) o.detune.linearRampToValueAtTime(i % 2 ? 160 : -160, t + i * 0.042);
    k.noise(t, 1.7, 0.16, 'highpass', 2600, 700); return 1.7;
  },
  gasp(k, t) { k.noise(t, 0.35, 0.28, 'bandpass', 700, 2600, 2); k.sing(76, t, 0.28, 0.16, [900, 1900], 0); return 0.4; },
  thud(k, t) { k.slide('sine', [150, 45], t, 0.28, 0.7, 0.004); k.noise(t, 0.1, 0.2, 'lowpass', 500, 120); return 0.3; },
  swoon(k, t) { k.slide('sine', [1250, 1100, 620, 210], t, 1.8, 0.14, 0.1); return 1.8; },
  hop(k, t) { k.slide('triangle', [260, 480], t, 0.09, 0.22); return 0.1; },
  clasp(k, t) { k.noise(t, 0.03, 0.35, 'highpass', 2500); k.noise(t + 0.13, 0.03, 0.35, 'highpass', 3200); return 0.2; },
  sob(k, t) { for (let i = 0; i < 6; i++) { const m = 77 - i * 0.7; k.sing(m, t + i * 0.42, 0.3, 0.34, [950, 1700], 0.6); k.noise(t + i * 0.42 + 0.31, 0.08, 0.06, 'bandpass', 1800, 2400, 2); } return 2.6; },
  flood(k, t) { k.noise(t, 2.6, 0.22, 'lowpass', 220, 1100); for (let i = 0; i < 9; i++) k.slide('sine', [280 + i * 40, 620 + i * 50], t + 0.4 + i * 0.22, 0.08, 0.09); return 2.6; },
  yip(k, t) { [0, 0.18].forEach(d => k.slide('triangle', [520, 980, 640], t + d, 0.12, 0.26)); return 0.32; },
  fanfare(k, t) { [[67, 0, 0.16], [67, 0.17, 0.1], [67, 0.28, 0.1], [72, 0.4, 0.9]].forEach(([m, d, l]) => { k.slide('sawtooth', [midiToHz(m), midiToHz(m)], t + d, l, 0.09); k.slide('square', [midiToHz(m + 4), midiToHz(m + 4)], t + d, l, 0.045); }); return 1.3; },
  ding(k, t) { k.ping(96, t, 0.7, 0.14); k.ping(103, t + 0.05, 0.6, 0.08); return 0.6; },
  crack(k, t) { [0, 0.07, 0.19].forEach((d, i) => k.noise(t + d, 0.05, 0.45 - i * 0.08, 'highpass', 1800 + i * 700)); return 0.3; },
  shatter(k, t) { k.noise(t, 0.5, 0.3, 'highpass', 3000, 6500); for (let i = 0; i < 16; i++) k.ping(92 + Math.random() * 20, t + Math.random() * 0.9, 0.2, 0.06); return 1.1; },
  // An ambulance that has never once been in a hurry.
  siren(k, t) { const p = [392, 392, 311, 311]; for (let i = 0; i < 3; i++) p.forEach((hz, j) => j % 2 || k.sing(hzToMidi(hz) - i * 0.35, t + i * 1.5 + j * 0.37, 0.68, 0.3, [700, 1100], 0.15)); return 4.4; },
  heaven(k, t) {
    [[60, 64, 67, 72], [65, 69, 72, 77], [67, 72, 76, 79, 84]].forEach((c, i) => c.forEach(m => k.sing(m, t + i * 1.15, i === 2 ? 2.4 : 1.25, 0.15)));
    for (let i = 0; i < 18; i++) k.ping(84 + [0, 4, 7, 12, 16, 19][i % 6], t + 0.6 + i * 0.13, 0.6, 0.035); return 4.6;
  },
  scratch(k, t) { k.noise(t, 0.12, 0.4, 'bandpass', 900, 3600, 5); k.noise(t + 0.13, 0.22, 0.45, 'bandpass', 3200, 500, 5); return 0.4; },
  whistle(k, t) { [[79, 0], [83, 0.18], [81, 0.36], [76, 0.6]].forEach(([m, d]) => k.slide('sine', [midiToHz(m) * 0.97, midiToHz(m)], t + d, 0.17, 0.1)); return 0.8; },
  tink(k, t, i = 0) { k.ping(98 - i * 2, t, 0.14, 0.16 / (i + 1)); return 0.15; },
  creak(k, t) { k.slide('sawtooth', [95, 120, 88, 132, 100], t, 0.9, 0.05); return 0.9; },
  pop(k, t) { k.noise(t, 0.07, 0.7, 'lowpass', 3000, 300); k.slide('sine', [700, 90], t, 0.1, 0.5, 0.002); return 0.12; },
  boing(k, t) { const o = k.slide('triangle', [180, 420, 260, 340, 280], t, 0.55, 0.26, 0.004); o.detune.setValueAtTime(0, t); return 0.55; },
  bonk(k, t, i = 0) { k.slide('triangle', [520 + i * 90, 240 + i * 60], t, 0.12, 0.34, 0.003); return 0.12; },
  splat(k, t) { k.noise(t, 0.2, 0.5, 'lowpass', 1400, 200); k.slide('sine', [240, 60], t, 0.18, 0.5, 0.003); return 0.2; },
  scream(k, t) { k.sing(81, t, 1.3, 0.5, [1000, 1700], 1.1); k.sing(76, t + 0.03, 1.25, 0.24, [900, 1500], 0.9); return 1.3; },
  // The world's smallest violin.
  violin(k, t) { [[76, 0, 0.7], [75, 0.7, 0.35], [76, 1.05, 0.35], [72, 1.4, 0.7], [69, 2.1, 1.3]].forEach(([m, d, l]) => k.sing(m, t + d, l + 0.08, 0.3, [1500, 2600], 0.45)); return 3.4; },
  glub(k, t) { for (let i = 0; i < 5; i++) k.slide('sine', [180 + i * 30, 420 + i * 45], t + i * 0.13, 0.1, 0.2); return 0.7; },
  drumroll(k, t, secs = 1.6) { for (let d = 0; d < secs; d += 0.045) k.noise(t + d, 0.04, 0.08 + 0.16 * (d / secs), 'lowpass', 900, 300); return secs; },
  ahem(k, t) { k.sing(58, t, 0.16, 0.45, [500, 1000], 0); k.sing(55, t + 0.22, 0.26, 0.45, [600, 1100], 0); return 0.5; },
  applause(k, t) { for (let i = 0; i < 90; i++) k.noise(t + Math.random() * 2.4, 0.03, 0.05 + Math.random() * 0.09, 'bandpass', 900 + Math.random() * 1500, 700, 1.5); return 2.4; },
  whoosh(k, t) { k.noise(t, 0.5, 0.25, 'bandpass', 300, 2400, 1.5); return 0.5; },
  snore(k, t) { k.noise(t, 0.7, 0.16, 'bandpass', 180, 420, 4); k.slide('sine', [900, 500], t + 0.8, 0.5, 0.05); return 1.3; },
  hmm(k, t) { k.sing(50, t, 0.5, 0.4, [350, 700], 0.05); k.sing(48.5, t + 0.45, 0.6, 0.4, [350, 700], 0.05); return 1.1; },
  star(k, t, i = 0) { k.ping(76 + i * 3, t, 0.35, 0.2); return 0.3; },
  tick(k, t) { k.ping(88, t, 0.12, 0.14); return 0.12; },
};
