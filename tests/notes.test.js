import test from 'node:test';
import assert from 'node:assert/strict';
import { makeRange, buildRound, Attempt, Scorecard } from '../js/notes.js';
import { SETTINGS as S } from '../js/settings.js';

const DT = 1 / 60;
const sing = (a, midi, secs) => { for (let t = 0; t < secs && !a.result; t += DT) a.update(midi, DT); return a.result; };
const normal = { ...S.normal, midi: 60, diva: null };

test('1000 rounds follow the diva rules', () => {
  for (let i = 0; i < 1000; i++) {
    const low = 36 + (i % 30), range = makeRange(low, low + (i % 24));
    const round = buildRound(range);
    assert.equal(round.length, 10);
    const divas = round.filter(n => n.diva).length;
    assert.ok(divas >= 2 && divas <= 3);
    assert.equal(round[0].diva, null);
    round.forEach((n, k) => {
      if (n.diva) assert.equal(round[k - 1].diva, null);
      assert.ok(n.midi >= S.lowestNote && n.midi <= S.highestNote);
      const inside = n.midi >= range.low && n.midi <= range.high;
      assert.equal(inside, n.diva !== 'high' && n.diva !== 'low');
      if (k && !n.diva) assert.notEqual(n.midi, round[k - 1].midi);
    });
  }
});
test('narrow or swapped warm-ups become a usable range', () => {
  for (const [a, b] of [[60, 60], [62, 58], [36, 37], [84, 83], [48, 67]]) {
    const r = makeRange(a, b);
    assert.ok(r.high - r.low >= S.minRange - 1 && r.low >= S.lowestNote && r.high <= S.highestNote, JSON.stringify(r));
  }
  assert.deepEqual(makeRange(67, 48), { low: 48, high: 67 });
});
test('holding the note wins, near misses count, wrong notes do not', () => {
  assert.equal(sing(new Attempt(normal), 60.6, 2), 'hit');
  assert.equal(sing(new Attempt(normal), 61, 9), 'miss');
  assert.equal(sing(new Attempt(normal), null, 9), 'miss');
});
test('a short wobble is forgiven, a long one drains the ring', () => {
  const a = new Attempt(normal);
  sing(a, 60, 1); sing(a, 63, 0.2);
  assert.ok(a.held > 0.95);
  sing(a, 63, 0.5);
  assert.ok(a.held < 0.5);
});
test('time does not run out during a good hold', () => {
  const a = new Attempt(normal);
  sing(a, 55, 7.5);
  assert.equal(sing(a, 60, 2), 'hit');
});
test('the wrong note is remembered, silence is not a note', () => {
  const a = new Attempt(normal);
  sing(a, 66, 1);
  assert.equal(a.wrongNote, 66);
  assert.equal(new Attempt(normal).wrongNote, null);
});
test('streaks, scores and boops', () => {
  const c = new Scorecard(), diva = { ...S.diva, midi: 80, diva: 'high' };
  assert.deepEqual(['miss', 'miss', 'miss', 'miss'].map(r => c.finish(normal, r)), ['miss1', 'miss2', 'miss3', 'miss1']);
  assert.equal(c.finish(diva, 'miss'), 'divaMiss');
  assert.equal(c.finish(normal, 'miss'), 'miss2');
  assert.equal(c.finish(normal, 'hit'), 'hit');
  assert.equal(c.finish(normal, 'miss'), 'miss1');
  assert.equal(c.finish(diva, 'hit'), 'divaHit');
  assert.equal(c.score, 35);
  assert.deepEqual([1, 2, 3, 4].map(() => c.boop()), [1, 1, 1, 0]);
});
