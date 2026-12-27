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
    body: 'M100 58C154 56 191 90 191 128C191 164 156 181 100 181C44 181 9 164 9 128C9 92 48 60 100 58Z',
    patches: [['M0 200V156C50 188 150 188 200 150V200Z', '#fbe3e4'], ['M34 104C46 84 66 74 86 72C72 86 54 94 42 114Z', '#fbdde2']],
    extra: [['M100 60C84 60 70 48 68 34C86 30 100 42 100 60Z', '#b9dcc0'], ['M100 60C116 58 128 44 126 30C110 30 100 42 100 60Z', '#a3cfae']],
    eyes: [70, 130, 120], mouth: [100, 127], cheeks: [47, 153, 134],
    melt: '134C74 120 126 119 142 134', meltExtra: [['M100 126C86 126 74 116 72 104C88 100 100 110 100 126Z', '#b9dcc0'], ['M100 126C114 124 126 112 124 100C110 100 100 110 100 126Z', '#a3cfae']],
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
    ink: '#663b33', fill: '#a9744f', blush: '#d4705f',
    body: 'M30 88C26 72 26 56 30 47C32 42 37 41 42 44C54 49 66 54 76 60C92 55 108 55 124 60C134 54 146 49 158 44C163 41 168 42 170 47C174 56 174 72 170 88C180 97 188 108 188 128C188 163 152 181 100 181C48 181 12 163 12 128C12 112 20 97 30 88Z',
    behind: [['M168 162C200 164 214 134 205 112C198 98 181 106 184 121C187 134 178 142 162 142Z', '#a9744f']],
    patches: [['M100 112C128 112 146 134 144 160C142 186 58 186 56 160C54 134 72 112 100 112Z', '#f8e6d4'], ['M37 74C35 64 35 57 37 53C45 56 52 60 58 64C49 66 42 70 37 74Z', '#e79d92'], ['M163 74C165 64 165 57 163 53C155 56 148 60 142 64C151 66 158 70 163 74Z', '#e79d92']],
    stripes: ['#57301f', 'M100 58V80M83 61L87 77M117 61L113 77M12 116L28 119M12 134L29 134M188 116L172 119M188 134L171 134'],
    lines: 'M72 181C70 166 91 166 91 181M109 181C109 166 130 166 128 181',
    whiskers: 'M22 106L4 101M20 120L2 121M178 106L196 101M180 120L198 121',
    eyes: [68, 132, 107], mouth: [100, 115], cheeks: [46, 154, 121], cat: true,
    melt: '134C48 120 48 110 52 107C62 110 72 117 80 125C94 122 106 122 120 125C128 117 138 110 148 107C152 110 152 120 142 134',
  },
  duckling: {
    ink: '#6b3f33', fill: '#f8de90', blush: '#ee9a72',
    body: 'M98 46C152 43 187 80 187 122C187 162 152 181 100 181C48 181 13 162 13 122C13 82 48 49 98 46Z',
    behind: [['M174 92C188 74 208 78 206 98C204 118 194 130 180 132Z', '#f0c56c']],
    patches: [['M40 142C62 126 118 126 138 144C146 178 116 188 90 187C56 187 30 172 40 142Z', '#fdf1c9'], ['M160 60C200 90 200 150 160 186L200 190V60Z', '#f3cd78']],
    lines: 'M94 47C87 33 94 23 102 28M102 47C103 33 114 30 119 40M134 128C136 156 172 154 175 126',
    feet: 'M66 181C58 195 82 197 88 184M108 184C104 198 128 198 130 182',
    eyes: [58, 126, 104], mouth: [92, 116], cheeks: [38, 142, 119], beak: '#eea057',
    melt: '134C74 122 126 121 142 134', meltLines: 'M94 125C88 111 96 103 102 107M101 125C104 111 114 107 118 115',
  },
  fallen: {
    ink: '#6b3f33', fill: '#f8de90', blush: '#ee9a72',
    body: 'M96 58C150 54 190 84 191 124C192 164 154 182 100 182C46 182 10 164 9 126C8 90 44 62 96 58Z',
    patches: [['M66 74C100 56 164 72 176 112C150 128 90 116 66 74Z', '#fdf1c9']],
    behind: [['M110 72L106 40C92 42 86 32 93 25C99 18 109 20 113 27C122 18 133 25 130 34C127 41 119 42 117 40L122 70Z', '#eea057'], ['M146 80L152 48C141 46 138 36 146 30C153 25 160 30 163 36C172 31 181 38 176 46C173 52 165 51 162 49L158 86Z', '#eea057']],
    front: [['M112 112C98 90 62 80 34 94C24 100 28 111 38 112C62 112 80 118 94 132C104 138 118 126 112 112Z', '#f0c56c']],
    lines: 'M12 106C0 104 -6 94 0 88M9 116C-4 118 -11 110 -9 102',
    eyes: [42, 88, 132], mouth: [64, 144], cheeks: [26, 106, 150], beak: '#eea057',
  },
  hamster: {
    ink: '#6a3d38', fill: '#eabb8a', blush: '#e88a80',
    body: 'M44 80C30 66 36 51 54 51C66 51 74 55 78 60C92 54 108 54 122 60C126 55 134 51 146 51C164 51 170 66 156 80C178 92 189 110 189 130C189 164 153 181 100 181C47 181 11 164 11 130C11 110 22 92 44 80Z',
    patches: [['M100 90C128 104 172 104 192 122V190H8V122C28 104 72 104 100 90Z', '#fdf4ea'], ['M46 60C54 57 62 60 64 67L50 77C42 72 40 63 46 60Z', '#f0a9a4'], ['M154 60C146 57 138 60 136 67L150 77C158 72 160 63 154 60Z', '#f0a9a4']],
    snack: true,
    lines: 'M79 160C67 154 71 140 83 144M121 160C133 154 129 140 117 144M60 181C62 170 76 170 78 182M122 182C124 170 138 170 140 181',
    whiskers: 'M20 112L3 108M19 124L2 127M180 112L197 108M181 124L198 127',
    eyes: [66, 134, 107], mouth: [100, 114], cheeks: [42, 158, 122], cat: true,
    melt: '134C47 122 54 108 68 111C76 113 79 119 80 126C94 123 108 123 120 126C121 118 126 111 134 111C147 111 152 124 142 134',
  },
  dog: {
    ink: '#5c3636', fill: '#fdf6f0', blush: '#f0a288',
    body: 'M100 50C153 48 188 86 188 126C188 163 152 181 100 181C48 181 12 163 12 126C12 88 47 52 100 50Z',
    behind: [['M170 160C202 162 216 134 206 114C198 101 182 110 185 124C187 136 178 142 162 142Z', '#fdf6f0']],
    patches: [['M112 84C130 70 160 82 160 110C158 132 128 136 116 120C106 108 104 92 112 84Z', '#a9744f'], ['M10 142C30 134 48 148 46 166C42 184 16 180 6 170Z', '#a9744f'], ['M136 176C142 164 160 160 172 168L160 186H138Z', '#a9744f']],
    front: [['M62 58C34 46 4 74 5 110C6 132 28 134 36 118C41 102 50 88 68 74Z', '#a9744f'], ['M138 58C166 46 196 74 195 110C194 132 172 134 164 118C159 102 150 88 132 74Z', '#fdf6f0']],
    lines: 'M72 181C70 166 91 166 91 181M109 181C109 166 130 166 128 181',
    eyes: [70, 132, 110], mouth: [101, 119], cheeks: [50, 152, 126], nose: true,
    melt: '134C74 124 126 123 142 134', meltFront: [['M62 132C38 126 18 142 22 160C30 170 48 158 66 144Z', '#a9744f'], ['M138 132C162 126 182 142 178 160C170 170 152 158 134 144Z', '#fdf6f0']],
  },
};

