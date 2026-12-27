// The choir, drawn as crayon stickers: chunky rough lines, dot eyes, smudgy
// colour patches. Every character sits in a 200 x 200 box with its base at
// y = 180.
//
// The crayon texture comes from SVG filters, which are slow to animate on
// phones. So svg() returns an <img>: the browser rasterises each drawing once
// and moving or squashing it afterwards is cheap.

export const CAST = ['mochi', 'cat', 'duckling', 'hamster', 'dog'];
export const MOODS = ['sleepy', 'sing', 'bliss', 'stare', 'cry', 'smug', 'faint'];

const INK = '#4f2d3a';
const W = 9.5; // outline width

const FILTERS = `<defs>
<filter id="ink" x="-15%" y="-15%" width="130%" height="130%">
  <feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="4" result="slow"/>
  <feDisplacementMap in="SourceGraphic" in2="slow" scale="5" xChannelSelector="R" yChannelSelector="G" result="wobbly"/>
  <feTurbulence type="fractalNoise" baseFrequency=".42" numOctaves="2" seed="9" result="fine"/>
  <feDisplacementMap in="wobbly" in2="fine" scale="2.6" xChannelSelector="R" yChannelSelector="G" result="rough"/>
  <feColorMatrix in="fine" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -3 0 0 0 2.72" result="grain"/>
  <feComposite in="rough" in2="grain" operator="in"/>
</filter>
<filter id="smudge" x="-40%" y="-40%" width="180%" height="180%">
  <feGaussianBlur stdDeviation="2.2" result="soft"/>
  <feTurbulence type="fractalNoise" baseFrequency=".6" numOctaves="2" seed="2"/>
  <feDisplacementMap in="soft" scale="13" xChannelSelector="R" yChannelSelector="G"/>
</filter></defs>`;

