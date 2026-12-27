// Every number worth tuning. Pitches are MIDI notes: 60 is middle C and
// 1 is a semitone. Times are in seconds.
export const SETTINGS = {
  notesPerRound: 10,
  divaMin: 2,
  divaMax: 3,

  normal: { hold: 1.5, tolerance: 0.75, limit: 8, points: 10 },
  diva: { hold: 1.5, tolerance: 1, limit: 10, points: 25 },
  divaLong: { hold: 6, tolerance: 1, limit: 14, points: 25 },
  divaAbove: [2, 4], // semitones past the top of the player's range
  divaBelow: [2, 3], // semitones past the bottom

  wobbleGrace: 0.25, // slips shorter than this don't hurt a hold
  drainSpeed: 2.5,   // after that, the ring empties this much faster than it fills

  boopPoints: 1,
  boopsPerNote: 3,

  minRange: 7,       // a narrower warm-up is widened to this
  lowestNote: 36,    // C2
  highestNote: 84,   // C6
  warmupHold: 1.2,

  minHz: 58,
  maxHz: 1250,
  minLoudness: 0.006,
  minClarity: 0.82,
};