// Roundness: narrows and heightens a character around the middle of its base,
// without stretching the crayon lines or the eyes. [width, height]
const PLUMP = { mochi: [0.96, 1.08], cat: [0.88, 1.13], duckling: [0.88, 1.12], hamster: [0.88, 1.15], dog: [0.89, 1.14] };
for (const [name, [w, h]] of Object.entries(PLUMP)) {
  const L = LOOK[name], X = x => +(100 + (x - 100) * w).toFixed(1), Y = y => +(181 + (y - 181) * h).toFixed(1);
  const path = d => d.replace(/([MLCQTHVZ])([^MLCQTHVZ]*)/g, (_, cmd, args) => cmd
    + (args.match(/-?[\d.]+/g) ?? []).map((n, i) => (cmd === 'V' || (cmd !== 'H' && i % 2) ? Y : X)(+n)).join(' '));
  for (const k of ['body', 'lines', 'whiskers', 'feet']) if (L[k]) L[k] = path(L[k]);
  for (const k of ['patches', 'behind', 'extra', 'front']) if (L[k]) L[k] = L[k].map(([d, f]) => [path(d), f]);
  if (L.stripes) L.stripes[1] = path(L.stripes[1]);
  L.eyes = [X(L.eyes[0]), X(L.eyes[1]), Y(L.eyes[2])];
  L.mouth = [X(L.mouth[0]), Y(L.mouth[1]) + 1];
  L.cheeks = [X(L.cheeks[0]), X(L.cheeks[1]), Y(L.cheeks[2])];
}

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
  if (mood === 'bliss') return ink(heart(-2, 30, 0.9) + heart(196, 20, 1.15));
  if (mood === 'cry') {
    const s = (x, k) => `M${x - 6} ${y + 9}C${x - 8 - 4 * k} ${y + 30} ${x - 12 - 9 * k} 160 ${x - 12 - 9 * k} 178C${x - 4 - 9 * k} 186 ${x + 6 - 9 * k} 186 ${x + 10 - 7 * k} 178C${x + 8 - 7 * k} 160 ${x + 8} ${y + 30} ${x + 6} ${y + 9}Z`;
    return crayon([[s(l, 1), '#b5d9ea'], [s(r, -1), '#b5d9ea']], '#6f9db5', 4);
  }
  if (mood === 'sing') return ink(`<g transform="translate(16 -8)">${stroke('M172 42V17L190 12V35', L.ink, 5)}<ellipse cx="166" cy="43" rx="7" ry="5.5" fill="${L.ink}"/><ellipse cx="184" cy="36" rx="7" ry="5.5" fill="${L.ink}"/></g>`);
  return '';
}

