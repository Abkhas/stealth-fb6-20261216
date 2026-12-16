// The campaign: seven named rounds, each with its par (seconds), how many signal lamps are
// placed, and the roster index into ROUND_ROSTER.

export const ROUNDS = [
  { name: 'First Beat', par: 150, lamps: 2, roster: 0, brief: 'two lamps on the platform walk: learn the cones' },
  { name: 'Coal Dust', par: 170, lamps: 2, roster: 1, brief: 'the coal yard wakes up: watch the sleeper stack' },
  { name: 'Platform Walk', par: 185, lamps: 3, roster: 2, brief: 'long patrols along the platform: mask in the dark' },
  { name: 'Junction Trouble', par: 200, lamps: 3, roster: 3, brief: 'the junction cabin sends guards both ways' },
  { name: 'Siding Sweep', par: 215, lamps: 3, roster: 4, brief: 'the siding is watched: bank early or carry deep' },
  { name: 'Signal Box Blackout', par: 230, lamps: 4, roster: 5, brief: 'most lights out, most eyes open' },
  { name: 'Yardmaster Night', par: 260, lamps: 4, roster: 6, brief: 'every named guard walks the yard: full par' },
];

/** Where the lootable signal lamps stand each round (world units), reused cyclically. */
export const LAMP_SPOTS = [
  { x: 236, y: 128 },
  { x: 612, y: 250 },
  { x: 120, y: 402 },
  { x: 520, y: 452 },
  { x: 700, y: 160 },
  { x: 300, y: 300 },
  { x: 96, y: 220 },
  { x: 470, y: 240 },
];
