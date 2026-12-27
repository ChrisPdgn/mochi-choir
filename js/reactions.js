// The drama. Each reaction is a timed scene. A Scene tracks everything it
// starts, so it can be skipped at any point, and at the end everyone glides
// back to their places instead of snapping.
import { sprite, puppet } from './sprites.js';

const SKIP = Symbol('skip');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const pick = list => list[Math.floor(Math.random() * list.length)];
const rnd = (a, b) => a + Math.random() * (b - a);
const sleep = ms => new Promise(r => setTimeout(r, ms));

export class Scene {
  constructor(game) {
    this.game = game;
    this.stage = game.stage;
    this.world = game.world;
    this.actors = game.actors;
    this.anims = [];
    this.props = []; // things handed to an actor, removed when the scene ends
    this.layer = document.createElement('div');
    this.layer.className = 'scene';
    this.stage.append(this.layer);
    this.began = performance.now();
  }
  get W() { return this.stage.clientWidth; }
  get H() { return this.stage.clientHeight; }
  get choir() { return ['cat', 'dog', 'hamster', 'duckling'].map(n => this.actors[n]); }
  get everyone() { return [this.actors.mochi, ...this.choir]; }
  sound(name, arg) { if (!this.over) this.game.audio.play(name, arg); }
  moods(m, who = this.everyone) { who.forEach(a => { a.mood = m; }); }

  wait(ms) {
    return new Promise((ok, no) => {
      if (this.over) return no(SKIP);
      this.cancelWait = () => no(SKIP);
      setTimeout(ok, ms);
    });
  }
  /** Something that happens alongside the main action. */
  later(ms, fn) { setTimeout(() => this.over || fn(), ms); }
  skip() {
    if (performance.now() - this.began < 1000) return;
    this.over = true;
    this.cancelWait?.();
  }

  /** Every step eases in and out, so nothing changes direction with a jerk. */
  move(el, frames, ms, { easing, step = 'cubic-bezier(.45,.05,.55,.95)', ...opts } = {}) {
    const a = el.animate(frames.map(f => ({ easing: step, ...f })), { duration: ms, fill: 'both', easing: easing ?? 'linear', ...opts });
    a.finished.catch(() => {});
    this.anims.push(a);
    return a;
  }
  /** One soft bounce with squash and stretch. */
  bounce(actor, height = 14, ms = 560) {
    return this.move(actor.body, [{ transform: 'none' }, { transform: 'scale(1.1,.86)', offset: 0.2 }, { transform: `translateY(-${height}%) scale(.95,1.08)`, offset: 0.5 }, { transform: 'scale(1.09,.9)', offset: 0.78 }, { transform: 'none' }], ms, { fill: 'none' });
  }
  /** Follows a smooth curve through points: [x, y, scale, degrees]. */
  fly(el, points, ms, opts) {
    const frames = [], n = 14, at = i => points[Math.min(points.length - 1, Math.max(0, i))];
    for (let i = 0; i < points.length - 1; i++) for (let k = 0; k < n + (i === points.length - 2); k++) {
      const t = k / n, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
      const v = b.map((_, j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3));
      frames.push({ transform: `translate(${v[0]}px,${v[1]}px) rotate(${v[3]}deg) scale(${v[2]})` });
    }
    return this.move(el, frames, ms, { step: 'linear', ...opts });
  }
  add(key, css = {}, cls = '') {
    const el = sprite(key, cls);
    Object.assign(el.style, css);
    this.layer.append(el);
    return el;
  }
  hold(actor, el, before) { actor.body[before ? 'prepend' : 'append'](el); this.props.push(el); return el; }

  /** Big announcements sit at the top; low ones replace each other in the strip. */
  say(text, cls = '') {
    const low = cls.includes('low');
    this.hush(low);
    const el = document.createElement('p');
    el.className = `shout ${cls}`;
    el.textContent = text;
    this.layer.append(el);
    this[low ? 'lowText' : 'topText'] = el;
    this.move(el, [{ transform: 'scale(.3) rotate(-6deg)', opacity: 0 }, { transform: 'scale(1.1) rotate(1.5deg)', opacity: 1, offset: 0.6 }, { transform: 'rotate(-1.5deg)', opacity: 1 }], 380);
    return el;
  }
  hush(low = true) {
    const old = this[low ? 'lowText' : 'topText'];
    if (!old) return;
    this[low ? 'lowText' : 'topText'] = null;
    this.move(old, [{ opacity: 1 }, { opacity: 0, transform: 'translateY(-14px) scale(.9)' }], 180).finished.then(() => old.remove(), () => {});
  }
  shake(ms = 450, px = 7) {
    if (calm.matches) return;
    const n = Math.round(ms / 45);
    this.move(this.stage.querySelector('#choir'), Array.from({ length: n + 1 }, (_, i) => {
      const fade = 1 - i / n;
      return { transform: `translate(${Math.sin(i * 2.4) * px * fade}px,${Math.cos(i * 3.1) * px * 0.6 * fade}px)` };
    }), ms, { fill: 'none' });
  }
  /** Slowly leans the whole view towards a point. */
  zoom(k, x, y, ms) {
    if (calm.matches) return;
    this.world.style.transformOrigin = `${x}px ${y}px`;
    this.move(this.world, [{ transform: 'none' }, { transform: `scale(${k})` }], ms);
  }
  box(actor) {
    const s = this.stage.getBoundingClientRect(), r = actor.el.getBoundingClientRect();
    return { x: r.left - s.left, y: r.top - s.top, w: r.width, h: r.height, cx: r.left - s.left + r.width / 2, cy: r.top - s.top + r.height / 2 };
  }