let uid = 0;
/** The body without a face. It stays put while expressions change on top. */
export function bodyParts(name) {
  const L = LOOK[name], id = `clip${uid++}`, c = L.ink;
  const behind = L.behind ?? [], extra = L.extra ?? [], front = L.front ?? [];
  const feet = L.feet ? `<path d="${L.feet}" fill="${L.beak}"/>${ink(stroke(L.feet, c, 7))}` : '';
  return `${edge([...behind, ...extra, [L.body], ...front].map(([d]) => d).concat(L.feet ?? [], L.whiskers ?? []))}
    ${crayon([...behind, ...extra], c)}${feet}
    <clipPath id="${id}"><path d="${L.body}"/></clipPath>${flat([L.body, L.fill])}
    <g clip-path="url(#${id})">${smudge(L.patches.map(flat).join(''))}${L.stripes ? smudge(stroke(L.stripes[1], L.stripes[0], 8), 0.95) : ''}</g>
    ${ink(stroke(L.body, c))}${crayon(front, c)}
    ${ink(stroke(L.lines ?? '', c, 7) + stroke(L.whiskers ?? '', c, 6))}`;
}
/** The hamster's strawberry. It would rather not discuss how it got it. */
const strawberry = c => crayon([['M100 137C110 132 120 139 117 149C114 160 106 167 100 169C94 167 86 160 83 149C80 139 90 132 100 137Z', '#e5707b']], c, 5)
  + ink(stroke('M93 148V149M107 148V149M100 156V157', '#fff3d6', 4))
  + crayon([['M100 139C94 141 88 139 86 133C92 129 97 130 100 133C103 130 108 129 114 133C112 139 106 141 100 139Z', '#a3cfae']], c, 4);