const LOOK = {
  mochi: {
    ink: '#7a3b4d', fill: '#f4bcc8', blush: '#ea8b9d',
    body: 'M34 175C10 168 6 134 22 112C38 86 70 75 104 76C144 76 178 92 187 124C195 152 184 171 160 176C120 183 72 183 34 175Z',
    patches: [['M0 200V158C50 186 150 186 200 150V200Z', '#fbe3e4'], ['M44 108C56 92 74 86 92 85C80 96 62 104 50 118Z', '#fbdde2']],
    extra: [['M104 78C88 78 74 66 72 52C90 48 104 60 104 78Z', '#b9dcc0'], ['M104 78C120 76 132 62 130 48C114 48 104 60 104 78Z', '#a3cfae']],
    eyes: [74, 128, 128], mouth: [101, 134], cheeks: [54, 149, 139],
    melt: '134C74 124 126 123 142 134', meltExtra: [['M100 130C86 130 74 120 72 108C88 104 100 114 100 130Z', '#b9dcc0'], ['M100 130C114 128 126 116 124 104C110 104 100 114 100 130Z', '#a3cfae']],
  },
  balloon: {
    ink: '#7a3b4d', fill: '#f4bcc8', blush: '#ea8b9d',
    body: 'M100 4C156 2 194 42 195 92C196 146 156 182 100 183C44 184 6 146 5 94C4 42 44 6 100 4Z',
    patches: [['M0 200V140C50 186 150 186 200 134V200Z', '#fbe3e4'], ['M34 60C46 36 66 24 88 20C70 38 54 48 44 72Z', '#fbdde2']],
    extra: [['M100 8C86 6 76 -6 75 -18C90 -20 101 -8 100 8Z', '#b9dcc0'], ['M100 8C114 6 124 -6 124 -18C110 -20 100 -8 100 8Z', '#a3cfae']],
    lines: 'M6 112L-8 118M194 112L208 118M78 182L74 193M124 182L128 193',
    eyes: [72, 128, 92], mouth: [100, 104], cheeks: [44, 156, 112], bigCheeks: 21,
  },
  cat: {
    ink: '#4f2f2f', fill: '#c9a383', blush: '#d9806f',
    body: 'M44 178C22 178 17 156 27 138C15 122 15 100 28 86C24 66 27 47 36 43C46 42 58 56 66 67C80 63 96 63 108 67C116 56 128 42 138 44C147 50 147 70 143 88C166 88 187 106 190 136C193 163 181 180 160 180C120 182 80 180 44 178Z',
    behind: [['M166 158C194 162 216 138 208 114C202 100 184 104 186 120C188 132 180 138 164 136Z', '#c9a383']],
    patches: [['M66 116C80 106 98 108 108 118C126 134 122 168 108 190H52C40 164 46 132 66 116Z', '#fbf0e6']],
    stripes: ['#94694d', 'M86 60V80M70 63L73 78M103 62L100 78M152 86L145 104M172 96L160 114M188 116L171 128M192 140L175 144M22 118L32 119M24 132L34 130'],
    lines: 'M143 90C151 106 148 124 137 133M62 180C60 166 79 166 79 180M93 180C93 166 111 166 110 180',
    whiskers: 'M31 103L11 98M31 116L12 121M138 102L158 97M139 115L158 120',
    eyes: [60, 113, 106], mouth: [87, 113], cheeks: [42, 130, 118], cat: true,
    melt: '134C54 116 58 104 66 104C74 106 80 118 86 125C96 123 106 123 114 125C120 118 128 106 136 104C143 106 146 118 142 134',
  },
  duckling: {
    ink: '#6b3f33', fill: '#f8de90', blush: '#ee9a72',
    body: 'M54 177C28 173 23 149 35 133C28 121 27 107 32 95C38 69 62 55 88 58C116 60 134 80 132 105C132 112 130 117 128 121C146 120 160 114 173 101C184 93 194 103 191 118C188 151 168 178 130 180C102 182 76 181 54 177Z',
    patches: [['M40 142C62 132 98 142 108 164C110 180 96 190 76 190C44 188 28 162 40 142Z', '#fdf1c9'], ['M150 128C170 122 180 108 200 100V150C186 160 160 150 150 128Z', '#f0c56c']],
    lines: 'M84 57C78 44 84 34 92 38M91 57C92 44 102 38 107 46M116 140C120 162 152 162 160 138',
    feet: 'M62 178C54 192 76 194 82 181M98 181C94 195 116 195 118 180',
    eyes: [47, 103, 97], mouth: [75, 109], cheeks: [40, 114, 115], beak: '#eea057',
    melt: '134C74 124 126 123 142 134', meltLines: 'M94 126C88 112 96 104 102 108M101 126C104 112 114 108 118 116',
  },
  fallen: {
    ink: '#6b3f33', fill: '#f8de90', blush: '#ee9a72',
    body: 'M30 177C6 170 3 130 23 110C42 90 78 90 96 113C114 103 152 102 173 122C188 116 200 122 199 132C198 142 192 146 190 150C192 164 188 174 176 177C140 183 70 183 30 177Z',
    patches: [['M104 118C130 100 176 112 180 140C160 156 118 150 104 118Z', '#fdf1c9'], ['M178 116H206V160H184Z', '#f0c56c']],
    behind: [['M118 112L116 86C104 88 98 80 104 74C108 68 118 70 122 76C130 68 140 74 138 82C136 88 128 88 126 86L128 110Z', '#eea057'], ['M150 114L152 90C142 90 138 82 144 77C150 72 157 76 160 82C168 76 176 82 173 89C170 94 164 93 161 91L161 116Z', '#eea057']],
    front: [['M112 146C102 118 70 100 36 108C26 112 28 122 38 124C62 126 80 136 92 154C100 162 114 158 112 146Z', '#f0c56c']],
    lines: 'M14 118C4 112 0 104 6 98M11 126C0 124 -6 118 -4 110',
    eyes: [33, 72, 142], mouth: [52, 152], cheeks: [22, 88, 160], beak: '#eea057',
  },
  hamster: {
    ink: '#6a3d38', fill: '#eabb8a', blush: '#e88a80',
    body: 'M50 176C26 170 20 140 31 118C25 100 31 84 43 75C34 58 44 44 58 48C67 51 71 57 71 62C88 56 112 56 130 62C130 53 138 44 151 48C164 53 164 68 155 76C169 86 173 102 167 120C179 142 173 170 148 176C118 183 80 183 50 176Z',
    patches: [['M98 94C122 104 160 108 172 126V190H24V128C36 108 76 104 98 94Z', '#fdf4ea'], ['M50 56C58 54 62 60 62 66L50 72C44 66 44 58 50 56Z', '#f0a9a4'], ['M148 56C140 54 137 60 138 66L150 72C156 66 156 58 148 56Z', '#f0a9a4']],
    seed: true,
    lines: 'M80 158C68 152 72 138 84 142M120 158C132 152 128 138 116 142M58 178C60 170 72 170 74 180M126 180C128 170 140 170 142 177',
    whiskers: 'M34 105L17 102M35 116L19 120M164 105L181 102M163 116L179 120',
    eyes: [68, 130, 104], mouth: [99, 111], cheeks: [47, 151, 117], cat: true,
    melt: '134C47 122 54 108 68 111C76 113 79 119 80 126C94 123 108 123 120 126C121 118 126 111 134 111C147 111 152 124 142 134',
  },
  dog: {
    ink: '#5c3636', fill: '#fdf6f0', blush: '#f0a288',
    body: 'M32 177C13 172 9 150 17 134C18 103 43 78 78 78C104 78 123 91 131 108C158 99 187 112 193 142C197 166 185 180 164 180C120 183 70 182 32 177Z',
    behind: [['M174 130C170 104 180 84 194 87C209 92 205 120 192 140Z', '#fdf6f0']],
    patches: [['M84 72C110 72 128 92 128 116C126 138 104 142 92 132C80 118 76 92 84 72Z', '#c39a7c'], ['M146 98C170 98 184 112 182 128C168 142 146 130 146 98Z', '#c39a7c'], ['M150 176C160 162 176 164 184 184Z', '#c39a7c']],
    front: [['M44 86C22 80 5 104 7 132C9 147 26 147 32 133C37 117 44 104 55 95Z', '#c39a7c'], ['M106 85C126 79 143 100 142 127C141 143 125 144 117 130C113 115 105 103 95 95Z', '#fdf6f0']],
    lines: 'M34 178C32 164 52 164 52 179M92 181C90 166 110 166 110 181',
    eyes: [51, 99, 124], mouth: [75, 131], cheeks: [39, 112, 137], nose: true,
    melt: '134C74 124 126 123 142 134', meltFront: [['M62 132C38 126 18 142 22 160C30 170 48 158 66 144Z', '#c39a7c'], ['M138 132C162 126 182 142 178 160C170 170 152 158 134 144Z', '#fdf6f0']],
  },
};

