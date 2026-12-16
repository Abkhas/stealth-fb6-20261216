// The yard's 32 named guards, their roles and their patrol routes, and which of them are on
// duty in each round. Routes are lists of waypoints walked in order and then repeated.

import { Guard } from './guard.js';

const at = (x, y) => ({ x, y });

export const GUARD_DEFS = [
  { name: 'Dells', role: 'signalman', route: [at(60, 150), at(170, 150), at(170, 60), at(60, 60)], wait: 1.6 },
  { name: 'Arliss', role: 'walkman', route: [at(110, 290), at(330, 290), at(330, 230), at(110, 230)], wait: 1.2 },
  { name: 'Bexley', role: 'platform walker', route: [at(40, 360), at(340, 360), at(340, 330), at(40, 330)], wait: 2.4 },
  { name: 'Calder', role: 'coal yard', route: [at(280, 60), at(440, 60), at(440, 180), at(280, 180)], wait: 1.8 },
  { name: 'Dunmore', role: 'stack sentry', route: [at(320, 280), at(320, 360), at(400, 360)], wait: 2.0 },
  { name: 'Esk', role: 'lamp keeper', route: [at(560, 160), at(560, 70), at(700, 70)], wait: 2.2 },
  { name: 'Fennick', role: 'junction watcher', route: [at(560, 210), at(740, 210), at(740, 120)], wait: 1.4 },
  { name: 'Garrod', role: 'siding guard', route: [at(680, 380), at(680, 470), at(600, 470)], wait: 2.6 },
  { name: 'Hollis', role: 'depot clerk', route: [at(240, 490), at(460, 490), at(460, 440)], wait: 1.8 },
  { name: 'Ivens', role: 'oil rounds', route: [at(70, 340), at(70, 400), at(180, 400), at(180, 340)], wait: 2.0 },
  { name: 'Jarvis', role: 'west gate', route: [at(30, 220), at(30, 130)], wait: 3.0 },
  { name: 'Kell', role: 'coal hopper', route: [at(340, 70), at(340, 130), at(430, 130)], wait: 1.5 },
  { name: 'Lamm', role: 'tower steps', route: [at(200, 120), at(200, 200), at(260, 200)], wait: 2.2 },
  { name: 'Mardell', role: 'lamp oiler', route: [at(480, 180), at(480, 260), at(420, 260)], wait: 1.9 },
  { name: 'Nash', role: 'cabin porch', route: [at(700, 140), at(700, 260), at(660, 260)], wait: 1.3 },
  { name: 'Orrin', role: 'sleeper walker', route: [at(390, 220), at(390, 300)], wait: 2.8 },
  { name: 'Pike', role: 'depot roof', route: [at(210, 380), at(330, 380), at(330, 340)], wait: 1.6 },
  { name: 'Quill', role: 'siding post', route: [at(730, 310), at(730, 400)], wait: 3.2 },
  { name: 'Rusk', role: 'east gate', route: [at(760, 200), at(760, 120)], wait: 2.6 },
  { name: 'Sable', role: 'night watch', route: [at(120, 180), at(120, 250), at(200, 250)], wait: 1.1 },
  { name: 'Thorne', role: 'platform end', route: [at(350, 300), at(350, 380)], wait: 2.0 },
  { name: 'Ullam', role: 'coal runner', route: [at(310, 150), at(430, 150)], wait: 1.4 },
  { name: 'Vesper', role: 'signal box', route: [at(590, 240), at(590, 310)], wait: 1.7 },
  { name: 'Wend', role: 'west fence', route: [at(30, 400), at(30, 300)], wait: 2.4 },
  { name: 'Yarrow', role: 'lamp post 3', route: [at(540, 120), at(540, 200)], wait: 2.1 },
  { name: 'Zoric', role: 'south fence', route: [at(520, 490), at(700, 490)], wait: 2.9 },
  { name: 'Ambrose', role: 'yardmaster', route: [at(500, 120), at(500, 60)], wait: 3.4 },
  { name: 'Briony', role: 'tower roof', route: [at(90, 80), at(160, 80)], wait: 2.0 },
  { name: 'Cade', role: 'depot door', route: [at(250, 440), at(250, 380)], wait: 2.5 },
  { name: 'Dov', role: 'stack watch', route: [at(470, 300), at(470, 380)], wait: 1.8 },
  { name: 'Elm', role: 'junction gate', route: [at(680, 90), at(760, 90)], wait: 2.2 },
  { name: 'Fisk', role: 'coal gate', route: [at(280, 190), at(280, 100)], wait: 1.6 },
];

/** Which named guards walk each round, by index in GUARD_DEFS. */
export const ROUND_ROSTER = [
  [0, 1, 2, 3, 4, 8, 9, 10],
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
  [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 15],
  [2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 13, 14, 15, 16, 17, 18],
  [3, 4, 5, 6, 7, 8, 9, 11, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22],
  [3, 4, 5, 6, 7, 8, 9, 10, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26],
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31],
];

/** The guards on duty in a round, built fresh so a restart resets them. */
export function guardsForRound(roundIndex) {
  const roster = ROUND_ROSTER[roundIndex] ?? ROUND_ROSTER[0];
  return roster.map((defIndex, i) => new Guard(GUARD_DEFS[defIndex], i));
}

/** Every named guard, for the round briefing's count. */
export const GUARD_COUNT = GUARD_DEFS.length;