/** Eyes, mouth, blush, and whatever the mood adds: tears or hearts. */
export function faceParts(name, mood = 'awake') {
  const L = LOOK[name];
  return mood === 'cry' ? extras(L, mood) + face(L, mood) : face(L, mood) + extras(L, mood);
}
/** What the character is holding, which it lets go of when upset. */
export const snackParts = (name, mood) => (LOOK[name].snack && !['cry', 'faint', 'stare'].includes(mood) ? strawberry(LOOK[name].ink) : '');
/** Body and face together, so poses can place several in one picture. */
export const parts = (name, mood) => bodyParts(name) + snackParts(name, mood) + faceParts(name, mood);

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
const tiara = `<g transform="translate(101 48) rotate(-4)">${edge([CROWN])}${crayon([[CROWN, '#f6dc93']], '#6b3f33', 7)}${ink('<circle cy="-9" r="5" fill="#e88a96"/><circle cx="-17" cy="-5" r="3.4" fill="#e88a96"/><circle cx="17" cy="-5" r="3.4" fill="#e88a96"/>')}</g>`;

const BAG = 'M8 24Q8 16 16 16H70Q79 16 79 24V58Q79 66 70 66H16Q8 66 8 58Z', HANDLE = 'M32 15C30 0 34 -3 44 -3C54 -3 58 0 56 15';
const suitcase = `${edge([BAG, HANDLE])}${ink(stroke(HANDLE, INK, 7))}${crayon([[BAG, '#c8b7dc']], INK, 7)}${smudge(stroke('M22 20V62M65 20V62', '#a792c4', 7), 0.8)}${ink(heart(43, 42, 0.9))}`;

const wave = (y, c, line) => {
  const d = `M-60 ${y}Q-35 ${y - 16} -10 ${y}T40 ${y}T90 ${y}T140 ${y}T190 ${y}T240 ${y}T290 ${y}V260H-60Z`;
  return flat([d, c]) + ink(stroke(d, line, 5));
};
const tub = inner => `<clipPath id="tub"><path d="M-18 -60H218V182Q218 206 190 206H10Q-18 206 -18 182Z"/></clipPath><g clip-path="url(#tub)">${inner}</g>`;

