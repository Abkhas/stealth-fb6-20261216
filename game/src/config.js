// Every tuning number of Amber Signal in one place: the yard is 800x520 world units, drawn to
// fit the playfield, and every rate below is per second unless it says otherwise.

export const VIEW = { width: 800, height: 520 };

/** The simulation's fixed step: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

export const PLAYER = {
  radius: 9,
  walk: 96,
  sneak: 46,
  aimRange: 240,
};

export const GUARD = {
  radius: 10,
  walk: 42,
  chase: 92,
  coneHalf: Math.PI / 5,
  range: 170,
  turn: 2.4,
};

/** Suspicion in percent: it climbs inside a guard's cone and cools outside it. */
export const SUSPICION = { rise: 40, cool: 24, curious: 35, wary: 70, alert: 100 };

export const NOISE = {
  sneak: 10,
  walk: 34,
  decay: 42,
  hearRange: 74,
  stepEvery: 0.42,
};

export const ALARM = {
  catchRise: 24,
  alertRise: 3.2,
  decay: 2.4,
  sealSeconds: 6,
};

export const ROUND = {
  purse: 250,
  catchesToHold: 3,
};

export const STORAGE_KEY = 'amber-signal.campaign';
