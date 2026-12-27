// The drama. Each reaction is a little timed scene on a Scene object, which
// tracks every animation so a scene can be skipped and always tidies up.
import { sprite } from './sprites.js';

const SKIP = Symbol('skip');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const pick = list => list[Math.floor(Math.random() * list.length)];
const rnd = (a, b) => a + Math.random() * (b - a);

export class Scene {
  constructor(game) {
    this.game = game;
    this.stage = game.stage;
    this.actors = game.actors;
    this.sound = (n, a) => game.audio.play(n, a);
    this.anims = [];
    this.props = []; // things handed to an actor, removed when the scene ends
    this.layer = document.createElement('div');
    this.layer.className = 'scene';
    this.stage.append(this.layer);
    this.began = performance.now();
  }
  get W() { return this.stage.clientWidth; }
  get H() { return this.stage.clientHeight; }
  get choir() { return ['hamster', 'duckling', 'cat', 'dog'].map(n => this.actors[n]); }
  get everyone() { return [this.actors.mochi, ...this.choir]; }

  wait(ms) {
    return new Promise((ok, no) => {
      if (this.over) return no(SKIP);
      this.cancelWait = () => no(SKIP);
      setTimeout(ok, ms);
    });
  }
  skip() {
    if (performance.now() - this.began < 1000) return;
    this.over = true;
    this.cancelWait?.();
  }
  move(el, frames, ms, opts = {}) {
    const a = el.animate(frames, { duration: ms, fill: 'both', easing: 'ease-in-out', ...opts });
    a.finished.catch(() => {});
    this.anims.push(a);
    return a;
  }
  add(key, css = {}, cls = '') {
    const el = sprite(key, cls);
    Object.assign(el.style, css);
    this.layer.append(el);
    return el;
  }
  say(text, css, cls = '') {
    const el = document.createElement('p');
    el.className = `shout ${cls}`;
    el.textContent = text;
    Object.assign(el.style, css);
    this.layer.append(el);
    this.move(el, [{ transform: 'scale(0) rotate(-8deg)' }, { transform: 'scale(1.12) rotate(2deg)', offset: 0.7 }, { transform: 'scale(1) rotate(-2deg)' }], 320);
    return el;
  }
  shake(ms = 450, px = 7) {
    if (calm.matches) return;
    const n = Math.round(ms / 50);
    this.move(this.game.world, Array.from({ length: n + 1 }, (_, i) => ({ transform: i === n ? 'none' : `translate(${rnd(-px, px)}px,${rnd(-px, px) / 2}px)` })), ms);
  }
  /** Where an actor is, relative to the stage. */
  box(actor) {
    const s = this.stage.getBoundingClientRect(), r = actor.el.getBoundingClientRect();
    return { x: r.left - s.left, y: r.top - s.top, w: r.width, h: r.height, cx: r.left - s.left + r.width / 2, cy: r.top - s.top + r.height / 2 };
  }
  finish() {
    this.over = true;
    this.anims.forEach(a => a.cancel());
    this.layer.remove();
    this.props.forEach(p => p.remove());
    this.stage.classList.remove('spotlit', 'heaven');
    this.everyone.forEach(a => {
      a.el.style.zIndex = '';
      a.mood = 'awake';
      if (!calm.matches) a.body.animate([{ transform: 'scale(1.12,.8)' }, { transform: 'scale(.94,1.08)' }, { transform: 'none' }], { duration: 320, easing: 'ease-out' });
    });
  }
}

/** Plays a reaction to the end, or until the player taps past it. */
export async function react(game, name, info = {}) {
  const s = new Scene(game);
  game.scene = s;
  try { await SCENES[name](s, info); } catch (e) { if (e !== SKIP) throw e; }
  game.scene = null;
  s.finish();
}

