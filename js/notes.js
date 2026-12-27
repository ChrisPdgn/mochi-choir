import { SETTINGS as S } from './settings.js';
import { median } from './pitch.js';

const between = (rng, lo, hi) => lo + Math.floor(rng() * (hi - lo + 1));
const shuffle = (rng, list) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = between(rng, 0, i); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

/** Turns two warm-up hums into a playable range. */
export function makeRange(a, b) {
  let low = Math.min(a, b), high = Math.max(a, b);
  const short = S.minRange - (high - low);
  if (short > 0) { low -= short / 2; high += short / 2; }
  low = Math.max(S.lowestNote, low); high = Math.min(S.highestNote, high);
  if (high - low < S.minRange) low <= S.lowestNote ? (high = low + S.minRange) : (low = high - S.minRange);
  return { low: Math.round(low), high: Math.round(high) };
}

/** Which of the notes are diva notes: never the first, never two in a row. */
function divaSlots(rng) {
  const want = between(rng, S.divaMin, S.divaMax), slots = [];
  for (const i of shuffle(rng, Array.from({ length: S.notesPerRound - 1 }, (_, k) => k + 1))) {
    if (slots.length < want && !slots.some(s => Math.abs(s - i) < 2)) slots.push(i);
  }
  return slots;
}

function divaNote(rng, kind, { low, high }) {
  if (kind === 'high') {
    const midi = high + between(rng, ...S.divaAbove);
    if (midi <= S.highestNote) return { ...S.diva, midi, diva: 'high' };
  }
  if (kind === 'low') {
    const midi = low - between(rng, ...S.divaBelow);
    if (midi >= S.lowestNote) return { ...S.diva, midi, diva: 'low' };
  }
  const mid = Math.round((low + high) / 2);
  return { ...S.divaLong, midi: mid + between(rng, -2, 2), diva: 'long' };
}

export function buildRound(range, rng = Math.random) {
  const slots = divaSlots(rng), kinds = shuffle(rng, ['high', 'low', 'long']), notes = [];
  for (let i = 0; i < S.notesPerRound; i++) {
    const d = slots.indexOf(i);
    if (d >= 0) { notes.push(divaNote(rng, kinds[d], range)); continue; }
    let midi;
    do midi = between(rng, range.low, range.high); while (midi === notes[i - 1]?.midi);
    notes.push({ ...S.normal, midi, diva: null });
  }
  return notes;
}

/** Follows one attempt at one note. Feed it the sung pitch every frame. */
export class Attempt {
  constructor(note) {
    this.note = note;
    this.time = 0;
    this.held = 0;
    this.slip = 0;
    this.inTune = false;
    this.wrong = [];
    this.result = null;
  }
  update(midi, dt) {
    if (this.result) return this.result;
    const { note } = this;
    this.time += dt;
    this.inTune = midi != null && Math.abs(midi - note.midi) <= note.tolerance;
    if (this.inTune) {
      this.held += dt;
      this.slip = 0;
    } else {
      this.slip += dt;
      if (this.slip > S.wobbleGrace) this.held = Math.max(0, this.held - dt * S.drainSpeed);
      if (midi != null) { this.wrong.push(midi); if (this.wrong.length > 40) this.wrong.shift(); }
    }
    if (this.held >= note.hold) this.result = 'hit';
    // Time never runs out in the middle of a good hold.
    else if (this.time >= note.limit && !(this.held > 0 && this.slip <= S.wobbleGrace)) this.result = 'miss';
    return this.result;
  }
  get progress() { return Math.min(1, this.held / this.note.hold); }
  get timeLeft() { return Math.max(0, 1 - this.time / this.note.limit); }
  /** The wrong note they were really going for, or null if they stayed silent. */
  get wrongNote() { return this.wrong.length >= 4 ? median(this.wrong) : null; }
}

/** Score and miss streak for a round. Returns the name of the reaction to play. */
export class Scorecard {
  constructor() { this.score = 0; this.hits = 0; this.played = 0; this.streak = 0; this.boops = 0; }
  finish(note, result) {
    this.played++;
    this.boops = 0;
    if (result === 'hit') {
      this.hits++;
      this.score += note.points;
      if (note.diva) return 'divaHit';
      this.streak = 0;
      return 'hit';
    }
    if (note.diva) return 'divaMiss';
    this.streak = (this.streak % 3) + 1;
    return `miss${this.streak}`;
  }
  boop() {
    if (this.boops >= S.boopsPerNote) return 0;
    this.boops++;
    this.score += S.boopPoints;
    return S.boopPoints;
  }
}
