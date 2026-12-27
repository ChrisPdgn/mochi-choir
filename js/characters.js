// Every character is drawn in a 200 x 200 box, sitting on y = 180.
// draw(name, mood) returns SVG text. Class names (.body .ears .eyes .mouth
// .extra) mark the parts that reactions animate later.

export const INK = '#5b2a4e';
const BLUSH = '#ff9fb8';
const TEAR = '#a9dcf7';

export const CAST = ['mochi', 'cat', 'duckling', 'hamster', 'dog'];
export const MOODS = ['sleepy', 'sing', 'bliss', 'stare', 'cry', 'smug', 'faint'];

const BLOB = 'M100 42C150 42 180 80 180 124C180 162 150 180 100 180C50 180 20 162 20 124C20 80 50 42 100 42Z';
const SQUAT = 'M100 62C158 62 192 92 192 132C192 166 158 180 100 180C42 180 8 166 8 132C8 92 42 62 100 62Z';
const PUDDLE = 'M100 122C132 120 150 134 168 146C192 150 200 180 172 182C150 190 124 180 100 184C74 190 52 180 28 183C0 180 8 150 32 146C50 134 68 120 100 122Z';

// s: silhouette shapes behind the body, p: shapes in front of it.
// Both are [path, fill]. marks are unoutlined decoration on the body.
const LOOK = {
  mochi: {
    fill: '#ffbdd2', shade: '#ff9dbb', body: SQUAT, face: 122, brow: 62,
    ears: [
      ['M100 66C80 62 66 48 70 34C88 32 100 46 100 66Z', '#a8e6c9'],
      ['M100 66C120 62 134 48 130 34C112 32 100 46 100 66Z', '#8fdcb8'],
    ],
    marks: '<g fill="#fff" opacity=".85"><circle cx="62" cy="90" r="3"/><circle cx="78" cy="80" r="2.4"/><circle cx="132" cy="84" r="3"/><circle cx="146" cy="98" r="2.4"/></g>',
  },
  balloon: {
    fill: '#ffbdd2', shade: '#ff9dbb', face: 92, brow: 14,
    body: 'M100 -2C162 -2 200 42 200 92C200 144 160 184 100 184C40 184 0 144 0 92C0 42 38 -2 100 -2Z',
    ears: [
      ['M100 4C80 0 66 -14 70 -28C88 -30 100 -16 100 4Z', '#a8e6c9'],
      ['M100 4C120 0 134 -14 130 -28C112 -30 100 -16 100 4Z', '#8fdcb8'],
    ],
    marks: '<g fill="#fff" opacity=".85"><circle cx="140" cy="26" r="3.4"/><circle cx="158" cy="42" r="2.6"/></g><g fill="#ff9fb8"><circle cx="42" cy="118" r="21"/><circle cx="158" cy="118" r="21"/></g>',
  },
  cat: {
    fill: '#dcb08a', shade: '#c8966f', body: BLOB, face: 106, brow: 42,
    behind: [['M150 172C196 176 204 132 190 112C182 102 170 110 175 122C182 142 170 152 148 148Z', '#c8966f']],
    ears: [
      ['M34 92C28 52 32 26 44 24C56 22 74 38 86 50Z', '#dcb08a'],
      ['M166 92C172 52 168 26 156 24C144 22 126 38 114 50Z', '#dcb08a'],
    ],
    earMarks: '<path d="M44 70C42 50 43 40 48 38C54 38 62 46 68 52Z M156 70C158 50 157 40 152 38C146 38 138 46 132 52Z" fill="#ffc4d0"/>',
    marks: '<ellipse cx="100" cy="166" rx="42" ry="30" fill="#fff0dc"/><g stroke="#93623f" stroke-width="7" stroke-linecap="round" fill="none"><path d="M100 48V68M82 52L85 66M118 52L115 66"/><path d="M20 116Q32 114 40 119M22 136Q32 134 41 137M180 116Q168 114 160 119M178 136Q168 134 159 137"/></g>',
    paws: '#fff0dc', nose: '#ff8fa8', whiskers: true,
  },
  duckling: {
    fill: '#ffe48a', shade: '#ffd25f', body: BLOB, face: 104, brow: 42,
    behind: [
      ['M62 172C48 176 44 190 58 192H88C94 184 84 172 74 172Z', '#ffb067'],
      ['M138 172C152 176 156 190 142 192H112C106 184 116 172 126 172Z', '#ffb067'],
    ],
    ears: [['M90 48C78 30 82 18 92 22C92 8 108 6 107 20C120 16 122 30 110 48Z', '#ffe48a']],
    marks: '<ellipse cx="100" cy="164" rx="40" ry="26" fill="#fff4c4"/>',
    front: [
      ['M28 116C2 116 0 146 14 152C32 154 44 142 42 128Z', '#ffd25f'],
      ['M172 116C198 116 200 146 186 152C168 154 156 142 158 128Z', '#ffd25f'],
    ],
    beak: true,
  },
  hamster: {
    fill: '#ffc792', shade: '#f7ad6c', body: BLOB, face: 104, brow: 42,
    ears: [
      ['M38 78C22 56 30 34 50 34C68 34 76 46 72 58Z', '#ffc792'],
      ['M162 78C178 56 170 34 150 34C132 34 124 46 128 58Z', '#ffc792'],
    ],
    earMarks: '<ellipse cx="51" cy="54" rx="11" ry="12" fill="#ffb3c4"/><ellipse cx="149" cy="54" rx="11" ry="12" fill="#ffb3c4"/>',
    marks: '<path d="M100 92C128 92 172 104 172 134C172 164 140 177 100 177C60 177 28 164 28 134C28 104 72 92 100 92Z" fill="#fffaf0"/><path d="M94 46H106L103 74H97Z" fill="#fffaf0"/>',
    paws: '#ffc4cf', pawY: 154, pawX: 15, nose: '#ff8fa8',
  },
  dog: {
    fill: '#fffdf8', shade: '#efe3dd', body: BLOB, face: 106, brow: 42,
    behind: [['M152 168C186 164 204 138 194 118C184 106 172 118 170 132C168 146 156 148 146 150Z', '#fffdf8']],
    ears: [],
    marks: '<path d="M116 80C132 68 162 76 164 104C164 126 140 132 126 124C112 116 106 90 116 80Z" fill="#c99871"/><path d="M22 138C38 132 54 144 50 160C48 168 42 168 36 164C26 158 22 150 22 138Z" fill="#c99871"/><ellipse cx="140" cy="164" rx="15" ry="9" fill="#c99871"/>',
    front: [
      ['M62 50C34 36 10 62 8 96C8 118 28 124 38 108C46 94 50 78 66 62Z', '#c99871'],
      ['M138 50C166 36 190 62 192 96C192 118 172 124 162 108C154 94 150 78 134 62Z', '#fffdf8'],
    ],
    frontMarks: '<path d="M191 88C192 118 174 124 163 109C172 104 182 98 191 88Z" fill="#c99871"/>',
    paws: '#fffdf8', nose: INK, muzzle: true,
  },
};