const SCENES = {
  async hit(s) {
    s.sound('happy');
    s.everyone.forEach((a, i) => {
      s.move(a.body, [{ transform: 'none' }, { transform: 'scale(.9,1.14)', offset: 0.3 }, { transform: 'scale(1.16,.6)' }], 380, { delay: i * 70 });
      setTimeout(() => { if (s.over) return; a.mood = 'melt'; s.move(a.body, [{ transform: 'scale(1.1,.7)' }, { transform: 'scale(.97,1.06)', offset: 0.4 }, { transform: 'scale(1.03,.96)', offset: 0.7 }, { transform: 'none' }], 700); }, 380 + i * 70);
    });
    s.sound('melt');
    for (let i = 0; i < 16; i++) {
      const size = rnd(16, 38), h = s.add('heart', { width: `${size}px`, left: `${rnd(6, 90)}%`, bottom: `${rnd(6, 34)}%` });
      s.move(h, [{ transform: 'scale(0)', opacity: 1 }, { transform: `translate(${rnd(-14, 14)}px,-60px) scale(1)`, opacity: 1, offset: 0.3 }, { transform: `translate(${rnd(-30, 30)}px,${-rnd(180, 360)}px) scale(.9) rotate(${rnd(-25, 25)}deg)`, opacity: 0 }], rnd(1300, 2000), { delay: rnd(250, 900), easing: 'ease-out' });
    }
    await s.wait(500);
    s.say(pick(['Mmmmmph.', 'So warm…', 'I am soup now.', 'Dreamy.', 'Five more minutes…', 'Oh, that’s butter.']), { top: '18%' });
    await s.wait(2100);
  },

  // Everyone slowly turns to look at you. That is all. That is the joke.
  async miss1(s) {
    s.move(s.game.world, [{ transform: 'none' }, { transform: 'scale(1.1)' }], 3800, { easing: 'linear', transformOrigin: '50% 80%' });
    s.everyone.forEach(a => { a.mood = 'awake'; });
    for (const a of s.everyone.reverse()) {
      s.move(a.body, [{ transform: 'scaleX(1)' }, { transform: 'scaleX(.08)' }], 240, { easing: 'ease-in' });
      await s.wait(240);
      a.mood = 'stare';
      s.move(a.body, [{ transform: 'scaleX(.08)' }, { transform: 'scaleX(1)' }], 240, { easing: 'ease-out' });
      await s.wait(60);
    }
    s.sound('cricket');
    await s.wait(1300);
    s.everyone.forEach(a => { a.mood = 'sleepy'; });
    s.sound('blink');
    await s.wait(140);
    s.everyone.forEach(a => { a.mood = 'stare'; });
    await s.wait(1000);
  },

  async miss2(s, { wrong }) {
    const m = s.actors.mochi, b = s.box(m), cx = s.W / 2 - b.cx, cy = s.H * 0.36 - b.cy;
    s.choir.forEach(a => { a.mood = 'stare'; });
    m.el.style.zIndex = 5;
    const big = wrong == null ? 1.5 : Math.min(2.6, (s.W * 0.92) / b.w);
    const at = (x, y, k, r = 0) => `translate(${x}px,${y}px) scale(${k}) rotate(${r}deg)`;
    m.mood = 'balloon';
    s.sound('inflate');
    s.move(m.el, [{ transform: at(0, 0, 0.8) }, { transform: at(cx * 0.4, cy * 0.4, big * 0.6, -4), offset: 0.35 }, { transform: at(cx * 0.8, cy * 0.8, big * 0.75, 4), offset: 0.6 }, { transform: at(cx, cy, big) }], 1150);
    ['cat', 'dog', 'hamster', 'duckling'].forEach((n, i) => s.move(s.actors[n].body, [{ transform: 'none' }, { transform: `translateX(${i % 2 ? 14 : -14}px) scale(1.06,.9)` }], 1100));
    await s.wait(1250);
    s.move(m.body, [{ transform: 'rotate(-1.5deg)' }, { transform: 'rotate(1.5deg)' }], 70, { iterations: 18, direction: 'alternate' });
    if (wrong == null) {
      await s.wait(700);
      s.sound('cough');
      s.say('ahem.', { top: '64%' }, 'small');
      await s.wait(1300);
    } else {
      await s.wait(250);
      s.say(pick(['“eeeeeeeeh”', '“aaaAAAaah”', '“lalalaaaah”']), { top: '10%' });
      s.sound('squeak', wrong);
      await s.wait(700);
      s.say('That was you.', { top: '50%' }, 'small');
      await s.wait(900);
    }
    // Let go of the balloon.
    s.sound('deflate');
    const X = s.W * 0.36, Y = s.H * 0.24;
    s.move(m.el, [
      { transform: at(cx, cy, big) }, { transform: at(cx + X, cy - Y, big * 0.7, 160) }, { transform: at(cx - X, cy - Y * 0.4, big * 0.6, 330) },
      { transform: at(cx + X * 0.8, cy + Y, big * 0.5, 560) }, { transform: at(cx - X * 0.7, cy + Y * 1.3, 0.6, 760) }, { transform: at(cx + X * 0.3, cy - Y * 0.9, 0.5, 980) }, { transform: at(0, 0, 0.8, 1080) },
    ], calm.matches ? 10 : 1700, { easing: 'linear' });
    s.choir.forEach((a, i) => s.move(a.body, [{ transform: 'none' }, { transform: 'scale(1.1,.62)' }, { transform: 'none' }], 480, { delay: 260 + i * 260 }));
    await s.wait(1750);
    m.mood = 'faint';
    s.sound('thud');
    await s.wait(750);
  },

  async miss3(s) {
    const { mochi, cat, duckling, hamster, dog } = s.actors, H = s.H;
    s.everyone.forEach(a => { a.mood = 'stare'; });
    s.sound('gasp'); s.sound('crack');
    s.shake(600, 9);
    const no = s.say('NOT AGAIN', { top: '12%' }, 'huge');
    await s.wait(850);

    // Duckling, in slow motion.
    duckling.el.style.zIndex = 3;
    s.sound('swoon');
    s.move(duckling.body, [{ transform: 'rotate(0)' }, { transform: 'rotate(-9deg) translateY(-6px)', offset: 0.3 }, { transform: 'rotate(10deg) translateY(-14px)', offset: 0.6 }, { transform: 'rotate(76deg) translateY(6px)' }], 1700, { easing: 'cubic-bezier(.5,0,.7,1)' });
    mochi.mood = 'cry';
    await s.wait(700);

    // Cat, who has somewhere better to be.
    cat.mood = 'smug';
    cat.el.style.zIndex = 4;
    const bag = s.add('suitcase', {}, 'bag');
    cat.body.append(bag);
    s.props.push(bag);
    s.sound('clasp');
    s.move(bag, [{ transform: 'translateY(-120px) rotate(-20deg)' }, { transform: 'translateY(0) rotate(5deg)', offset: 0.7 }, { transform: 'none' }], 420);
    const bye = s.say('I have a train.', { bottom: '41%', left: '4%', right: 'auto' }, 'small');
    await s.wait(1000);
    duckling.mood = 'fallen';
    s.move(duckling.body, [{ transform: 'translateY(-10px)' }, { transform: 'scale(1.12,.8)', offset: 0.5 }, { transform: 'none' }], 260);
    s.sound('thud'); s.shake(180, 5);
    const hops = 6, out = -(s.box(cat).x + s.box(cat).w + 40);
    s.move(cat.el, Array.from({ length: hops * 2 + 1 }, (_, i) => ({ transform: `translate(${(out * i) / (hops * 2)}px,${i % 2 ? -26 : 0}px) rotate(${i % 2 ? -5 : 3}deg)` })), 2300, { easing: 'linear' });
    for (let i = 0; i < 4; i++) setTimeout(() => s.over || s.sound('hop'), i * 380);

    // Hamster, structurally unsound.
    hamster.mood = 'cry';
    s.sound('sob');
    s.move(hamster.body, [{ transform: 'translateX(-3px) scale(1.02,.98)' }, { transform: 'translateX(3px) scale(.98,1.03)' }], 90, { iterations: 60, direction: 'alternate' });
    await s.wait(900);
    bye.remove(); no.remove();

    // The flood, and a dog who is having a wonderful time.
    s.sound('flood');
    const rise = [{ transform: 'translateY(100%)' }, { transform: 'translateY(0)' }];
    const back = s.add('seaBack', {}, 'sea back');
    s.move(back, rise, 2100);
    s.move(dog.el, [{ opacity: 1 }, { opacity: 0 }], 120, { delay: 500 });
    const raft = s.add('dog/bliss', { width: '58%', left: '21%' }, 'raft');
    const front = s.add('seaFront', {}, 'sea front');
    s.move(front, rise, 2100, { delay: 120 });
    s.move(raft, [{ transform: `translate(${s.W * 0.75}px,${H * 0.42}px) rotate(8deg)` }, { transform: `translate(${s.W * 0.42}px,0) rotate(-7deg)`, offset: 0.36 }, { transform: 'translate(0,6px) rotate(6deg)', offset: 0.6 }, { transform: `translate(${-s.W * 0.2}px,10px) rotate(-6deg)`, offset: 0.8 }, { transform: `translate(${-s.W * 0.78}px,0) rotate(6deg)` }], 5200, { easing: 'linear' });
    s.move(mochi.el, [{ transform: 'none' }, { transform: 'translateY(-12px) rotate(8deg)' }], 700, { iterations: 8, direction: 'alternate' });
    await s.wait(1900);
    s.sound('yip');
    s.say(pick(['YOU’RE DOING GREAT!', 'BEST ONE YET!', 'I LOVE THIS SONG!']), { top: '22%' });
    await s.wait(2300);
  },

  async divaIntro(s, { note }) {
    const { mochi } = s.actors;
    s.stage.classList.add('spotlit');
    s.sound('fanfare');
    s.choir.forEach(a => { a.mood = 'stare'; });
    mochi.mood = 'smug';
    const { w, h } = s.box(mochi), crown = sprite('tiara', 'crown');
    mochi.body.append(crown);
    s.game.crown = crown;
    s.move(crown, [{ transform: `translateY(${-h * 3}px) rotate(-200deg)` }, { transform: 'translateY(0) rotate(8deg)', offset: 0.6 }, { transform: `translateY(${-w * 0.09}px) rotate(-6deg)`, offset: 0.8 }, { transform: 'none' }], 950, { easing: 'ease-in' });
    await s.wait(620);
    s.sound('ding');
    s.say('DIVA NOTE', { top: '11%' }, 'huge');
    await s.wait(500);
    s.say(pick({
      high: ['Higher. Higher than your rent.', 'The one only dogs can hear, darling.', 'Shatter a glass for me.'],
      low: ['Lower. Like a sad tuba.', 'From the basement, darling.', 'Give me whale.'],
      long: ['Hold it until I am bored.', 'Six seconds. No breathing.', 'Longer than a goodbye at my mother’s.'],
    }[note.diva]), { top: '24%' }, 'small');
    await s.wait(1900);
  },

  async divaMiss(s) {
    const { mochi } = s.actors, b = s.box(mochi);
    s.stage.classList.add('spotlit');
    s.everyone.forEach(a => { a.mood = 'stare'; });
    s.sound('gasp');
    await s.wait(700);

    // The tiara goes first.
    s.game.crown?.remove(); s.game.crown = null;
    const w = b.w * 0.42, css = { width: `${w}px`, left: `${b.cx - w * 0.47}px`, top: `${b.y - w * 0.22}px` };
    const l = s.add('tiaraLeft', css), r = s.add('tiaraRight', css);
    s.sound('crack');
    s.move(l, [{ transform: 'none' }, { transform: 'translateX(-4px) rotate(-7deg)', offset: 0.3 }, { transform: 'translateX(-5px) rotate(-8deg)', offset: 0.55 }, { transform: `translate(-70px,${s.H * 0.6}px) rotate(-150deg)` }], 1500, { easing: 'ease-in' });
    s.move(r, [{ transform: 'none' }, { transform: 'translateX(4px) rotate(7deg)', offset: 0.3 }, { transform: 'translateX(5px) rotate(8deg)', offset: 0.55 }, { transform: `translate(70px,${s.H * 0.6}px) rotate(170deg)` }], 1500, { easing: 'ease-in' });
    mochi.mood = 'cry';
    await s.wait(850);

    // Then the screen.
    s.sound('shatter'); s.shake(500, 10);
    s.layer.append(shards(s));
    await s.wait(1300);
    s.stage.classList.remove('spotlit');
    mochi.mood = 'faint';
    s.move(mochi.el, [{ transform: 'none' }, { transform: `translate(${s.W / 2 - b.cx}px,${s.H * 0.5 - b.cy}px) rotate(172deg)` }], 500, { easing: 'ease-in' });
    s.choir.forEach(a => { a.mood = 'cry'; });
    await s.wait(500);
    s.sound('thud');

    // Then, eventually, help.
    s.sound('siren');
    const van = s.add('ambulance', { width: '52%', top: '30%', left: '100%' });
    s.move(van, [{ transform: 'translateX(0)' }, { transform: `translateX(${-s.W * 0.5}px)` }], 5200, { easing: 'linear' });
    s.move(van, [{ rotate: '-1.5deg', translate: '0 0' }, { rotate: '1.5deg', translate: '0 -4px' }], 420, { iterations: 14, direction: 'alternate' });
    s.say('HELP IS COMING', { top: '9%' });
    await s.wait(2100);
    s.choir.forEach(a => { a.mood = 'stare'; });
    s.say('…it’s coming.', { top: '19%' }, 'small');
    await s.wait(2000);
    s.choir.forEach(a => { a.mood = 'sleepy'; });
    await s.wait(1100);
  },

  async divaHit(s) {
    const { mochi } = s.actors, b = s.box(mochi), floor = s.H * 0.8;
    s.sound('heaven');
    s.stage.classList.add('heaven');
    const rays = document.createElement('div');
    rays.className = 'rays';
    s.layer.append(rays);
    s.move(rays, [{ opacity: 0 }, { opacity: 1 }], 900);
    s.everyone.forEach(a => { a.mood = 'bliss'; });
    s.say('OH MY GOODNESS', { top: '10%' }, 'huge');

    // The choir is called home.
    s.choir.forEach((a, i) => {
      const flap = side => {
        const w = sprite('wing', `wing ${side}`), flip = side === 'right' ? 'scaleX(-1) ' : '';
        a.body.prepend(w);
        s.props.push(w);
        s.move(w, [{ transform: `${flip}scale(0)` }, { transform: `${flip}scale(1)` }], 300, { delay: 300 + i * 90 });
        s.move(w, [{ rotate: side === 'right' ? '-14deg' : '14deg' }, { rotate: side === 'right' ? '22deg' : '-22deg' }], 190, { iterations: 26, direction: 'alternate' });
      };
      flap('left'); flap('right');
      s.move(a.el, [{ transform: 'none' }, { transform: `translate(${i % 2 ? 8 : -8}px,-24px) rotate(${i % 2 ? 5 : -5}deg)`, offset: 0.22 }, { transform: `translate(${i % 2 ? -14 : 14}px,${-s.H * 0.5}px) rotate(${i % 2 ? -5 : 5}deg)`, offset: 0.62 }, { transform: `translateY(${-s.H * 1.25}px)` }], 4300, { delay: 500 + i * 230, easing: 'ease-in' });
      for (let t = 0; t < 5; t++) {
        const q = s.box(a), drop = document.createElement('i');
        drop.className = 'tear';
        Object.assign(drop.style, { left: `${q.cx + rnd(-30, 20)}px`, top: `${q.cy}px` });
        s.layer.append(drop);
        s.move(drop, [{ transform: `translateY(${-s.H * 0.08 * t}px) scale(0)`, opacity: 1 }, { transform: `translateY(${-s.H * 0.08 * t}px) scale(1)`, opacity: 1, offset: 0.2 }, { transform: `translateY(${s.H * 0.3}px) scale(1)`, opacity: 0 }], 900, { delay: 900 + t * 420 + i * 60, easing: 'ease-in' });
      }
    });

    // Mochi takes a bow, and then takes rather a lot of roses.
    const dx = s.W / 2 - b.cx, dy = floor - b.cy;
    s.move(mochi.el, [{ transform: 'none' }, { transform: `translate(${dx}px,${dy}px) scale(1.25)` }], 1500);
    await s.wait(1500);
    const size = s.W * 0.17;
    for (let i = 0; i < 46; i++) {
      const row = Math.floor(i / 9), spread = 0.4 - row * 0.05, x = s.W / 2 + rnd(-spread, spread) * s.W, y = s.H * 0.93 - row * size * 0.48 + rnd(-8, 8);
      const rose = s.add('rose', { width: `${size}px`, left: `${x - size / 2}px`, top: `${y - size / 2}px` });
      s.move(rose, [{ transform: `translateY(${-s.H}px) rotate(${rnd(-300, 300)}deg)` }, { transform: `rotate(${rnd(-35, 35)}deg)` }], 750, { delay: i * 48, easing: 'cubic-bezier(.4,0,.8,.6)' });
    }
    await s.wait(1500);
    mochi.mood = 'stare';
    await s.wait(1300);
    s.say('mmf.', { bottom: '36%', top: 'auto' }, 'small');
    await s.wait(1300);
  },
};