const PLUM = 'M96 66C146 58 176 92 173 128C170 166 138 183 100 183C60 183 29 164 28 128C27 90 54 64 96 66Z', STEM = 'M102 68C98 50 108 36 126 35C131 52 121 66 102 68Z';
const TIE = 'M100 174L70 160C64 170 64 180 70 190ZM100 174L130 160C136 170 136 180 130 190Z';
const criticArt = shock => `${edge([PLUM, STEM, TIE])}${crayon([[STEM, '#a9cfae'], [PLUM, '#b9a0c6']])}
  ${smudge('<path d="M36 146C60 180 140 180 168 142C164 172 134 182 100 180C64 180 40 170 36 146Z" fill="#9d82ae"/>', 0.8)}${smudge('<g fill="#d9839a"><ellipse cx="52" cy="131" rx="12" ry="9"/><ellipse cx="153" cy="133" rx="11" ry="9"/></g>', 0.75)}
  ${ink(stroke('M54 97L80 103M116 100L146 90', INK, 7) + (shock ? [69, 131].map(x => `<circle cx="${x}" cy="118" r="14" fill="#fff" stroke="${INK}" stroke-width="6"/><circle cx="${x}" cy="118" r="4" fill="${INK}"/>`).join('')
      : `<circle cx="131" cy="117" r="17" fill="#eef6f8" stroke="${INK}" stroke-width="6"/>` + stroke('M61 116H77M124 117H138', INK, 9) + stroke('M147 126C156 142 152 154 146 162', INK, 4))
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
  faint: () => svg(parts('fallen', 'faint'), 'duckling fainted on its back, wing across its forehead'),
  leaving: () => svg(at(-14, 2, 0.94, parts('cat', 'smug')) + at(128, 112, 1, suitcase), 'cat leaving with a tiny suitcase', '-28 0 256 206'),
  flood: () => svg(tub(parts('hamster', 'cry') + wave(156, '#b5d9ea', '#6f9db5') + wave(180, '#d2e8f1', '#8fb8cc')), 'hamster crying a flood'),
  floating: () => svg(tub(wave(142, '#9cc8dd', '#6f9db5') + at(4, -14, 0.96, parts('dog', 'bliss'), -6) + wave(162, '#b5d9ea', '#6f9db5') + wave(184, '#d2e8f1', '#8fb8cc')), 'dog floating by happily'),
  ambulance: () => svg(ambulance, 'snail driving an ambulance', '-20 8 254 196'),
  critic: () => svg(criticArt(false), 'the critic, a pickled plum with a monocle and a moustache'),
};

/** The dozing choir on the title screen, spaced around the mochi. */
export const lineup = (mood = 'sleepy') => svg(
  at(3, 7, 1, parts('cat', mood), -4) + at(291, 7, 1, parts('dog', mood), 4)
  + at(147, 194, 1, parts('mochi', mood))
  + at(3, 377, 1, parts('hamster', mood), 4) + at(291, 377, 1, parts('duckling', mood), -4),
  'the choir dozing around the mochi', '-16 6 526 584');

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

const PIN = 'M8 100L78 30', SCRIB = 'M50 12C82 10 92 44 78 68C62 92 22 88 14 60C8 30 40 16 60 30C82 48 64 78 42 72C22 64 26 36 46 34C66 34 68 58 52 62';
const PLASTER = 'M14 44C6 36 8 22 20 16L84 -6C96 -8 104 6 100 18L94 26L32 52C26 54 18 50 14 44Z';
const DROP = 'M0 -12C8 -2 11 4 11 10C11 18 6 22 0 22C-6 22 -11 18 -11 10C-11 4 -8 -2 0 -12Z';
export const PROPS = {
  pin: () => svg(edge([PIN, 'M84 24m-13 0a13 13 0 1 0 26 0a13 13 0 1 0 -26 0']) + ink(stroke(PIN, '#8d8796', 7)) + ink(`<circle cx="84" cy="24" r="13" fill="#e88a96" stroke="${INK}" stroke-width="6"/>`), '', '-14 -10 132 132'),
  weed: () => svg(ink(stroke(SCRIB, '#a98458', 6) + stroke('M20 26L8 14M84 72L98 82M18 76L6 88M76 18L90 8', '#a98458', 5)), '', '-4 -4 112 104'),
  plaster: () => svg(crayon([[PLASTER, '#f3d3ae']], '#8a5a45', 6) + ink(stroke('M44 20L48 34M58 14L63 28', '#c98f6b', 5)), '', '-4 -18 116 82'),
  strawberry: () => svg(strawberry('#6a3d38'), '', '78 126 44 48'),
  monocle: () => svg(ink(`<circle cx="24" cy="24" r="17" fill="#eef6f8" stroke="${INK}" stroke-width="6"/>` + stroke('M38 36C48 50 42 62 48 72', INK, 4)), '', '-2 -2 60 84'),
  criticShock: () => svg(criticArt(true), ''),
  drop: () => svg(crayon([[DROP, '#b5d9ea']], '#6f9db5', 4), '', '-16 -18 32 46'),
  bubble: () => svg(ink('<circle cx="50" cy="50" r="42" fill="#dceef5" fill-opacity=".8" stroke="#6f9db5" stroke-width="5"/>' + stroke('M26 44C28 32 36 26 46 24', '#ffffff', 7)), ''  , '0 0 100 100'),
  tiara: () => svg(tiara, 'tiny tiara', '53 -8 96 84'),
  tiaraLeft: () => svg(half('tl', 'M40 -20H103L94 14L107 30L97 48L103 90H40Z'), '', '53 -8 96 84'),
  tiaraRight: () => svg(half('tr', 'M103 -20L94 14L107 30L97 48L103 90H170V-20Z'), '', '53 -8 96 84'),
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