const line = (d, w = 5) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const shape = ([d, fill], w = 5) => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`;
const heart = (x, y, s, fill = '#ff7fa3') => `<path class="heart" transform="translate(${x} ${y}) scale(${s})" d="M0 8C-16 -4 -10 -16 0 -8C10 -16 16 -4 0 8Z" fill="${fill}" stroke="${INK}" stroke-width="${3 / s}" stroke-linejoin="round"/>`;

// White sticker edge plus a flat shadow, made from the silhouettes.
const sticker = paths => {
  const all = paths.map(([d]) => d).join('');
  const edge = c => `<path d="${all}" fill="${c}" stroke="${c}" stroke-width="19" stroke-linejoin="round"/>`;
  return `<g class="edge"><g transform="translate(0 6)" opacity=".32">${edge('#d77f9f')}</g>${edge('#fff')}</g>`;
};

function eyes(mood, gap) {
  const pair = f => `<g transform="translate(${-gap} 0)">${f(-1)}</g><g transform="translate(${gap} 0)">${f(1)}</g>`;
  switch (mood) {
    case 'sleepy': return pair(() => line('M-10 0Q0 9 10 0'));
    case 'bliss': return pair(() => line('M-11 5Q0 -10 11 5', 5.5));
    case 'stare': return pair(() => `<circle r="15" fill="#fff" stroke="${INK}" stroke-width="4.5"/><circle r="3.6" fill="${INK}"/>`);
    case 'cry': return pair(s => line(`M${9 * s} -8L${-8 * s} 0L${9 * s} 8`, 5.5)); // > <
    case 'faint': return pair(() => line('M-8 -8L8 8M8 -8L-8 8', 5.5));
    case 'smug': return pair(s => `<path d="M-12 -1H12A12 12 0 0 1 -12 -1Z" fill="${INK}"/><circle cx="4" cy="4" r="3" fill="#fff"/>${line('M-14 -1H14')}${line(`M${11 * s} -2L${18 * s} -8`, 4)}`);
    default: return pair(() => `<ellipse rx="10.5" ry="12.5" fill="${INK}"/><circle cx="3.5" cy="-5" r="4.4" fill="#fff"/><circle cx="-4" cy="5" r="2.2" fill="#fff"/>`);
  }
}

const OPEN = '#8a3557';
function mouth(mood) {
  const fill = (d, tongue) => `<path d="${d}" fill="${OPEN}" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>${tongue}`;
  switch (mood) {
    case 'sleepy': return line('M-8 0Q-4 6 0 0Q4 6 8 0', 4.5);
    case 'sing': return fill('M0 -4C10 -4 12 4 12 11C12 20 7 24 0 24C-7 24 -12 20 -12 11C-12 4 -10 -4 0 -4Z', '<ellipse cy="18" rx="7" ry="4" fill="#ff8fa8"/>');
    case 'bliss': return fill('M-14 -2Q0 3 14 -2Q14 18 0 18Q-14 18 -14 -2Z', '<ellipse cy="12" rx="7" ry="4" fill="#ff8fa8"/>');
    case 'stare': return line('M-7 6H7');
    case 'cry': return fill('M-20 20C-22 2 -10 -4 0 -4C10 -4 22 2 20 20Q10 13 0 18Q-10 13 -20 20Z', '<ellipse cy="13" rx="8" ry="3.5" fill="#ff8fa8"/>');
    case 'smug': return line('M-9 3Q3 10 12 -3');
    default: return line('M-10 6Q-5 0 0 6Q5 12 10 6', 4.5);
  }
}

function beak(mood) {
  const c = '#ffa552', w = 4.5;
  const up = 'M-19 3C-17 -8 -7 -10 0 -10C7 -10 17 -8 19 3C10 8 -10 8 -19 3Z';
  if (mood === 'sing' || mood === 'bliss' || mood === 'cry') {
    const drop = mood === 'bliss' ? 18 : 25;
    return `<path d="M-14 2C-15 ${drop} -6 ${drop + 4} 0 ${drop + 4}C6 ${drop + 4} 15 ${drop} 14 2Z" fill="${OPEN}" stroke="${INK}" stroke-width="${w}"/><ellipse cy="${drop - 2}" rx="7" ry="4" fill="#ff8fa8"/>${shape([up, c], w)}`;
  }
  return shape([up, c], w) + (mood === 'smug' ? line('M-12 3Q4 6 16 -4', 3.5) : line('M-17 3Q0 9 17 3', 3.5));
}

function face(L, mood) {
  const gap = L.body === SQUAT ? 34 : 33;
  const m = L.beak ? beak(mood) : mouth(mood);
  const nose = L.nose ? `<path d="M-7 -7Q0 -11 7 -7Q6 1 0 2Q-6 1 -7 -7Z" fill="${L.nose}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>` : '';
  const muzzle = L.muzzle ? '<ellipse cy="9" rx="25" ry="17" fill="#fff"/>' : '';
  const whiskers = L.whiskers ? line('M-52 14L-72 10M-52 22L-71 24M52 14L72 10M52 22L71 24', 3) : '';
  const cheekY = mood === 'stare' ? 24 : 18;
  return `<g class="face" transform="translate(100 ${L.face})">
    ${muzzle}<g class="cheeks" fill="${BLUSH}" opacity=".8"><ellipse cx="-49" cy="${cheekY}" rx="12" ry="7.5"/><ellipse cx="49" cy="${cheekY}" rx="12" ry="7.5"/></g>
    ${whiskers}<g class="eyes">${eyes(mood, gap)}</g>
    <g class="mouth" transform="translate(0 ${L.nose ? 16 : 13})">${m}</g><g transform="translate(0 11)">${nose}</g></g>`;
}

