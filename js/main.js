import { SETTINGS as S } from './settings.js';
import { median } from './pitch.js';
import { Audio } from './audio.js';
import { makeRange, buildRound, Attempt, Scorecard } from './notes.js';
import { loadSprites, sprite, Actor, puppet } from './sprites.js';
import { react } from './reactions.js';
import { review } from './critic.js';
import { lineup } from './characters.js';

const $ = id => document.getElementById(id);
const FAKE = new URLSearchParams(location.search).has('fake');
const QUIT = Symbol('quit');
const pick = list => list[Math.floor(Math.random() * list.length)];
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(`mochi.${k}`)); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(`mochi.${k}`, JSON.stringify(v)); } catch { /* private browsing */ } },
};

const NAMES = ['cat', 'dog', 'hamster', 'duckling'];
const ASKS = {
  cat: ['This one. Don’t make me repeat it.', 'Sing this. I’ll be judging.', 'Mrow. Like that.'],
  dog: ['Ooh! Ooh! This one!', 'Can you do THIS? I bet you can!', 'My favorite note! They’re all my favorite!'],
  hamster: ['Um, this one? If that’s okay?', 'Just a little one, please.', 'I can’t sleep without this one.'],
  duckling: ['Quack. I mean, this.', 'This note, please and thank quack.', 'Mama used to sing this one.'],
};

const game = {
  stage: $('stage'), world: $('world'), audio: new Audio({ fake: FAKE }),
  actors: {}, scene: null, crown: null, quit: false,
  range: store.get('range'), attempt: null, height: 0,

  async wait(ms) { await new Promise(r => setTimeout(r, ms)); this.check(); },
  check() { if (this.quit) throw QUIT; },
  async react(name, info) { await this.settle(); await react(this, name, info); this.check(); },
  /** Drifts the mochi down to its mark, clear of the captions at the top. */
  settle: () => loop((() => { let t = 0; return dt => { game.height += (0.04 - game.height) * Math.min(1, dt * 13); place($('floater'), game.height); spotMochi(); return (t += dt) > 0.35 ? true : undefined; }; })()),
  /** Points the spotlight at a spot on the stage. */
  spot(x, y, ms = 0) {
    const s = $('spot'), to = `translate(${x - game.stage.clientWidth / 2}px, ${y - game.stage.clientHeight / 2}px)`;
    s.style.transition = `opacity .6s, transform ${ms}ms cubic-bezier(.45,0,.3,1)`;
    s.style.transform = to;
  },
};

function show(screen) {
  document.body.dataset.screen = screen;
  for (const el of document.querySelectorAll('.panel')) el.hidden = el.id !== screen;
  const playing = screen === 'play' || screen === 'warmup';
  $('world').toggleAttribute('inert', !playing);
}

// ---------- the field: the mochi floats at the height of your voice ----------

/** 0 at the bottom of the field, 1 at the top. */
const heightOf = midi => {
  const lo = game.range.low - 4, hi = game.range.high + 5;
  return Math.min(1, Math.max(0, (midi - lo) / (hi - lo)));
};
function place(el, h) {
  // Both the mochi and the cloud are placed by their middles, so they line up.
  const pad = $('floater').offsetHeight / 2, mid = pad + h * ($('field').clientHeight - pad * 2);
  el.style.transform = `translate(-50%, ${el.offsetHeight / 2 - mid}px)`;
}
function floatMochi(target, dt) {
  const rate = target == null ? 1.6 : 11;
  game.height += ((target ?? 0) - game.height) * Math.min(1, dt * rate);
  place($('floater'), game.height);
  if (dt && now() - lastLook > 120) {
    lastLook = now();
    for (const n of NAMES) game.actors[n]?.look(n === 'cat' || n === 'hamster' ? 0.7 : -0.7, -0.35 - game.height * 1.3, 260);
    if (game.stage.classList.contains('diva')) spotMochi();
  }
}
/** Keeps the spotlight on the mochi while it floats. */
function spotMochi() {
  const s = game.stage.getBoundingClientRect(), r = $('floater').getBoundingClientRect();
  game.spot(r.left - s.left + r.width / 2, r.top - s.top + r.height / 2, 200);
}
let lastLook = 0;
const now = () => performance.now();
function setRing(p) { $('ring').style.strokeDashoffset = 100 - p * 100; $('cloud').classList.toggle('started', p > 0.01); }