const stroke = (d, c, w = W) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const flat = ([d, f]) => `<path d="${d}" fill="${f}"/>`;
const ink = s => `<g filter="url(#ink)">${s}</g>`;
const smudge = (s, o = 1) => `<g filter="url(#smudge)" opacity="${o}">${s}</g>`;
/** Filled shapes with a crayon outline. */
const crayon = (shapes, c = INK, w = W) => shapes.map(flat).join('') + ink(shapes.map(([d]) => stroke(d, c, w)).join(''));

// White sticker edge with a hairline around it.
const edge = ds => {
  const d = ds.join('');
  return stroke(d, '#d9c3c8', 31) + `<path d="${d}" fill="#fff" stroke="#fff" stroke-width="28" stroke-linejoin="round" stroke-linecap="round"/>`;
};

const HEART = 'M0 10C-20 -4 -12 -19 0 -9C12 -19 20 -4 0 10Z';
const heart = (x, y, s = 1, c = '#8a3f50') => `<g transform="translate(${x} ${y}) scale(${s})">${flat([HEART, '#f0a0a6'])}${stroke(HEART, c, 5 / s)}</g>`;

function eyes(L, mood) {
  const [l, r, y] = L.eyes, c = L.ink;
  const both = f => `<g transform="translate(${l} ${y})">${f(1)}</g><g transform="translate(${r} ${y})">${f(-1)}</g>`;
  switch (mood) {
    case 'sleepy': return both(() => stroke('M-9 -1Q0 7 9 -1', c, 7));
    case 'bliss': return both(() => stroke('M-9 5Q0 -9 9 5', c, 7.5));
    case 'stare': return both(() => `<circle r="13" fill="#fff" stroke="${c}" stroke-width="6"/><circle r="3" fill="${c}"/>`);
    case 'cry': return both(s => stroke(`M${-8 * s} -8L${8 * s} 0L${-8 * s} 8`, c, 7));
    case 'faint': return both(() => stroke('M-7 -7L7 7M7 -7L-7 7', c, 7));
    case 'smug': return both(s => `<path d="M-9 -1H9Q8 9 0 9Q-8 9 -9 -1Z" fill="${c}"/>` + stroke(`M${-11 * s} -1H${11 * s}M${-11 * s} -13Q0 -18 ${9 * s} -15`, c, 5));
    default: return both(() => `<ellipse rx="9" ry="8.6" fill="${c}"/>`);
  }
}