  /** Everyone drifts home from wherever the scene left them. */
  async finish() {
    this.over = true;
    const moved = [this.world, this.stage.querySelector('#choir'), ...this.everyone.flatMap(a => [a.el, a.body])]
      .map(el => { const c = getComputedStyle(el); return [el, c.transform, c.opacity]; });
    const layer = this.layer.animate([{ opacity: getComputedStyle(this.layer).opacity }, { opacity: 0 }], { duration: 320, fill: 'forwards' });
    this.props.forEach(p => p.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' }));
    const inLayer = new Set(this.anims.filter(a => this.layer.contains(a.effect.target) || this.props.includes(a.effect.target)));
    this.anims.forEach(a => inLayer.has(a) || a.cancel());
    this.everyone.forEach(a => { a.mood = 'awake'; a.look(0, 0); });
    this.stage.classList.remove('spotlit', 'heaven');
    for (const [el, transform, opacity] of moved) {
      if (transform === 'none' && opacity === '1') continue;
      el.animate([{ transform, opacity }, { transform: 'none', opacity: 1 }], { duration: 520, easing: 'cubic-bezier(.3,1.25,.45,1)' });
    }
    await layer.finished.catch(() => {});
    this.anims.forEach(a => a.cancel());
    this.layer.remove();
    this.props.forEach(p => p.remove());
    this.everyone.forEach(a => { a.el.style.zIndex = ''; });
    await sleep(240);
  }
}

/** Plays a reaction to the end, or until the player taps past it. */
export async function react(game, name, info = {}) {
  const s = new Scene(game);
  game.scene = s;
  try { await SCENES[name](s, info); } catch (e) { if (e !== SKIP) throw e; }
  await s.finish();
  game.scene = null;
}

let lastHit = '';

const SCENES = {
  // ---------- a good note: three ways to be delighted ----------
  async hit(s) {
    const kind = pick(['soup', 'nap', 'swoon'].filter(k => k !== lastHit));
    lastHit = kind;
    await HITS[kind](s);
  },

  // ---------- first miss: they stop what they were doing, and look at you ----------
  async miss1(s) {
    const { hamster, cat } = s.actors, b = s.box(hamster);
    s.moods('awake');
    s.sound('scratch');
    s.everyone.forEach((a, i) => a.look(i % 2 ? 1 : -1, -0.7, 200));
    s.zoom(1.14, s.W / 2, s.H * 0.97, 6200);
    s.stage.classList.add('spotlit');
    s.game.spot(s.W / 2, s.H * 0.78, 0);
    await s.wait(650);
    for (const [i, a] of [s.actors.dog, s.actors.duckling, hamster, cat, s.actors.mochi].entries()) {
      if (i === 0 || i === 3) s.sound('creak');
      a.look(0, 0.25, 620);
      s.move(a.body, [{ transform: 'none' }, { transform: `rotate(${i % 2 ? 3 : -3}deg) scale(1.02,.97)`, offset: 0.45 }, { transform: 'scale(1.07)' }], 760);
      s.later(260, () => { a.mood = 'stare'; });
      await s.wait(300);
    }
    // The snack is no longer important.
    const berry = s.add('strawberry', { width: `${b.w * 0.19}px`, left: `${b.cx - b.w * 0.095}px`, top: `${b.y + b.h * 0.66}px` });
    const drop = s.H - (b.y + b.h * 0.86);
    s.move(berry, [{ transform: 'none', easing: 'ease-in' }, { transform: `translate(6px,${drop}px) rotate(80deg)`, offset: 0.3, easing: 'ease-out' }, { transform: `translate(16px,${drop - 34}px) rotate(150deg)`, offset: 0.48, easing: 'ease-in' }, { transform: `translate(26px,${drop}px) rotate(230deg)`, offset: 0.64, easing: 'ease-out' }, { transform: `translate(32px,${drop - 10}px) rotate(270deg)`, offset: 0.73, easing: 'ease-in' }, { transform: `translate(38px,${drop}px) rotate(310deg)`, offset: 0.8 }, { transform: `translate(66px,${drop}px) rotate(420deg)` }], 1300);
    [390, 830, 1040].forEach((t, i) => s.later(t, () => s.sound('tink', i)));
    await s.wait(1300);
    s.sound('cricket');
    const weed = s.add('weed', { width: '15%', left: '-18%', bottom: '39%' });
    s.move(weed, Array.from({ length: 9 }, (_, i) => ({ transform: `translate(${(s.W * 1.35 * i) / 8}px,${i % 2 ? -26 : 0}px) rotate(${i * 110}deg)` })), 2300, { step: 'ease-in-out' });
    await s.wait(1500);
    s.sound('blink'); s.moods('sleepy');
    await s.wait(170);
    s.moods('stare');
    await s.wait(620);
    cat.mood = 'sleepy'; s.sound('blink'); // always one beat behind
    await s.wait(170);
    cat.mood = 'stare';
    await s.wait(750);
  },

  // ---------- second miss: the balloon ----------
  async miss2(s, { wrong }) {
    const { mochi, cat, dog, hamster, duckling } = s.actors, m = s.box(mochi);
    const stripTop = s.H * 0.62 - 62, size = Math.min(s.W * 0.86, stripTop - 100);
    const big = size / m.h, cx = s.W / 2 - m.cx, cy = 88 + size / 2 - m.cy;
    s.choir.forEach(a => { a.mood = 'stare'; a.look(0, -1, 700); });
    mochi.el.style.zIndex = 5;
    mochi.mood = 'balloon';
    s.sound('inflate');
    s.move(mochi.el, [{ transform: 'scale(.9)' }, { transform: `translate(${cx * 0.2}px,${cy * 0.2}px) scale(${big * 0.45}) rotate(-5deg)`, offset: 0.28 }, { transform: `translate(${cx * 0.3}px,${cy * 0.25}px) scale(${big * 0.4}) rotate(3deg)`, offset: 0.42 }, { transform: `translate(${cx * 0.7}px,${cy * 0.7}px) scale(${big * 0.76}) rotate(5deg)`, offset: 0.68 }, { transform: `translate(${cx * 0.7}px,${cy * 0.72}px) scale(${big * 0.71}) rotate(-3deg)`, offset: 0.78 }, { transform: `translate(${cx}px,${cy}px) scale(${big})` }], 1700);
    await s.wait(1850);
    s.move(mochi.body, [{ transform: 'rotate(-1.6deg) scale(1.01,.99)' }, { transform: 'rotate(1.6deg) scale(.99,1.01)' }], 110, { iterations: 30, direction: 'alternate' });
    if (wrong == null) {
      await s.wait(900);
      s.sound('cough');
      s.say('ahem.', 'low');
      await s.wait(1300);
    } else {
      s.say(pick(['“eeeeEEEEeeh”', '“aaaAAAaaah”', '“lalalaLAAAH”']), 'low');
      s.sound('squeak', wrong);
      await s.wait(1300);
      s.say('That was you.', 'low');
      await s.wait(1150);
    }

    // The cat has been waiting for an excuse.
    s.hush();
    const c = s.box(cat), pinW = s.W * 0.24;
    cat.mood = 'smug';
    cat.look(0.5, -0.4, 400);
    const pin = s.add('pin', { width: `${pinW}px`, left: `${c.cx + c.w * 0.06}px`, top: `${c.y - pinW * 0.2}px`, zIndex: 6 });
    s.sound('ding');
    s.move(pin, [{ transform: 'translateY(60px) rotate(150deg) scale(.4)', opacity: 0 }, { transform: 'rotate(172deg) scale(1.05)', opacity: 1, offset: 0.7 }, { transform: 'rotate(170deg)', opacity: 1 }], 480);
    [dog, hamster, duckling].forEach(a => a.look(-0.8, -0.1, 300));
    s.say('Oops.', 'low');
    await s.wait(1050);
    s.move(pin, [{ transform: 'rotate(170deg)' }, { transform: 'translateY(16px) rotate(172deg)', offset: 0.5 }, { transform: `translateY(${-(c.y - pinW * 0.2 - (stripTop - 40))}px) rotate(170deg)` }], 420);
    await s.wait(400);
    s.sound('pop'); s.sound('deflate'); s.hush();
    s.later(120, () => s.move(pin, [{ opacity: 1 }, { opacity: 0 }], 200));

    // Round the room, off everybody's head.
    const over = a => { const q = s.box(a); return [q.cx - m.cx, q.y + q.h * 0.2 - m.cy]; };
    const path = [[cx, cy, big, 0], [cx + s.W * 0.33, cy - s.H * 0.1, big * 0.8, 28], [cx - s.W * 0.36, cy - s.H * 0.06, big * 0.68, -34],
      [...over(cat), 1.15, 26], [...over(dog), 1.02, -30], [cx + s.W * 0.3, cy, 0.95, 32], [...over(duckling), 0.88, -26], [...over(hamster), 0.8, 30], [cx - s.W * 0.3, cy - s.H * 0.08, 0.72, -24], [0, 0, 0.85, 0]];
    const ms = calm.matches ? 60 : 2900;
    if (calm.matches) path.splice(1, path.length - 2);
    s.fly(mochi.el, path, ms);
    s.choir.forEach(a => { a.mood = 'stare'; });
    [[cat, 3, 1], [dog, 4, -1], [duckling, 6, 1], [hamster, 7, -1]].forEach(([a, i, d], n) => s.later((ms * i) / 9, () => {
      s.sound('bonk', n);
      a.mood = 'faint';
      s.move(a.body, [{ transform: 'none' }, { transform: 'scale(1.2,.62)', offset: 0.14 }, { transform: `translateY(-12%) rotate(${d * 24}deg) scale(.94,1.1)`, offset: 0.34 }, { transform: `rotate(${d * -18}deg) scale(1.06,.92)`, offset: 0.56 }, { transform: `rotate(${d * 11}deg)`, offset: 0.76 }, { transform: `rotate(${d * -5}deg)`, offset: 0.9 }, { transform: 'none' }], 1500);
    }));
    await s.wait(ms);
    mochi.mood = 'melt';
    s.sound('splat');
    s.move(mochi.body, [{ transform: 'scale(1.3,.5)' }, { transform: 'scale(.95,1.08)', offset: 0.5 }, { transform: 'none' }], 520);
    s.say(pick(['Again! Again!', 'I saw the moon.', 'Worth it.']), 'low');
    await s.wait(1300);
  },

  // ---------- third miss: the end of the world ----------
  async miss3(s) {
    const { mochi, cat, duckling, hamster, dog } = s.actors, H = s.H, W = s.W, m = s.box(mochi);
    s.moods('stare');
    mochi.mood = 'cry';
    mochi.el.style.zIndex = 5;
    s.sound('scream');
    s.shake(1100, 10);
    s.say('NOOOOOO!', 'huge');
    s.move(mochi.el, [{ transform: 'none' }, { transform: `translate(${W / 2 - m.cx}px,${H * 0.38 - m.cy}px) scale(2.1)` }], 420, { step: 'cubic-bezier(.3,1.4,.5,1)' });
    s.move(mochi.body, [{ transform: 'rotate(-3deg)' }, { transform: 'rotate(3deg)' }], 90, { iterations: 14, direction: 'alternate' });
    await s.wait(1350);
    s.hush(false);
    s.move(mochi.el, [{ transform: `translate(${W / 2 - m.cx}px,${H * 0.38 - m.cy}px) scale(2.1)` }, { transform: 'none' }], 500);

    // Duckling faints. Nobody was watching. Duckling faints again.
    duckling.el.style.zIndex = 3;
    const swoon = ms => s.move(duckling.body, [{ transform: 'none' }, { transform: 'rotate(-10deg) translateY(-4%)', offset: 0.35 }, { transform: 'rotate(12deg) translateY(-7%)', offset: 0.65 }, { transform: 'rotate(62deg) translateY(4%)' }], ms);
    const flop = () => { duckling.mood = 'fallen'; s.sound('thud'); s.move(duckling.body, [{ transform: 'rotate(20deg) scale(1.1,.84)' }, { transform: 'scale(.97,1.05)', offset: 0.5 }, { transform: 'none' }], 380); };
    s.sound('swoon');
    swoon(1150);
    s.later(1100, flop);
    s.later(2200, () => {
      duckling.mood = 'awake';
      s.bounce(duckling, 6, 400);
      duckling.look(-1, 0, 260);
      s.later(420, () => duckling.look(1, 0, 260));
      s.later(850, () => { duckling.look(0, 0); s.sound('swoon'); swoon(700); s.later(660, () => { flop(); s.shake(260, 8); }); });
    });

    // Cat has somewhere better to be.
    await s.wait(500);
    cat.mood = 'smug';
    cat.el.style.zIndex = 4;
    const bag = s.hold(cat, sprite('suitcase', 'bag'));
    s.sound('clasp');
    s.move(bag, [{ transform: 'translateY(-260%) rotate(-30deg)', opacity: 0 }, { transform: 'translateY(0) rotate(6deg)', opacity: 1, offset: 0.65 }, { transform: 'translateY(-8%) rotate(-3deg)', opacity: 1, offset: 0.82 }, { transform: 'none', opacity: 1 }], 620);
    s.say('I have a train.', 'low');
    await s.wait(1250);
    const out = -(s.box(cat).x + s.box(cat).w * 1.4), hops = 5;
    s.move(cat.el, Array.from({ length: hops * 2 + 1 }, (_, i) => ({ transform: `translate(${(out * i) / (hops * 2)}px,${i % 2 ? -30 : 0}px) rotate(${i % 2 ? -6 : 2}deg)`, easing: i % 2 ? 'ease-in' : 'ease-out' })), 2100);
    for (let i = 0; i < 5; i++) s.later(i * 420, () => s.sound('hop'));

    // Hamster was only just holding it together.
    s.later(300, () => {
      s.hush();
      hamster.mood = 'cry';
      s.sound('sob');
      s.move(hamster.body, [{ transform: 'translateX(-1.5%) scale(1.02,.98)' }, { transform: 'translateX(1.5%) scale(.98,1.03)' }], 110, { iterations: 90, direction: 'alternate' });
    });
    await s.wait(1700);

    // The flood.
    s.sound('flood');
    const rise = [{ transform: 'translateY(102%)' }, { transform: 'translateY(0)' }], swell = el => s.move(el, [{ translate: '-3%' }, { translate: '3%' }], 1500, { iterations: 8, direction: 'alternate' });
    const back = s.add('seaBack', {}, 'sea back'), front = s.add('seaFront', {}, 'sea front');
    s.move(back, rise, 2000); s.move(front, rise, 2100);
    swell(back); swell(front).currentTime = 700;
    dog.look(0, 1);
    s.move(dog.el, [{ opacity: 1 }, { opacity: 0 }], 160, { delay: 900 });
    s.move(mochi.el, [{ transform: 'none' }, { transform: `translateY(${-H * 0.09}px) rotate(-7deg)` }], 1300, { delay: 500 });
    s.later(1800, () => s.move(mochi.el, [{ transform: `translateY(${-H * 0.09}px) rotate(-7deg)` }, { transform: `translateY(${-H * 0.07}px) rotate(7deg)` }], 900, { iterations: 12, direction: 'alternate' }));
    const float = (el, from, to, ms, delay = 0) => {
      const n = 8;
      s.move(el, Array.from({ length: n + 1 }, (_, i) => ({ transform: `translate(${from + ((to - from) * i) / n}px,${i % 2 ? -9 : 7}px) rotate(${i % 2 ? 6 : -6}deg)` })), ms, { delay });
      return el;
    };
    const raft = (who, mood, cls) => { const r = document.createElement('div'); r.className = `raft ${cls}`; r.style.aspectRatio = '260 / 234'; r.append(puppet(who, mood)); s.layer.append(r); return r; };
    float(raft('dog', 'bliss', ''), W * 1.05, -W * 0.6, 4600, 900);
    await s.wait(2300);
    s.sound('yip');
    s.say(pick(['YOU’RE DOING GREAT!', 'BEST ONE YET!', 'I LOVE THIS SONG!']));
    await s.wait(1500);
    s.sound('violin');
    await s.wait(700);
    s.hush(false);
    const boat = raft('cat', 'smug', 'cat-boat');
    boat.append(sprite('suitcase'));
    float(boat, -W * 0.55, W * 1.1, 4600);
    await s.wait(1500);
    s.say('I missed my train.');
    await s.wait(2300);
    s.sound('glub');
    await s.wait(500);
  },

  // ---------- a diva enters ----------
  async divaIntro(s, { note }) {
    const { mochi, dog, hamster } = s.actors, aim = (a, ms) => { const b = s.box(a); s.game.spot(b.cx, b.cy, ms); };
    aim(dog, 0);
    s.stage.classList.add('spotlit');
    s.sound('drumroll', 2.3);
    s.moods('awake');
    s.later(250, () => { dog.mood = 'bliss'; s.bounce(dog, 16, 520); });
    await s.wait(850);
    aim(hamster, 520);
    s.later(420, () => { hamster.mood = 'stare'; s.move(hamster.body, [{ transform: 'none' }, { transform: 'scale(1.08,.82)', offset: 0.2 }, { transform: 'scale(1.08,.82)', offset: 0.75 }, { transform: 'none' }], 1100); });
    await s.wait(1000);
    s.sound('ahem');
    aim(mochi, 480);
    mochi.mood = 'smug';
    s.choir.forEach(a => { a.mood = 'stare'; a.look(0, -1, 400); });
    await s.wait(520);

    const crown = sprite('tiara', 'crown');
    s.game.crown = crown;
    mochi.body.append(crown);
    s.sound('fanfare');
    s.move(crown, [{ transform: 'translateY(-420%) rotate(-40deg)', easing: 'ease-in' }, { transform: 'translateY(4%) rotate(5deg)', offset: 0.5, easing: 'ease-out' }, { transform: 'translateY(-34%) rotate(-7deg)', offset: 0.68, easing: 'ease-in' }, { transform: 'translateY(2%) rotate(3deg)', offset: 0.86 }, { transform: 'none' }], 900, { fill: 'backwards' });
    s.later(450, () => { s.sound('ding'); s.move(mochi.body, [{ transform: 'none' }, { transform: 'scale(1.12,.84)', offset: 0.3 }, { transform: 'scale(.96,1.08)', offset: 0.65 }, { transform: 'none' }], 480, { fill: 'none' }); });
    await s.wait(700);
    s.say('DIVA NOTE', 'huge');
    s.move(mochi.el, [{ transform: 'none' }, { transform: 'scale(1.18) rotate(-4deg)', offset: 0.5 }, { transform: 'scale(1.12) rotate(3deg)' }], 1700);
    await s.wait(550);
    s.say(pick({
      high: ['Higher. Higher than your rent.', 'The one only dogs can hear, darling.', 'Shatter a glass for me.', 'I want the moon to flinch.'],
      low: ['Lower. Like a sad tuba.', 'From the basement, darling.', 'Give me whale.', 'Lower. Find some gravel.'],
      long: ['Hold it until I am bored.', 'Six seconds. No breathing.', 'Longer than my mother’s goodbyes.', 'Hold it. I’ll be in the bath.'],
    }[note.diva]), 'low');
    await s.wait(1900);
  },

  async divaMiss(s) {
    const { mochi } = s.actors, b = s.box(mochi);
    s.stage.classList.add('spotlit');
    s.game.spot(b.cx, b.cy, 300);
    s.moods('stare');
    s.choir.forEach(a => a.look(0, -1));
    s.sound('gasp');
    s.zoom(1.45, b.cx, b.cy, 1900);
    await s.wait(1000);

    // The tiara goes first.
    s.game.crown?.remove(); s.game.crown = null;
    const halves = ['tiaraLeft', 'tiaraRight'].map(k => s.hold(mochi, sprite(k, 'crown')));
    s.sound('crack');
    halves.forEach((h, i) => { const d = i ? 1 : -1; s.move(h, [{ transform: 'none' }, { transform: `translateX(${d * 5}%) rotate(${d * 9}deg)`, offset: 0.25 }, { transform: `translateX(${d * 6}%) rotate(${d * 10}deg)`, offset: 0.55, easing: 'ease-in' }, { transform: `translate(${d * 130}%,520%) rotate(${d * 200}deg)`, opacity: 1 }], 1700); });
    mochi.mood = 'cry';
    await s.wait(1000);

    // Then the screen.
    s.stage.classList.remove('spotlit');
    s.sound('shatter'); s.shake(700, 12);
    if (!calm.matches) s.move(s.world, [{ transform: 'scale(1.45)' }, { transform: 'none' }], 800); // back out, to see who is crying
    s.layer.append(shards(s));
    s.say('MY CAREER!', 'huge');
    s.moods('cry', s.choir);
    s.choir.forEach((a, i) => s.move(a.body, [{ transform: 'rotate(-3deg)' }, { transform: 'rotate(3deg) scale(1.02,.97)' }], 210, { iterations: 14, direction: 'alternate', delay: i * 60 }));
    await s.wait(1300);
    mochi.mood = 'faint';
    s.sound('swoon');
    s.move(mochi.el, [{ transform: 'none' }, { transform: 'translateY(-10px) rotate(-14deg)', offset: 0.35 }, { transform: `translate(${s.W / 2 - b.cx}px,6px) rotate(-96deg)` }], 1300);
    await s.wait(1300);
    s.sound('thud'); s.hush(false);

    // Then, eventually, help.
    s.sound('siren');
    s.say('HELP IS COMING!');
    const van = s.add('ambulance', { width: '46%', left: '100%', bottom: `${s.H - (b.y + b.h) - 4}px` });
    s.move(van, [{ transform: 'none' }, { transform: `translateX(${-s.W * 0.2}px)` }], 2700);
    s.move(van, [{ rotate: '-1.5deg' }, { rotate: '1.5deg' }], 420, { iterations: 30, direction: 'alternate' });
    await s.wait(2100);
    s.moods('awake', s.choir);
    const card = document.createElement('div');
    card.className = 'card';
    card.textContent = 'Three hours later';
    s.layer.append(card);
    s.sound('whoosh');
    s.move(card, [{ transform: 'translateX(-101%)' }, { transform: 'none' }], 420);
    await s.wait(500);
    s.hush(false);
    s.moods('sleepy', s.choir);
    s.move(van, [{ transform: `translateX(${-s.W * 0.34}px)` }, { transform: `translateX(${-s.W * 0.42}px)` }], 1500, { delay: 900 });
    s.sound('snore');
    await s.wait(1300);
    s.sound('whoosh');
    s.move(card, [{ transform: 'none' }, { transform: 'translateX(101%)' }], 420);
    await s.wait(1500);
    const plaster = s.add('plaster', { width: `${b.w * 0.42}px`, left: `${s.W / 2 - b.w * 0.21}px`, top: `${b.y + b.h * 0.18}px`, zIndex: 6 });
    s.move(plaster, [{ transform: 'translateY(-90px) rotate(-30deg) scale(1.6)', opacity: 0 }, { transform: 'scale(.86)', opacity: 1, offset: 0.7 }, { transform: 'none', opacity: 1 }], 420);
    s.sound('boop');
    await s.wait(500);
    s.say('All better.', 'low');
    s.sound('ding');
    mochi.mood = 'smug';
    await s.wait(1200);
  },

  async divaHit(s) {
    const { mochi } = s.actors, { W, H } = s, b = s.box(mochi);
    s.sound('heaven');
    s.stage.classList.add('heaven');
    const rays = document.createElement('div');
    rays.className = 'rays';
    s.stage.querySelector('#hills').after(rays); // behind the cast, so nobody washes out
    s.props.push(rays);
    s.move(rays, [{ opacity: 0 }, { opacity: 1 }], 900);
    s.moods('bliss');
    s.say('OH MY GOODNESS', 'huge');

    // The choir is called home.
    s.choir.forEach((a, i) => {
      for (const side of ['left', 'right']) {
        const w = s.hold(a, sprite('wing', `wing ${side}`), true), flip = side === 'right' ? 'scaleX(-1) ' : '', d = side === 'right' ? 1 : -1;
        s.move(w, [{ transform: `${flip}scale(0)` }, { transform: `${flip}scale(1.15)`, offset: 0.7 }, { transform: `${flip}scale(1)` }], 460, { delay: 250 + i * 110 });
        s.move(w, [{ rotate: `${-14 * d}deg` }, { rotate: `${22 * d}deg` }], 260, { iterations: 26, direction: 'alternate' });
      }
      const k = i % 2 ? 1 : -1;
      s.move(a.el, [{ transform: 'none' }, { transform: `translate(${8 * k}px,-22px) rotate(${4 * k}deg)`, offset: 0.2 }, { transform: `translate(${-14 * k}px,${-H * 0.42}px) rotate(${-6 * k}deg)`, offset: 0.58 }, { transform: `translate(${6 * k}px,${-H * 1.2}px) rotate(${4 * k}deg)` }], 4800, { delay: 550 + i * 240, step: 'ease-in-out' });
      const q = s.box(a);
      for (let t = 0; t < 5; t++) {
        const drop = s.add('drop', { width: '13px', left: `${q.cx + rnd(-26, 20)}px`, top: `${q.cy}px` }), up = -H * 0.07 * t;
        s.move(drop, [{ transform: `translateY(${up}px) scale(0)`, opacity: 1 }, { transform: `translateY(${up}px) scale(1)`, opacity: 1, offset: 0.2, easing: 'ease-in' }, { transform: `translateY(${H * 0.3}px)`, opacity: 0 }], 950, { delay: 900 + t * 420 + i * 60 });
      }
    });

    // Mochi takes a bow, and then takes rather a lot of roses.
    const dx = W / 2 - b.cx, dy = H * 0.86 - b.cy, down = `translate(${dx}px,${dy}px) scale(1.25)`;
    s.move(mochi.el, [{ transform: 'none' }, { transform: 'translateY(-16px)', offset: 0.2 }, { transform: down }], 1500);
    await s.wait(1650);
    s.move(mochi.body, [{ transform: 'none' }, { transform: 'scale(1.12,.74) rotate(4deg)', offset: 0.5 }, { transform: 'none' }], 900);
    s.sound('applause');
    s.hush(false);
    const size = W * 0.19, roses = [];
    for (let i = 0; i < 44; i++) {
      const row = Math.floor(i / 8), spread = 0.4 - row * 0.05, x = W / 2 + rnd(-spread, spread) * W, y = H * 0.95 - row * size * 0.5 + rnd(-8, 8);
      const rose = s.add('rose', { width: `${size}px`, left: `${x - size / 2}px`, top: `${y - size / 2}px` }), tilt = rnd(-35, 35);
      s.move(rose, [{ transform: `translateY(${-H * 1.05}px) rotate(${tilt + rnd(-200, 200)}deg)`, easing: 'cubic-bezier(.5,0,.9,.6)' }, { transform: `translateY(4px) rotate(${tilt}deg) scale(1.08,.9)`, offset: 0.85 }, { transform: `rotate(${tilt}deg)` }], 900, { delay: i * 42 });
      roses.push([rose, tilt, (x - W / 2) / W]);
    }

    // Even the critic. EVEN the critic.
    const pc = W * 0.44, critic = s.add('critic', { width: `${pc}px`, left: '3%', bottom: '30%' }), tr = { up: 'none', down: `translate(-120%,20%) rotate(-30deg)` };
    s.move(critic, [{ transform: tr.down }, { transform: 'translate(4%,0) rotate(5deg)', offset: 0.75 }, { transform: tr.up }], 620, { delay: 700 });
    await s.wait(2000);
    critic.src = sprite('criticShock').src;
    s.sound('boing');
    const lens = s.add('monocle', { width: `${pc * 0.24}px`, left: `calc(3% + ${pc * 0.55}px)`, bottom: `calc(30% + ${pc * 0.28}px)` });
    s.fly(lens, [[0, 0, 1, 0], [W * 0.16, -H * 0.16, 1.5, 200], [W * 0.38, -H * 0.1, 1.3, 420], [W * 0.62, H * 0.2, 1, 700]], 1100);
    s.move(critic, [{ transform: 'none' }, { transform: 'translateY(-9%) scale(.95,1.1)', offset: 0.4 }, { transform: 'none' }], 420);
    s.say('“I felt something.”');
    await s.wait(1700);

    s.sound('pop'); s.sound('happy');
    mochi.el.style.zIndex = 9;
    roses.forEach(([r, tilt, side]) => s.move(r, [{ transform: `rotate(${tilt}deg)`, easing: 'cubic-bezier(.1,.7,.4,1)' }, { transform: `translate(${side * W * 1.6 + rnd(-40, 40)}px,${-rnd(0.2, 0.75) * H}px) rotate(${tilt + rnd(-260, 260)}deg)`, offset: 0.5, easing: 'ease-in' }, { transform: `translate(${side * W * 2.2}px,${H * 0.3}px) rotate(${tilt + rnd(-400, 400)}deg)` }], 1700));
    s.move(mochi.el, [{ transform: down }, { transform: `translate(${dx}px,${H * 0.45 - b.cy}px) scale(1.9) rotate(-6deg)`, offset: 0.45 }, { transform: `translate(${dx}px,${H * 0.5 - b.cy}px) scale(1.75)` }], 900);
    s.say('THANK YOU, THANK YOU');
    await s.wait(1900);
  },
};

const HITS = {
  async soup(s) {
    s.sound('happy');
    s.everyone.forEach((a, i) => {
      s.move(a.body, [{ transform: 'none' }, { transform: 'scale(.92,1.14)', offset: 0.35 }, { transform: 'scale(1.2,.5)' }], 520, { delay: i * 90 });
      s.later(480 + i * 90, () => { a.mood = 'melt'; s.move(a.body, [{ transform: 'scale(1.12,.72)' }, { transform: 'scale(.96,1.07)', offset: 0.35 }, { transform: 'scale(1.04,.95)', offset: 0.65 }, { transform: 'none' }], 900); });
    });
    s.sound('melt');
    hearts(s, 18);
    await s.wait(900);
    s.say(pick(['Mmmmmph.', 'So warm…', 'I am soup now.', 'Oh, that’s butter.']));
    await s.wait(2100);
  },
  // Asleep before the note is over, until the bubble has other ideas.
  async nap(s) {
    s.sound('melt');
    for (const a of s.everyone) {
      a.mood = 'sleepy';
      s.move(a.body, [{ transform: 'none' }, { transform: `rotate(${rnd(-7, 7)}deg) scale(1.05,.93)` }], 700);
      await s.wait(110);
    }
    s.sound('snore');
    s.say('zzzzz…');
    const b = s.box(s.actors.hamster), size = s.W * 0.52;
    const big = s.add('bubble', { width: `${size}px`, left: `${b.cx + b.w * 0.05}px`, top: `${b.y + b.h * 0.55 - size}px`, transformOrigin: '0% 100%' });
    s.move(big, [{ transform: 'scale(.1)' }, { transform: 'scale(.5)', offset: 0.3 }, { transform: 'scale(.4)', offset: 0.42 }, { transform: 'scale(.86)', offset: 0.72 }, { transform: 'scale(.76)', offset: 0.84 }, { transform: 'scale(1)' }], 2300);
    await s.wait(2320);
    big.remove();
    s.sound('pop'); s.hush(false);
    s.moods('stare');
    s.everyone.forEach((a, i) => s.move(a.body, [{ transform: 'scale(1.1,.85)' }, { transform: `translateY(-34%) rotate(${i % 2 ? 6 : -6}deg) scale(.94,1.1)`, offset: 0.4 }, { transform: 'scale(1.1,.85)', offset: 0.75 }, { transform: 'none' }], 720));
    for (let i = 0; i < 10; i++) {
      const d = s.add('drop', { width: '16px', left: `${b.cx + size * 0.45}px`, top: `${b.y - size * 0.1}px` });
      s.move(d, [{ transform: 'scale(.4)' }, { transform: `translate(${Math.cos(i) * 110}px,${Math.sin(i) * 90 - 30}px)`, offset: 0.5 }, { transform: `translate(${Math.cos(i) * 140}px,260px)`, opacity: 0 }], 900);
    }
    await s.wait(500);
    s.say(pick(['WHO SAID THAT', 'I WASN’T ASLEEP']));
    await s.wait(1200);
  },
  async swoon(s) {
    s.sound('happy');
    s.moods('bliss');
    hearts(s, 22);
    s.everyone.forEach((a, i) => s.move(a.body, [{ transform: 'none' }, { transform: 'scale(1.1,.84)', offset: 0.12 }, { transform: `translateY(-26%) rotate(${i % 2 ? 9 : -9}deg)`, offset: 0.4 }, { transform: `translateY(-20%) rotate(${i % 2 ? -9 : 9}deg)`, offset: 0.62 }, { transform: 'scale(1.08,.9)', offset: 0.9 }, { transform: 'none' }], 2200, { delay: i * 90 }));
    await s.wait(500);
    s.say(pick(['Marry me.', 'My knees!', 'I don’t even have knees!', 'Tell my mother I’m happy.']));
    await s.wait(2000);
  },
};

function hearts(s, n) {
  for (let i = 0; i < n; i++) {
    const h = s.add('heart', { width: `${rnd(18, 44)}px`, left: `${rnd(4, 90)}%`, bottom: `${rnd(4, 32)}%` }), x = rnd(-26, 26);
    s.move(h, [{ transform: 'scale(0)', opacity: 1 }, { transform: `translate(${x}px,-70px) scale(1.1)`, opacity: 1, offset: 0.3 }, { transform: `translate(${-x}px,-190px) rotate(${x}deg)`, opacity: 1, offset: 0.65 }, { transform: `translate(${x}px,${-rnd(280, 420)}px) rotate(${-x}deg)`, opacity: 0 }], rnd(1700, 2500), { delay: rnd(100, 900) });
  }
}

/** Crack lines, then big triangles of "glass" that drop away. */
function shards(s) {
  const NS = 'http://www.w3.org/2000/svg', { W, H } = s, root = document.createElementNS(NS, 'svg');
  root.setAttribute('class', 'shards');
  root.setAttribute('viewBox', `0 0 ${W} ${H}`);
  const cx = W * 0.5, cy = H * 0.42, rays = 11, ring = [0.16, 0.42, 1.3];
  const pts = ring.map((k, j) => Array.from({ length: rays }, (_, i) => {
    const a = ((i + rnd(-0.25, 0.25) + j * 0.4) / rays) * Math.PI * 2, d = k * Math.max(W, H) * rnd(0.85, 1.1);
    return [cx + Math.cos(a) * d, cy + Math.sin(a) * d];
  }));
  const poly = (list, i) => {
    const p = document.createElementNS(NS, 'polygon');
    p.setAttribute('points', list.map(q => q.map(n => n.toFixed(0)).join()).join(' '));
    p.style.transformBox = 'fill-box'; p.style.transformOrigin = 'center';
    root.append(p);
    s.move(p, [{ transform: 'none', opacity: 0 }, { transform: 'none', opacity: 1, offset: 0.06 }, { transform: 'none', opacity: 1, offset: 0.38, easing: 'ease-in' }, { transform: `translateY(${H * rnd(0.7, 1.2)}px) rotate(${rnd(-60, 60)}deg)`, opacity: 0 }], rnd(1700, 2400), { delay: i * 14 });
  };
  for (let i = 0; i < rays; i++) {
    const n = (i + 1) % rays;
    poly([[cx, cy], pts[0][i], pts[0][n]], i);
    for (let j = 0; j < 2; j++) poly([pts[j][i], pts[j][n], pts[j + 1][n], pts[j + 1][i]], i + j * 4);
  }
  return root;
}