/** Calls step(dt) every frame until it returns something, or the player quits. */
function loop(step) {
  return new Promise((done, stop) => {
    let last = performance.now();
    const frame = now => {
      if (game.quit) return stop(QUIT);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      let out;
      try { out = step(dt, now); } catch (e) { return stop(e); }
      if (out !== undefined) return done(out);
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  });
}

// ---------- warm-up ----------

async function hum(title, hint, minimum) {
  $('warmTitle').textContent = title;
  $('warmHint').textContent = hint;
  const { mochi } = game.actors;
  mochi.mood = 'sing';
  $('warmBar').style.width = '0%';
  await game.wait(500);
  let held = [], time = 0, gap = 0;
  const midi = await loop(dt => {
    const m = game.audio.read();
    floatMochi(m == null ? null : (m - S.lowestNote) / (S.highestNote - S.lowestNote), dt);
    if (m == null || (minimum != null && m < minimum)) {
      gap += dt;
      if (gap > 0.4) { held = []; time = 0; }
      if (m != null) $('warmHint').textContent = 'Higher than your low one!';
    } else {
      gap = 0;
      if (held.length && Math.abs(m - median(held)) > 1.2) { held = []; time = 0; }
      held.push(m); time += dt;
    }
    mochi.mood = m == null ? 'awake' : 'sing';
    $('warmBar').style.width = `${Math.min(100, (time / S.warmupHold) * 100)}%`;
    return time >= S.warmupHold ? median(held) : undefined;
  });
  mochi.mood = 'bliss';
  game.audio.play('ding');
  $('warmHint').textContent = 'Lovely!';
  await game.wait(900);
  return midi;
}

async function warmUp() {
  show('warmup');
  game.actors.mochi.mood = 'awake';
  const low = await hum('Hum your lowest comfy note', 'Low and lazy, like a sleepy bear. Hold it steady.');
  const high = await hum('Now your highest comfy note', 'Like a kettle with good news. Hold it steady.', low + 1);
  game.range = makeRange(low, high);
  store.set('range', game.range);
}

// ---------- the ten notes ----------

function drawProgress(results) {
  $('dots').innerHTML = Array.from({ length: S.notesPerRound }, (_, i) =>
    `<i class="${results[i] ?? (i === results.length ? 'now' : '')}"></i>`).join('');
  $('dots').setAttribute('aria-label', `Note ${Math.min(results.length + 1, S.notesPerRound)} of ${S.notesPerRound}, ${results.filter(r => r.startsWith('hit')).length} correct so far`);
}
const drawScore = n => { $('score').textContent = n; };

function ask(who, text) {
  const b = $('bubble'), { el, body } = game.actors[who];
  b.className = who === 'cat' || who === 'hamster' ? 'left' : 'right';
  b.textContent = text;
  b.hidden = false;
  b.animate([{ transform: 'translateY(14px) scale(.6)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.3,1.5,.5,1)' });
  // A little hop, so it's clear who is talking.
  body.animate([{ transform: 'none', easing: 'ease-in-out' }, { transform: 'scale(1.08,.88)', offset: 0.2, easing: 'ease-out' }, { transform: 'translateY(-13%) scale(.96,1.07)', offset: 0.5, easing: 'ease-in' }, { transform: 'scale(1.07,.92)', offset: 0.8, easing: 'ease-out' }, { transform: 'none' }], 620);
}

async function playNote(note, card) {
  const { actors, audio } = game, who = note.diva ? 'mochi' : pick(NAMES);
  Object.values(actors).forEach(a => { a.mood = 'awake'; a.look(0, 0); });
  $('cloud').hidden = true;
  setRing(0);
  $('time').style.width = '100%';
  if (note.diva) {
    await game.react('divaIntro', { note });
    // A skipped entrance still gets a tiara.
    if (!game.crown?.isConnected) actors.mochi.body.append((game.crown = sprite('tiara', 'crown')));
    game.stage.classList.add('diva');
  } else {
    ask(who, pick(ASKS[who]));
    await game.wait(700);
  }

  const cloud = $('cloud');
  cloud.hidden = false;
  cloud.classList.remove('lit');
  place(cloud, heightOf(note.midi));

  const preview = async () => {
    const singer = actors[who];
    singer.mood = 'sing';
    $('hint').textContent = 'Listen…';
    const secs = audio.play('note', { midi: note.midi, long: note.diva === 'long' });
    await game.wait(secs * 1000 + 180);
    singer.mood = note.diva ? 'smug' : 'awake';
  };
  await preview();
  $('bubble').hidden = true;

  const attempt = (game.attempt = new Attempt(note));
  let again = false, hintAt = 0;
  $('again').disabled = false;
  $('again').onclick = () => { again = true; };
  while (!attempt.result) {
    if (again) { again = false; await preview(); }
    await loop((dt, time) => {
      if (again) return true;
      const midi = audio.read(time);
      if (!audio.deaf) attempt.update(midi, dt);
      floatMochi(midi == null ? null : heightOf(midi), dt);
      setRing(attempt.progress);
      cloud.classList.toggle('lit', attempt.inTune);
      actors.mochi.mood = midi != null ? 'sing' : note.diva ? 'smug' : 'awake';
      $('time').style.width = `${attempt.timeLeft * 100}%`;
      if (time > hintAt) {
        hintAt = time + 160;
        const off = midi == null ? null : note.midi - midi;
        $('hint').textContent = off == null ? (attempt.held > 0 ? 'Keep going!' : 'Sing “laaaa”!')
          : attempt.inTune ? (note.diva === 'long' ? 'Hold it… hold it…' : 'Yes! Hold it!')
          : `${Math.abs(off) > 4 ? 'Much' : 'A bit'} ${off > 0 ? 'higher ↑' : 'lower ↓'}`;
      }
      return attempt.result ? true : undefined;
    });
  }
  $('again').disabled = true;
  game.attempt = null;
  $('hint').textContent = '';
  cloud.hidden = true;
  const reaction = card.finish(note, attempt.result);
  drawScore(card.score);
  if (attempt.wrongNote != null || attempt.held > 0) game.heard = true;
  await game.react(reaction, { wrong: attempt.wrongNote, note });
  game.crown?.remove(); game.crown = null;
  game.stage.classList.remove('diva');
  return attempt.result;
}

async function playRound() {
  show('play');
  const card = (game.card = new Scorecard()), results = [];
  game.heard = false;
  drawScore(0); drawProgress(results);
  $('hint').textContent = '';
  game.height = 0;
  floatMochi(null, 0);
  await game.wait(500);
  for (const note of game.round = buildRound(game.range)) {
    const r = await playNote(note, card);
    results.push(note.diva ? `${r} star` : r);
    drawProgress(results);
    await game.wait(250);
  }
  return card;
}

async function showReview(card) {
  const best = Math.max(card.score, store.get('best') ?? 0), isBest = card.score > (store.get('best') ?? 0);
  store.set('best', best);
  const { stars, line } = review(card, game.heard);
  $('verdict').textContent = '';
  $('stars').replaceChildren();
  $('finalScore').textContent = card.score;
  $('finalHits').textContent = `${card.hits} of ${card.played} notes`;
  $('best').textContent = isBest ? 'New best!' : `Best: ${best}`;
  $('encore').disabled = true;
  show('review');
  game.audio.play('hmm');
  await game.wait(1300);
  for (let i = 0; i < 5; i++) {
    const s = document.createElement('i');
    s.className = i < stars ? 'full' : '';
    $('stars').append(s);
    if (i < stars) game.audio.play('star', i);
    await game.wait(230);
  }
  $('stars').setAttribute('aria-label', `${stars} out of 5 stars`);
  $('verdict').textContent = `“${line}”`;
  $('encore').disabled = false;
  $('encore').focus({ preventScroll: true });
}

// ---------- buttons ----------

const MIC_HELP = {
  NotAllowedError: 'The microphone is blocked for this page, so the choir can’t hear you.',
  NotFoundError: 'This device doesn’t seem to have a microphone.',
  NotReadableError: 'Another app is using the microphone. Close it and try again.',
  NotSupportedError: 'This page needs a secure (https) address to use the microphone.',
};

async function begin({ redo = false } = {}) {
  if (game.busy) return;
  game.busy = true;
  game.quit = false;
  try {
    try { await game.audio.start(); } catch (e) {
      console.warn('Microphone:', e.name);
      $('micWhy').textContent = MIC_HELP[e.name] ?? 'The microphone didn’t start.';
      show('nomic');
      return;
    }
    if (redo || !game.range) await warmUp();
    await showReview(await playRound());
  } catch (e) {
    if (e !== QUIT) throw e;
    home();
  } finally { game.busy = false; }
}

function home() {
  game.audio.stopMic();
  game.attempt = null;
  game.crown?.remove(); game.crown = null;
  game.stage.classList.remove('diva', 'spotlit', 'heaven');
  $('bubble').hidden = true; $('cloud').hidden = true; $('again').disabled = true;
  $('redo').hidden = !game.range;
  show('title');
}

function boop(actor, e) {
  if (game.scene) return;
  actor.body.animate([{ transform: 'none' }, { transform: 'scale(1.18,.72)' }, { transform: 'scale(.9,1.14)' }, { transform: 'none' }], { duration: 360, easing: 'ease-out' });
  // Giggling mid-song would drown out the singer.
  game.audio.play(game.attempt && !game.audio.deaf ? 'blink' : Math.random() < 0.5 ? 'giggle' : 'boop');
  if (!game.card || document.body.dataset.screen !== 'play') return;
  const got = game.card.boop();
  drawScore(game.card.score);
  const s = game.stage.getBoundingClientRect(), r = actor.el.getBoundingClientRect(), tag = document.createElement('b');
  tag.className = 'boop';
  tag.textContent = got ? '+1' : pick(['hey!', 'tickles!', 'boop.', 'hehe']);
  tag.style.left = `${(e.clientX || r.left + r.width / 2) - s.left}px`;
  tag.style.top = `${(e.clientY || r.top + r.height / 3) - s.top}px`;
  game.stage.append(tag);
  tag.animate([{ transform: 'translate(-50%,-50%) scale(.4)', opacity: 1 }, { transform: 'translate(-50%,-190%) scale(1)', opacity: 1, offset: 0.6 }, { transform: 'translate(-50%,-240%)', opacity: 0 }], 800).finished.finally(() => tag.remove());
}

function setMuted(on) {
  game.audio.setMuted(on);
  store.set('muted', on);
  $('mute').setAttribute('aria-pressed', on);
  $('mute').setAttribute('aria-label', on ? 'Turn sound on' : 'Turn sound off');
}

async function init() {
  show('title');
  $('lineup').innerHTML = lineup();
  await loadSprites(p => { $('start').textContent = `Waking the choir… ${Math.round(p * 100)}%`; });

  for (const n of ['mochi', ...NAMES]) {
    const a = (game.actors[n] = new Actor(n));
    a.mood = 'awake';
    (n === 'mochi' ? $('floater') : $('choir')).append(a.el);
    a.el.addEventListener('click', e => boop(a, e));
  }
  $('hills').append(sprite('hills'));
  $('cloudArt').append(sprite('cloud'), sprite('cloudGlow', 'glow'));
  $('criticArt').append(sprite('critic'));
  $('sadMochi').append(puppet('mochi', 'cry'));

  $('start').onclick = () => begin();
  $('redo').onclick = () => begin({ redo: true });
  $('encore').onclick = () => begin();
  $('reviewHome').onclick = home;
  $('retryMic').onclick = () => begin();
  $('micHome').onclick = home;
  $('leave').onclick = () => { game.quit = true; if (game.scene) { game.scene.began = 0; game.scene.skip(); } };
  $('mute').onclick = () => setMuted(!game.audio.muted);
  setMuted(!!store.get('muted'));
  game.stage.addEventListener('pointerdown', e => { if (!e.target.closest('.hud')) game.scene?.skip(); });

  $('redo').hidden = !game.range;
  $('start').textContent = 'Start singing';
  $('start').disabled = false;
  if (FAKE) (await import('./fake.js')).default(game, { react: n => react(game, n, { wrong: 58, note: { diva: 'high' } }), show, floatMochi });
}
init();