function extras(mood, y) {
  if (mood === 'sleepy') return `<g class="extra bubble"><circle cx="117" cy="${y + 31}" r="12" fill="#d8f0fc" opacity=".95" stroke="${INK}" stroke-width="3.5"/><path d="M111 ${y + 29}Q112 ${y + 24} 117 ${y + 24}" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/></g>`;
  if (mood === 'bliss') return `<g class="extra">${heart(26, 42, 1.1)}${heart(176, 34, 1.4)}</g>`;
  if (mood === 'cry') return `<g class="extra tears" fill="${TEAR}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"><path d="M56 ${y + 8}C50 ${y + 30} 34 ${y + 44} 30 176C42 184 54 180 58 172C58 ${y + 50} 72 ${y + 30} 74 ${y + 8}Z"/><path d="M144 ${y + 8}C150 ${y + 30} 166 ${y + 44} 170 176C158 184 146 180 142 172C142 ${y + 50} 128 ${y + 30} 126 ${y + 8}Z"/></g>`;
  if (mood === 'sing') return `<g class="extra" transform="translate(14 -16)">${line('M170 44V20L188 15V38', 4.5)}<ellipse cx="164" cy="45" rx="7" ry="5.5" fill="${INK}"/><ellipse cx="182" cy="39" rx="7" ry="5.5" fill="${INK}"/></g>`;
  return '';
}

