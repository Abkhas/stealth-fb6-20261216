// The yard's walls, zones and cover: rectangles in 800x520 world units. Walls block sight and
// movement; tiles are cover you can crouch behind (they block sight, not feet); sheds block both.
// Every room is named so the HUD can say where you are.

export const YARD_WALLS = [
  // the outer fence
  { x: 0, y: 0, w: 800, h: 14, name: 'north fence' },
  { x: 0, y: 506, w: 800, h: 14, name: 'south fence' },
  { x: 0, y: 0, w: 14, h: 520, name: 'west fence' },
  { x: 786, y: 0, w: 14, h: 520, name: 'east fence' },
  // the signal tower, west
  { x: 74, y: 96, w: 118, h: 74, name: 'tower shed' },
  { x: 74, y: 250, w: 96, h: 26, name: 'tower wall' },
  // the sleeper stack in the middle
  { x: 366, y: 160, w: 88, h: 26, name: 'sleeper stack' },
  { x: 366, y: 330, w: 88, h: 26, name: 'sleeper stack' },
  // the junction cabin, east
  { x: 600, y: 100, w: 104, h: 92, name: 'junction cabin' },
  { x: 622, y: 300, w: 22, h: 92, name: 'cabin wall' },
  // the depot office, south
  { x: 196, y: 392, w: 148, h: 72, name: 'depot office' },
  { x: 470, y: 402, w: 26, h: 96, name: 'depot wall' },
  // the yardmaster's shed, north east
  { x: 470, y: 66, w: 84, h: 34, name: 'yardmaster shed' },
];

/** Low cover: crates and coal heaps. They cut sight lines but you can walk around them. */
export const YARD_COVER = [
  { x: 216, y: 210, w: 34, h: 34, name: 'crate' },
  { x: 560, y: 222, w: 30, h: 30, name: 'crate' },
  { x: 300, y: 96, w: 44, h: 22, name: 'coal heap' },
  { x: 700, y: 420, w: 36, h: 28, name: 'sleeper pile' },
  { x: 300, y: 448, w: 28, h: 40, name: 'toolboxes' },
  { x: 96, y: 330, w: 26, h: 26, name: 'oil drums' },
];

/** Named places, drawn faintly on the floor and reported by the HUD when you stand in one. */
export const YARD_ZONES = [
  { x: 14, y: 14, w: 240, h: 200, name: 'Signal Tower Row' },
  { x: 254, y: 14, w: 260, h: 214, name: 'Coal Yard' },
  { x: 514, y: 14, w: 272, h: 200, name: 'Junction Cabin' },
  { x: 14, y: 214, w: 354, h: 180, name: 'Platform Walk' },
  { x: 368, y: 214, w: 192, h: 180, name: 'Sleeper Stack' },
  { x: 560, y: 214, w: 226, h: 180, name: 'Signal Box Lane' },
  { x: 14, y: 394, w: 460, h: 112, name: 'Depot Office' },
  { x: 474, y: 394, w: 312, h: 112, name: 'Siding Gate' },
];

/** Where the exit stands, and what it is called. */
export const YARD_EXIT = { x: 752, y: 468, w: 28, h: 28, name: 'Siding Gate' };

/** Where you begin each visit. */
export const YARD_START = { x: 46, y: 474 };

/** Where the lamp posts stand, each with the light it throws. */
export const YARD_LAMPS = [
  { x: 150, y: 60, radius: 70 },
  { x: 340, y: 250, radius: 80 },
  { x: 540, y: 170, radius: 70 },
  { x: 700, y: 250, radius: 76 },
  { x: 260, y: 380, radius: 64 },
  { x: 520, y: 360, radius: 66 },
  { x: 620, y: 470, radius: 60 },
  { x: 90, y: 200, radius: 58 },
];

/** Named place for a point, the first zone that holds it, else the open yard. */
export function zoneAt(x, y) {
  for (const zone of YARD_ZONES) {
    if (x >= zone.x && x <= zone.x + zone.w && y >= zone.y && y <= zone.y + zone.h) return zone.name;
  }
  return 'Open Yard';
}

export function allWalls() {
  return YARD_WALLS;
}