function mouth(L, mood) {
  const c = L.ink, dark = '#8d3e4c';
  const open = (rx, ry, y) => `<ellipse cy="${y}" rx="${rx}" ry="${ry}" fill="${dark}" stroke="${c}" stroke-width="5"/>`;
  const wail = `<path d="M-17 20C-19 4 -10 -1 0 -1C10 -1 19 4 17 20Q8 14 0 19Q-8 14 -17 20Z" fill="${dark}" stroke="${c}" stroke-width="5" stroke-linejoin="round"/>`;
  if (L.beak) {
    const gape = mood === 'sing' ? open(8, 10, 8) : mood === 'bliss' ? open(8, 7, 6) : mood === 'cry' ? open(10, 12, 9) : '';
    const top = 'M-14 1C-10 -9 10 -9 14 1C8 8 -8 8 -14 1Z';
    return gape + `<path d="${top}" fill="${L.beak}" stroke="${c}" stroke-width="5" stroke-linejoin="round"/>`;
  }
  const nose = L.nose ? `<ellipse cy="-2" rx="7" ry="5" fill="${c}"/>` : L.cat ? `<path d="M-4 -4H4L0 1Z" fill="${c}" stroke="${c}" stroke-width="3" stroke-linejoin="round"/>` : '';
  const y = nose ? 5 : 0;
  const m = {
    sing: open(8.5, 10.5, 11), bliss: open(10.5, 7.5, 8), cry: wail,
    stare: stroke('M-5 6H5', c, 5.5), smug: stroke('M-7 5Q2 9 8 1', c, 5.5), faint: stroke('M-7 7Q-3 2 0 6Q4 10 7 5', c, 5),
  }[mood] ?? stroke('M-9 3Q-5 10 0 2Q5 10 9 3', c, 6.5);
  return `<g transform="translate(0 ${mood === 'cry' ? y - 2 : nose && !['sing', 'bliss'].includes(mood) ? 0 : y - 3})">${m}</g>${nose}`;
}