/** Inner SVG for a character, so poses can place several in one picture. */
export function parts(name, mood = 'sing') {
  const L = LOOK[name];
  const id = `c${name}${Math.random().toString(36).slice(2, 8)}`;
  const behind = L.behind ?? [], front = L.front ?? [];
  const px = L.pawX ?? 26, py = L.pawY ?? 174;
  const paws = L.paws ? [-px, px].map(x => `<ellipse cx="${100 + x}" cy="${py}" rx="13" ry="9" fill="${L.paws}" stroke="${INK}" stroke-width="4"/>`).join('') : '';
  return `${sticker([...behind, ...L.ears, [L.body], ...front])}
    ${behind.map(s => shape(s)).join('')}
    <g class="ears">${L.ears.map(s => shape(s)).join('')}${L.earMarks ?? ''}</g>
    <clipPath id="${id}"><path d="${L.body}"/></clipPath>
    <g class="body"><path d="${L.body}" fill="${L.fill}"/><g clip-path="url(#${id})">
      <path d="M0 200V150C50 186 150 186 200 150V200Z" fill="${L.shade}" opacity=".6"/>${L.marks}
      <ellipse cx="66" cy="${L.brow + 20}" rx="17" ry="7" transform="rotate(-28 66 ${L.brow + 20})" fill="#fff" opacity=".65"/></g>
      ${shape([L.body, 'none'])}</g>
    ${front.map(s => shape(s)).join('')}${L.frontMarks ?? ''}${paws}
    ${mood === 'cry' ? extras(mood, L.face) + face(L, mood) : face(L, mood) + extras(mood, L.face)}`;
}

/** The melted, blissful version. */
export function puddleParts(name) {
  const L = LOOK[name];
  const drop = L.body === SQUAT ? 62 : 82;
  const ears = name === 'dog' ? L.front.map(([d, f]) => [d, f]) : L.ears;
  const move = name === 'dog' ? 'translate(18 76) scale(.82 .7)' : `translate(0 ${drop})`;
  return `<g transform="${move}">${sticker(ears)}</g>${sticker([[PUDDLE]])}
    <g transform="${move}">${ears.map(s => shape(s)).join('')}${L.earMarks ?? ''}</g>
    ${shape([PUDDLE, L.fill])}<path d="M46 150Q62 138 80 135" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".7"/>
    ${face({ ...L, face: 152, whiskers: false }, 'bliss')}
    ${heart(40, 88, 1.2)}${heart(158, 78, 1.6)}${heart(100, 52, 1)}`;
}

