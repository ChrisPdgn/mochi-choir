// The crayon drawings are slow to rasterise, so each one is painted to a
// bitmap once, while the title screen is loading, and reused after that.
import { CAST, MOODS, POSES, PROPS, bodyParts, faceParts, snackParts, puddle, parts, svg } from './characters.js';

const cache = new Map();
const sources = {
  ...Object.fromEntries(CAST.flatMap(c => [
    [`${c}/body`, () => svg(bodyParts(c), c)], [`${c}/melt`, () => puddle(c)],
    ...(snackParts(c) ? [[`${c}/snack`, () => svg(snackParts(c), '')]] : []),
    ...['awake', ...MOODS].map(m => [`${c}/${m}`, () => svg(faceParts(c, m), '')]),
  ])),
  'duckling/fallen': POSES.faint,
  'mochi/balloon': () => svg(parts('balloon', 'stare'), 'mochi inflated like a balloon', '-45 -52 290 262'),
  ambulance: POSES.ambulance,
  critic: POSES.critic,
  ...PROPS,
};

async function paint(key) {
  const holder = document.createElement('template');
  holder.innerHTML = sources[key]();
  const img = holder.content.firstChild;
  const sprite = { src: img.src, alt: img.alt };
  cache.set(key, sprite);
  try {
    const pic = new Image();
    pic.src = img.src;
    await pic.decode();
    const c = document.createElement('canvas');
    c.width = pic.naturalWidth; c.height = pic.naturalHeight;
    c.getContext('2d').drawImage(pic, 0, 0);
    const blob = await new Promise(r => c.toBlob(r, 'image/png'));
    if (blob) sprite.src = URL.createObjectURL(blob);
  } catch { /* the original drawing still works, just slower */ }
}

export async function loadSprites(onProgress) {
  const keys = Object.keys(sources);
  let done = 0;
  for (const k of keys) { await paint(k); onProgress?.(++done / keys.length); }
}

export function sprite(key, className = '') {
  const img = new Image(), s = cache.get(key);
  img.src = s.src; img.alt = ''; img.draggable = false; img.className = `sprite ${className}`;
  return img;
}

const WHOLE = ['melt', 'fallen', 'balloon']; // moods that replace the body too

/** One choir member. The body stays still while faces fade over it. */
export class Actor {
  constructor(name) {
    this.name = name;
    this.el = document.createElement('button');
    this.el.className = `actor ${name}`;
    this.el.type = 'button';
    this.el.setAttribute('aria-label', `Boop the ${name}`);
    this.body = document.createElement('span');
    this.body.className = 'body';
    this.face = document.createElement('span');
    this.face.className = 'face';
    this.base = sprite(`${name}/body`, 'on');
    this.body.append(this.base, this.face);
    if (snackParts(name)) this.base.after(this.snack = sprite(`${name}/snack`));
    this.el.append(this.body);
    this.looks = {};
    for (const key of cache.keys()) {
      const [who, mood] = key.split('/');
      if (who !== name || mood === 'body' || mood === 'snack') continue;
      this.looks[mood] = sprite(key);
      (WHOLE.includes(mood) ? this.body : this.face).append(this.looks[mood]);
    }
  }
  set mood(m) {
    if (m === this.current) return;
    this.current = m;
    for (const [k, img] of Object.entries(this.looks)) img.classList.toggle('on', k === m);
    this.base.classList.toggle('on', !WHOLE.includes(m));
    this.snack?.classList.toggle('on', !WHOLE.includes(m) && !!snackParts(this.name, m));
  }
  get mood() { return this.current; }
  /** Slides the face across the body: x and y run from -1 to 1. */
  look(x, y, ms = 350) {
    this.face.style.transitionDuration = `${ms}ms`;
    this.face.style.transform = `translate(${x * 7}%, ${y * 5}%)`;
  }
}

/** A stand-in for an actor, for walk-on parts in the middle of a scene. */
export function puppet(name, mood) {
  const el = document.createElement('span');
  el.className = 'puppet';
  el.append(sprite(`${name}/body`, 'on'), sprite(`${name}/${mood}`, 'on'));
  return el;
}