/** Crack lines plus a few big triangles of "glass" that drop away. */
function shards(s) {
  const NS = 'http://www.w3.org/2000/svg', { W, H } = s, root = document.createElementNS(NS, 'svg');
  root.setAttribute('class', 'shards');
  root.setAttribute('viewBox', `0 0 ${W} ${H}`);
  const cx = W * 0.5, cy = H * 0.34, rays = 11, ring = [0.16, 0.42, 1.3];
  const pts = ring.map((k, j) => Array.from({ length: rays }, (_, i) => {
    const a = ((i + rnd(-0.25, 0.25) + j * 0.4) / rays) * Math.PI * 2, d = k * Math.max(W, H) * rnd(0.85, 1.1);
    return [cx + Math.cos(a) * d, cy + Math.sin(a) * d];
  }));
  const poly = (list, i) => {
    const p = document.createElementNS(NS, 'polygon');
    p.setAttribute('points', list.map(q => q.map(n => n.toFixed(0)).join()).join(' '));
    p.style.transformBox = 'fill-box'; p.style.transformOrigin = 'center';
    root.append(p);
    s.move(p, [{ transform: 'none', opacity: 0 }, { transform: 'none', opacity: 1, offset: 0.06 }, { transform: 'none', opacity: 1, offset: 0.35 }, { transform: `translateY(${H * rnd(0.7, 1.2)}px) rotate(${rnd(-60, 60)}deg)`, opacity: 0 }], rnd(1500, 2100), { delay: i * 12, easing: 'ease-in' });
  };
  for (let i = 0; i < rays; i++) {
    const n = (i + 1) % rays;
    poly([[cx, cy], pts[0][i], pts[0][n]], i);
    for (let j = 0; j < 2; j++) poly([pts[j][i], pts[j][n], pts[j + 1][n], pts[j + 1][i]], i + j * 4);
  }
  return root;
}