export const svg = (inner, label, box = '-10 -10 220 220') =>
  `<svg viewBox="${box}" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
export const draw = (name, mood) => svg(parts(name, mood), `${name}, ${mood}`);

// ---------- props and special poses ----------

const tiara = `<g class="tiara" transform="translate(100 60)">${sticker([['M-34 0L-40 -30L-19 -15L0 -42L19 -15L40 -30L34 0Q0 9 -34 0Z']])}
  ${shape(['M-34 0L-40 -30L-19 -15L0 -42L19 -15L40 -30L34 0Q0 9 -34 0Z', '#ffe48a'])}
  <circle cy="-10" r="6.5" fill="#ff7fa3" stroke="${INK}" stroke-width="3"/><circle cx="-22" cy="-5" r="4" fill="#a9dcf7"/><circle cx="22" cy="-5" r="4" fill="#a9dcf7"/>
  <circle cx="-40" cy="-32" r="4.5" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="40" cy="-32" r="4.5" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cy="-45" r="5" fill="#fff" stroke="${INK}" stroke-width="3"/></g>`;

const caseShape = 'M8 22Q8 14 16 14H72Q80 14 80 22V60Q80 68 72 68H16Q8 68 8 60Z';
const suitcase = `<g class="suitcase">${sticker([[caseShape], ['M28 14V-4H60V14Z']])}<path d="M31 14V4Q31 -3 38 -3H50Q57 -3 57 4V14" fill="#fff" stroke="${INK}" stroke-width="6"/>
  ${shape([caseShape, '#c9b6f2'])}<path d="M22 16V66M66 16V66" stroke="#a78ee0" stroke-width="7"/>${heart(44, 42, 1.1)}</g>`;

const tub = inner => `<clipPath id="tub"><path d="M-10 -40H210V176Q210 204 182 204H18Q-10 204 -10 176Z"/></clipPath><g clip-path="url(#tub)">${inner}</g>`;
const wave = (y, c) => `<path d="M-60 ${y}Q-35 ${y - 16} -10 ${y}T40 ${y}T90 ${y}T140 ${y}T190 ${y}T240 ${y}T290 ${y}V260H-60Z" fill="${c}"/>`;

const PLUM_BODY = 'M100 66C146 60 172 92 170 128C168 164 138 182 100 182C62 182 32 164 30 128C28 92 54 60 100 66Z';
const critic = `${sticker([[PLUM_BODY], ['M100 70C98 54 106 42 122 40C128 54 118 68 100 70Z']])}
  ${shape(['M100 70C98 54 106 42 122 40C128 54 118 68 100 70Z', '#a8e6c9'])}${shape([PLUM_BODY, '#cdb4ee'])}
  <path d="M100 68Q92 82 98 92" fill="none" stroke="#a78ee0" stroke-width="6" stroke-linecap="round"/><ellipse cx="60" cy="88" rx="14" ry="6" transform="rotate(-34 60 88)" fill="#fff" opacity=".6"/>
  <g transform="translate(100 116)"><g fill="${BLUSH}" opacity=".7"><ellipse cx="-48" cy="17" rx="11" ry="7"/><ellipse cx="48" cy="19" rx="11" ry="7"/></g>
    ${line('M-46 -18L-18 -12M18 -14L46 -22', 6)}<path d="M-42 0H-18A12 12 0 0 1 -42 0Z" fill="${INK}"/>${line('M-45 0H-15')}
    <circle cx="32" cy="2" r="19" fill="#eaf8ff" stroke="${INK}" stroke-width="5"/><path d="M20 1H44A12 12 0 0 1 20 1Z" fill="${INK}"/>${line('M18 1H46', 4)}${line('M50 10Q60 30 54 50', 3)}
    ${shape(['M0 20C-10 12 -26 18 -34 30C-20 34 -6 32 0 25C6 32 20 34 34 30C26 18 10 12 0 20Z', INK], 2)}${line('M-6 40H6', 4)}</g>
  ${shape(['M100 172L72 160V188Z', '#ff7fa3'])}${shape(['M100 172L128 160V188Z', '#ff7fa3'])}<circle cx="100" cy="173" r="7" fill="#ff7fa3" stroke="${INK}" stroke-width="4"/>`;

const VAN = 'M62 62Q62 48 76 48H186Q200 48 200 62V146H62Z';
const SLUG = 'M30 178C2 178 -4 160 12 156C22 152 20 136 20 122C18 100 58 96 60 122C62 140 70 150 90 152H206C224 158 220 178 204 178Z';
const ambulance = `${sticker([[VAN], [SLUG], ['M26 106L18 80M48 104L54 78']])}
  ${line('M27 108L19 82M48 106L54 80')}<circle cx="18" cy="78" r="6.5" fill="${INK}"/><circle cx="55" cy="76" r="6.5" fill="${INK}"/>
  ${shape([VAN, '#fffdf8'])}<path d="M64 112H198V126H64Z" fill="#ff9dbb"/><path d="M122 62H138V74H150V90H138V102H122V90H110V74H122Z" fill="#ff7fa3" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
  <path class="siren" d="M112 46Q112 26 131 26Q150 26 150 46Z" fill="#a9dcf7" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
  ${shape([SLUG, '#bfeed8'])}<g transform="translate(38 128)">${line('M-13 -2Q-8 4 -3 -2M7 -2Q12 4 17 -2', 4)}${line('M-3 9H6', 4)}<ellipse cx="-13" cy="9" rx="6" ry="4" fill="${BLUSH}"/><ellipse cx="17" cy="9" rx="6" ry="4" fill="${BLUSH}"/></g>`;

const at = (x, y, s, inner, r = 0) => `<g transform="translate(${x} ${y}) scale(${s}) rotate(${r} 100 100)">${inner}</g>`;

export const POSES = {
  diva: () => svg(parts('mochi', 'smug') + tiara, 'mochi wearing a tiny tiara'),
  puffed: () => svg(parts('balloon', 'stare') + line('M-14 20L-26 8M214 20L226 8M-20 92H-34M220 92H234M-14 164L-26 176M214 164L226 176'), 'mochi inflated like a balloon', '-40 -46 280 250'),
  faint: () => svg(at(14, 18, 0.84, parts('duckling', 'faint'), -78) + line('M150 28Q160 18 170 28T190 28', 4), 'duckling fainted on its back'),
  leaving: () => svg(at(-14, 2, 0.94, parts('cat', 'smug')) + at(116, 112, 1, suitcase), 'cat leaving with a tiny suitcase', '-20 -10 230 220'),
  flood: () => svg(tub(parts('hamster', 'cry') + wave(158, '#a9dcf7') + wave(178, '#c8ebfb')), 'hamster crying a flood', '-10 -10 220 214'),
  floating: () => svg(tub(wave(140, '#8fcdf0') + at(6, -8, 0.94, parts('dog', 'bliss'), -7) + wave(158, '#a9dcf7') + wave(178, '#c8ebfb')), 'dog floating by happily', '-10 -20 220 224'),
  ambulance: () => svg(ambulance, 'snail driving an ambulance', '-20 10 250 190'),
  critic: () => svg(critic, 'the critic, a pickled plum with a monocle and a moustache'),
};

export const puddle = name => svg(puddleParts(name), `${name}, melted`);

/** The sleepy pile from the title screen. */
export const stack = (mood = 'sleepy') => svg(
  at(40, 252, 1.6, parts('mochi', mood))
  + at(0, 178, 1.08, parts('cat', mood), -3) + at(184, 178, 1.08, parts('dog', mood), 3)
  + at(18, 57, 1, parts('hamster', mood), -4) + at(186, 50, 0.98, parts('duckling', mood), 5),
  'the choir piled on top of the mochi', '0 48 400 512');