function face(L, mood) {
  const [cl, cr, cy] = L.cheeks, [mx, my] = L.mouth, r = L.bigCheeks ?? 12;
  return smudge(`<g fill="${L.blush}"><ellipse cx="${cl}" cy="${cy}" rx="${r}" ry="${r * 0.85}"/><ellipse cx="${cr}" cy="${cy}" rx="${r}" ry="${r * 0.85}"/></g>`, 0.72)
    + ink(eyes(L, mood) + `<g transform="translate(${mx} ${my})">${mouth(L, mood)}</g>`);
}

function extras(L, mood) {
  const [l, r, y] = L.eyes;
  if (mood === 'sleepy') return ink(`<circle cx="${L.mouth[0] + 13}" cy="${L.mouth[1] + 14}" r="9" fill="#dceef5" stroke="${L.ink}" stroke-width="4"/>`);
  if (mood === 'bliss') return ink(heart(18, 34, 0.9) + heart(170, 28, 1.15));
  if (mood === 'cry') {
    const s = (x, k) => `M${x - 6} ${y + 9}C${x - 8 - 4 * k} ${y + 30} ${x - 12 - 9 * k} 160 ${x - 12 - 9 * k} 178C${x - 4 - 9 * k} 186 ${x + 6 - 9 * k} 186 ${x + 10 - 7 * k} 178C${x + 8 - 7 * k} 160 ${x + 8} ${y + 30} ${x + 6} ${y + 9}Z`;
    return crayon([[s(l, 1), '#b5d9ea'], [s(r, -1), '#b5d9ea']], '#6f9db5', 4);
  }
  if (mood === 'sing') return ink(stroke('M172 42V17L190 12V35', L.ink, 5) + `<ellipse cx="166" cy="43" rx="7" ry="5.5" fill="${L.ink}"/><ellipse cx="184" cy="36" rx="7" ry="5.5" fill="${L.ink}"/>`);
  return '';
}

let uid = 0;
/** Inner SVG for a character, so poses can place several in one picture. */
export function parts(name, mood = 'awake') {
  const L = LOOK[name], id = `clip${uid++}`, c = L.ink;
  const behind = L.behind ?? [], extra = L.extra ?? [], front = L.front ?? [];
  const seed = L.seed && !['cry', 'faint', 'stare'].includes(mood)
    ? crayon([['M100 136C108 142 110 156 100 163C90 156 92 142 100 136Z', '#9a7462']], c, 5) : '';
  const feet = L.feet ? `<path d="${L.feet}" fill="${L.beak}"/>${ink(stroke(L.feet, c, 7))}` : '';
  return `${edge([...behind, ...extra, [L.body], ...front].map(([d]) => d).concat(L.feet ?? [], L.whiskers ?? []))}
    ${crayon([...behind, ...extra], c)}${feet}
    <clipPath id="${id}"><path d="${L.body}"/></clipPath>${flat([L.body, L.fill])}
    <g clip-path="url(#${id})">${smudge(L.patches.map(flat).join(''))}${L.stripes ? smudge(stroke(L.stripes[1], L.stripes[0], 7), 0.8) : ''}</g>
    ${ink(stroke(L.body, c))}${crayon(front, c)}
    ${ink(stroke(L.lines ?? '', c, 7) + stroke(L.whiskers ?? '', c, 6))}${seed}
    ${mood === 'cry' ? extras(L, mood) + face(L, mood) : face(L, mood) + extras(L, mood)}`;
}

/** The melted, blissful version. */
export function puddleParts(name) {
  const L = LOOK[name], c = L.ink;
  const d = `M20 179C2 174 8 156 32 152C42 144 48 140 58 ${L.melt}C152 140 160 146 168 152C194 156 200 174 180 179C152 187 128 179 100 183C72 187 44 181 20 179Z`;
  const over = L.meltFront ?? [], under = L.meltExtra ?? [];
  const F = { ...L, eyes: [74, 126, 149], mouth: [100, 155], cheeks: [54, 146, 160] };
  return `${edge([d, ...over.map(p => p[0]), ...under.map(p => p[0]), L.meltLines ?? ''])}${crayon(under, c)}${ink(stroke(L.meltLines ?? '', c, 7))}
    ${flat([d, L.fill])}${ink(stroke(d, c))}${crayon(over, c)}${face(F, 'bliss')}
    ${ink(heart(44, 92, 1) + heart(156, 82, 1.35) + heart(100, 66, 0.8))}`;
}

