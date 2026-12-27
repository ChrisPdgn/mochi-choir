// The crayon drawings are slow to rasterise, so each one is painted to a
// bitmap once, while the title screen is loading, and reused after that.
import { CAST, MOODS, POSES, PROPS, draw, puddle, parts, svg } from './characters.js';

const cache = new Map();
const sources = {
  ...Object.fromEntries(CAST.flatMap(c => [
    [`${c}/awake`, () => draw(c, 'awake')], [`${c}/melt`, () => puddle(c)],
    ...MOODS.map(m => [`${c}/${m}`, () => draw(c, m)]),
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

/** One choir member: all its moods stacked, with one showing at a time. */
export class Actor {
  constructor(name) {
    this.name = name;
    this.el = document.createElement('button');
    this.el.className = `actor ${name}`;
    this.el.type = 'button';
    this.el.setAttribute('aria-label', `Boop the ${name}`);
    this.body = document.createElement('span');
    this.body.className = 'body';
    this.el.append(this.body);
    this.faces = {};
    for (const key of cache.keys()) if (key.startsWith(`${name}/`)) {
      const img = sprite(key);
      this.faces[key.split('/')[1]] = img;
      this.body.append(img);
    }
    this.mood = 'sleepy';
  }
  set mood(m) {
    this.current = m;
    for (const [k, img] of Object.entries(this.faces)) img.classList.toggle('on', k === m);
  }
  get mood() { return this.current; }
}
