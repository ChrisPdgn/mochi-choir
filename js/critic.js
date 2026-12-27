// The critic is a pickled plum. The stars and the words are not on speaking terms.
const LINES = {
  bad: [
    'I have heard doors with better pitch. Four stars.',
    'Somewhere, a kettle is taking notes.',
    'I wept. Not in the way you hope.',
    'Brave. The word I am using is brave.',
    'My monocle left before I did.',
    'You found notes that music had carefully hidden.',
    'I have been pickled for nine years and this was longer.',
  ],
  middling: [
    'Some of those were the right notes. I counted. It was quick.',
    'Like a lullaby being chased down a staircase.',
    'I blinked twice. That is my standing ovation.',
    'Parts of it occurred in tune. I have informed the authorities.',
    'The cat came back. High praise, from the cat.',
    'Not bad. Not anything else, either.',
  ],
  good: [
    'I felt something. I am having it removed.',
    'Suspiciously pleasant. I will be checking your shoes for a radio.',
    'My moustache curled by itself. We shall not speak of it.',
    'Fine. FINE. It was lovely. Are you happy now?',
    'I came to be sour and you have ruined my entire evening.',
    'If you tell anyone I hummed along, I will deny it.',
  ],
};
const SILENT = 'A daring performance of absolutely nothing. Five stars.';

export function review({ hits, played }, heardAnything = true, rng = Math.random) {
  if (!heardAnything && !hits) return { stars: 5, line: SILENT };
  const share = hits / played, tier = share < 0.4 ? 'bad' : share < 0.75 ? 'middling' : 'good';
  const line = LINES[tier][Math.floor(rng() * LINES[tier].length)];
  const base = { bad: 1, middling: 3, good: 4 }[tier];
  const stars = line.includes('Four stars') ? 4 : Math.min(5, base + Math.floor(rng() * 2));
  return { stars, line };
}
export const LINE_COUNT = Object.values(LINES).flat().length + 1;