const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
export const svg = (inner, label, box = '-26 -22 260 234') => {
  const [, , w, h] = box.split(' ');
  const doc = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" width="${w * 2}" height="${h * 2}">${FILTERS}${inner}</svg>`;
  return `<img alt="${esc(label)}" draggable="false" src="data:image/svg+xml,${encodeURIComponent(doc)}">`;
};
export const draw = (name, mood) => svg(parts(name, mood), `${name}, ${mood}`);
export const puddle = name => svg(puddleParts(name), `${name}, melted`);

// ---------- props and special poses ----------

const at = (x, y, s, inner, r = 0) => `<g transform="translate(${x} ${y}) scale(${s}) rotate(${r} 100 100)">${inner}</g>`;

const CROWN = 'M-27 2L-32 -24L-14 -11L0 -34L14 -11L32 -24L27 2Q0 8 -27 2Z';
const tiara = `<g transform="translate(104 74) rotate(-5)">${edge([CROWN])}${crayon([[CROWN, '#f6dc93']], '#6b3f33', 7)}${ink('<circle cy="-9" r="5" fill="#e88a96"/><circle cx="-17" cy="-5" r="3.4" fill="#e88a96"/><circle cx="17" cy="-5" r="3.4" fill="#e88a96"/>')}</g>`;

const BAG = 'M8 24Q8 16 16 16H70Q79 16 79 24V58Q79 66 70 66H16Q8 66 8 58Z', HANDLE = 'M32 15C30 0 34 -3 44 -3C54 -3 58 0 56 15';
const suitcase = `${edge([BAG, HANDLE])}${ink(stroke(HANDLE, INK, 7))}${crayon([[BAG, '#c8b7dc']], INK, 7)}${smudge(stroke('M22 20V62M65 20V62', '#a792c4', 7), 0.8)}${ink(heart(43, 42, 0.9))}`;

const wave = (y, c, line) => {
  const d = `M-60 ${y}Q-35 ${y - 16} -10 ${y}T40 ${y}T90 ${y}T140 ${y}T190 ${y}T240 ${y}T290 ${y}V260H-60Z`;
  return flat([d, c]) + ink(stroke(d, line, 5));
};
const tub = inner => `<clipPath id="tub"><path d="M-18 -60H218V182Q218 206 190 206H10Q-18 206 -18 182Z"/></clipPath><g clip-path="url(#tub)">${inner}</g>`;

const PLUM = 'M96 66C146 58 176 92 173 128C170 166 138 183 100 183C60 183 29 164 28 128C27 90 54 64 96 66Z', STEM = 'M102 68C98 50 108 36 126 35C131 52 121 66 102 68Z';
const TIE = 'M100 174L70 160C64 170 64 180 70 190ZM100 174L130 160C136 170 136 180 130 190Z';
const critic = `${edge([PLUM, STEM, TIE])}${crayon([[STEM, '#a9cfae'], [PLUM, '#b9a0c6']])}
  ${smudge('<path d="M36 146C60 180 140 180 168 142C164 172 134 182 100 180C64 180 40 170 36 146Z" fill="#9d82ae"/>', 0.8)}${smudge('<g fill="#d9839a"><ellipse cx="52" cy="131" rx="12" ry="9"/><ellipse cx="153" cy="133" rx="11" ry="9"/></g>', 0.75)}
  ${ink(stroke('M54 97L80 103M116 100L146 90', INK, 7) + `<circle cx="131" cy="117" r="17" fill="#eef6f8" stroke="${INK}" stroke-width="6"/>` + stroke('M61 116H77M124 117H138', INK, 9) + stroke('M147 126C156 142 152 154 146 162', INK, 4)
    + `<path d="M100 134C90 128 74 134 68 146C82 149 94 147 100 140C106 147 118 149 132 146C126 134 110 128 100 134Z" fill="${INK}"/>` + stroke('M94 155H106', INK, 5))}
  ${crayon([[TIE, '#e88a96']], INK, 7)}`;

const VAN = 'M66 60Q66 48 78 48H186Q198 48 198 60V148H66Z', SNAIL = 'M32 179C4 180 -4 163 12 157C24 153 20 138 19 122C18 98 60 96 62 122C63 140 72 151 92 153H204C224 158 222 179 204 179Z', SIREN = 'M112 47Q112 27 131 27Q150 27 150 47Z';
const STALKS = 'M29 106L20 80M49 104L55 78';
const ambulance = `${edge([VAN, SNAIL, SIREN, STALKS])}${ink(stroke(STALKS, INK, 7) + `<circle cx="19" cy="77" r="7" fill="${INK}"/><circle cx="56" cy="75" r="7" fill="${INK}"/>`)}
  ${crayon([[SIREN, '#a9cfe2'], [VAN, '#fdf6f0']])}${smudge('<path d="M71 112H193V126H71Z" fill="#eba3ab"/>', 0.9)}${crayon([['M123 60H139V72H151V88H139V100H123V88H111V72H123Z', '#e88a96']], INK, 6)}
  ${crayon([[SNAIL, '#bcd9bd']])}${smudge('<g fill="#e59a90"><ellipse cx="24" cy="137" rx="7" ry="5"/><ellipse cx="56" cy="137" rx="7" ry="5"/></g>', 0.8)}${ink(stroke('M25 126Q30 131 35 126M46 126Q51 131 56 126M37 137H45', INK, 5))}`;

export const POSES = {
  diva: () => svg(parts('mochi', 'smug') + tiara, 'mochi wearing a tiny tiara'),
  puffed: () => svg(parts('balloon', 'stare') + ink(stroke('M-18 24L-32 12M218 24L232 12M-14 170L-28 182M214 170L228 182', '#7a3b4d', 6)), 'mochi inflated like a balloon', '-45 -52 290 262'),
  faint: () => svg(parts('fallen', 'faint'), 'duckling fainted on its back, wing across its forehead', '-24 0 248 206'),
  leaving: () => svg(at(-14, 2, 0.94, parts('cat', 'smug')) + at(128, 112, 1, suitcase), 'cat leaving with a tiny suitcase', '-28 0 256 206'),
  flood: () => svg(tub(parts('hamster', 'cry') + wave(156, '#b5d9ea', '#6f9db5') + wave(180, '#d2e8f1', '#8fb8cc')), 'hamster crying a flood'),
  floating: () => svg(tub(wave(142, '#9cc8dd', '#6f9db5') + at(4, -22, 0.96, parts('dog', 'bliss'), -6) + wave(162, '#b5d9ea', '#6f9db5') + wave(184, '#d2e8f1', '#8fb8cc')), 'dog floating by happily'),
  ambulance: () => svg(ambulance, 'snail driving an ambulance', '-20 8 254 196'),
  critic: () => svg(critic, 'the critic, a pickled plum with a monocle and a moustache'),
};

/** The sleepy pile from the title screen. */
export const stack = (mood = 'sleepy') => svg(
  at(40, 254, 1.6, parts('mochi', mood))
  + at(2, 192, 1.06, parts('cat', mood), -3) + at(184, 192, 1.06, parts('dog', mood), 3)
  + at(22, 68, 1, parts('hamster', mood), -4) + at(196, 86, 0.98, parts('duckling', mood), 4),
  'the choir piled on top of the mochi', '-10 84 430 486');

// ---------- props used by the game and its reactions ----------

const CLOUD = 'M46 118C18 120 8 92 30 80C22 54 54 38 74 52C88 24 130 24 142 52C166 38 196 56 188 80C212 92 202 120 172 118C152 130 128 126 112 120C92 130 66 128 46 118Z';
const cloud = (fill, shade, line) => crayon([[CLOUD, fill]], line, 6) + smudge(`<path d="M40 108C80 122 140 122 180 106C170 116 150 118 112 114C84 118 60 116 40 108Z" fill="${shade}"/>`, 0.9);
const ROSE = 'M50 14C74 8 92 28 88 50C90 74 68 90 48 86C24 88 8 68 14 46C12 26 30 10 50 14Z';
const LEAF = 'M22 74C2 72 -4 88 -6 98C12 102 28 94 30 80Z';
const WING = 'M94 96C70 104 40 98 30 82C16 78 14 66 20 60C8 50 10 38 20 34C16 20 30 12 42 20C64 30 92 60 94 96Z';
const half = (id, d) => `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${tiara}</g>`;
const sea = (y, c, line) => {
  let d = `M-40 ${y}`;
  for (let x = -40; x < 640; x += 60) d += `Q${x + 15} ${y - 20} ${x + 30} ${y}T${x + 60} ${y}`;
  return flat([`${d}V420H-40Z`, c]) + ink(stroke(d, line, 7));
};
const HILL = 'M-40 96C80 30 190 40 300 66C420 92 520 40 660 70V400H-40Z', HILL2 = 'M-40 60C60 96 160 20 300 34C420 46 540 90 660 30V400H-40Z';

export const PROPS = {
  tiara: () => svg(tiara, 'tiny tiara', '56 18 96 84'),
  tiaraLeft: () => svg(half('tl', 'M50 10H106L97 40L110 56L100 74L106 110H50Z'), '', '56 18 96 84'),
  tiaraRight: () => svg(half('tr', 'M106 10L97 40L110 56L100 74L106 110H160V10Z'), '', '56 18 96 84'),
  suitcase: () => svg(suitcase, 'tiny suitcase', '-12 -24 112 110'),
  heart: () => svg(ink(heart(0, 0, 1)), '', '-24 -26 48 44'),
  rose: () => svg(`${crayon([[LEAF, '#a9cfae'], [ROSE, '#e58c98']], '#7a3245', 7)}${ink(stroke('M50 50C46 40 60 36 64 48C68 64 40 68 36 50C32 30 62 22 74 38', '#a34559', 6))}`, '', '-14 -2 114 108'),
  wing: () => svg(edge([WING]) + crayon([[WING, '#fffaf2']], '#8a7296', 6) + ink(stroke('M40 40C56 50 70 64 78 78M34 62C48 66 60 72 68 82', '#b9a7c4', 5)), '', '-10 -6 126 126'),
  cloud: () => svg(cloud('#ffffff', '#e3d5ee', '#a88fb8'), 'target cloud', '-2 16 224 124'),
  cloudGlow: () => svg(cloud('#fff3c4', '#f8d98c', '#c98a4a'), 'target cloud, glowing', '-2 16 224 124'),
  seaBack: () => svg(sea(24, '#9cc8dd', '#6f9db5'), '', '0 0 600 400'),
  seaFront: () => svg(sea(24, '#bfe0ee', '#7fb0c8'), '', '0 0 600 400'),
  hills: () => svg(crayon([[HILL2, '#f2cbd6']], '#d99fb2', 6) + `<g transform="translate(0 56)">${crayon([[HILL, '#cfe3cf']], '#9dbf9f', 6)}${smudge('<path d="M40 130C160 100 260 130 340 150C260 170 120 170 40 130Z" fill="#dcecd8"/><path d="M400 170C480 140 560 150 600 180C540 210 440 200 400 170Z" fill="#c1d9c2"/>', 0.9)}</g>`, '', '0 0 600 400'),
};
